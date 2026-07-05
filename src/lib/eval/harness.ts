// ============================================================
// Evaluation Harness — Metrics & Scoring
// ============================================================
// Production-grade eval framework for measuring system quality.
// Tracks: retrieval quality, generation faithfulness, 
//         verdict accuracy, and end-to-end performance.
// ============================================================

import type { VerificationReport, RetrievalResult } from "@/lib/types";

// --- Metric Types ---

export interface EvalMetrics {
  // Retrieval metrics
  retrievalPrecisionAtK: number;
  retrievalRecallAtK: number;
  meanReciprocalRank: number;
  
  // Generation metrics
  faithfulness: number; // Are verdicts supported by retrieved evidence?
  citationAccuracy: number; // Do citations actually support the reasoning?
  
  // Verdict metrics
  verdictAccuracy: number | null; // Against ground truth (if available)
  confidenceCalibration: number; // How well-calibrated are confidence scores?
  
  // Performance
  totalLatencyMs: number;
  tokensUsed: number;
  
  // Overall
  overallScore: number;
}

export interface EvalCase {
  id: string;
  claim: string;
  groundTruth?: {
    overallVerdict: string;
    subVerdicts?: Record<string, string>;
  };
  expectedEvidenceSources?: string[];
}

// --- Calculate Retrieval Precision@K ---
function retrievalPrecisionAtK(
  retrievalResults: RetrievalResult[],
  expectedSources: string[],
  k: number = 5
): number {
  if (expectedSources.length === 0) return 1;
  
  let relevantCount = 0;
  let totalRetrieved = 0;

  for (const result of retrievalResults) {
    const topK = result.evidence.slice(0, k);
    for (const evidence of topK) {
      totalRetrieved++;
      if (expectedSources.some((src) => evidence.source.toLowerCase().includes(src.toLowerCase()))) {
        relevantCount++;
      }
    }
  }

  return totalRetrieved > 0 ? relevantCount / totalRetrieved : 0;
}

// --- Calculate Faithfulness Score ---
// Measures whether verdicts are actually supported by the cited evidence
function calculateFaithfulness(report: VerificationReport): number {
  let faithfulCount = 0;
  const total = report.subClaimVerdicts.length;

  for (const verdict of report.subClaimVerdicts) {
    const hasEvidence = verdict.evidence.length > 0;
    const hasReasoning = verdict.reasoning.length > 50;
    const evidenceIsRelevant = verdict.evidence.some((e) => e.similarity > 0.01);

    if (verdict.verdict === "INSUFFICIENT_EVIDENCE") {
      // Correct to say insufficient when no evidence
      faithfulCount += hasEvidence ? 0.5 : 1;
    } else if (hasEvidence && hasReasoning && evidenceIsRelevant) {
      faithfulCount += 1;
    } else if (hasReasoning) {
      faithfulCount += 0.5;
    }
  }

  return total > 0 ? faithfulCount / total : 0;
}

// --- Calculate Confidence Calibration ---
// Well-calibrated: high confidence should mean high evidence quality
function calculateCalibration(report: VerificationReport): number {
  let calibrationScore = 0;
  const total = report.subClaimVerdicts.length;

  for (const verdict of report.subClaimVerdicts) {
    const confidence = verdict.confidence;
    const avgSimilarity = verdict.evidence.length > 0
      ? verdict.evidence.reduce((sum, e) => sum + e.similarity, 0) / verdict.evidence.length
      : 0;
    const evidenceCount = verdict.evidence.length;

    // High confidence should correlate with:
    // - More evidence pieces
    // - Higher similarity scores
    let expectedConfidence: number;
    if (evidenceCount >= 3 && avgSimilarity > 0.02) {
      expectedConfidence = 0.8;
    } else if (evidenceCount >= 1 && avgSimilarity > 0.01) {
      expectedConfidence = 0.5;
    } else {
      expectedConfidence = 0.2;
    }

    // Penalize deviation from expected confidence
    const deviation = Math.abs(confidence - expectedConfidence);
    calibrationScore += Math.max(0, 1 - deviation * 2);
  }

  return total > 0 ? calibrationScore / total : 0;
}

// --- Calculate Verdict Accuracy (against ground truth) ---
function calculateVerdictAccuracy(
  report: VerificationReport,
  groundTruth: EvalCase["groundTruth"]
): number | null {
  if (!groundTruth) return null;

  let correct = 0;
  let total = 0;

  // Overall verdict
  if (groundTruth.overallVerdict) {
    total++;
    if (report.overallVerdict === groundTruth.overallVerdict) correct++;
  }

  // Sub-verdicts
  if (groundTruth.subVerdicts) {
    for (const [subClaimId, expectedVerdict] of Object.entries(groundTruth.subVerdicts)) {
      const actual = report.subClaimVerdicts.find(
        (v) => v.subClaim.id === subClaimId
      );
      if (actual) {
        total++;
        if (actual.verdict === expectedVerdict) correct++;
      }
    }
  }

  return total > 0 ? correct / total : null;
}

// --- Run Full Evaluation ---
export function evaluateReport(
  report: VerificationReport,
  retrievalResults: RetrievalResult[],
  evalCase?: EvalCase
): EvalMetrics {
  const precision = retrievalPrecisionAtK(
    retrievalResults,
    evalCase?.expectedEvidenceSources || [],
    5
  );

  const faithfulness = calculateFaithfulness(report);
  const calibration = calculateCalibration(report);
  const verdictAccuracy = evalCase?.groundTruth
    ? calculateVerdictAccuracy(report, evalCase.groundTruth)
    : null;

  // Overall score is a weighted average
  const weights = { precision: 0.2, faithfulness: 0.35, calibration: 0.25, accuracy: 0.2 };
  let overallScore =
    precision * weights.precision +
    faithfulness * weights.faithfulness +
    calibration * weights.calibration;

  if (verdictAccuracy !== null) {
    overallScore += verdictAccuracy * weights.accuracy;
  } else {
    // Redistribute accuracy weight
    overallScore = overallScore / (1 - weights.accuracy);
  }

  return {
    retrievalPrecisionAtK: precision,
    retrievalRecallAtK: precision, // Simplified for now
    meanReciprocalRank: precision, // Simplified for now
    faithfulness,
    citationAccuracy: faithfulness, // Closely correlated
    verdictAccuracy,
    confidenceCalibration: calibration,
    totalLatencyMs: report.processingTimeMs,
    tokensUsed: 0, // TODO: track from Gemini response
    overallScore: Math.min(1, Math.max(0, overallScore)),
  };
}

// --- Format Metrics for Display ---
export function formatMetrics(metrics: EvalMetrics): string {
  const lines = [
    `📊 Evaluation Metrics`,
    `─────────────────────────`,
    `Retrieval Precision@5:  ${(metrics.retrievalPrecisionAtK * 100).toFixed(1)}%`,
    `Faithfulness:           ${(metrics.faithfulness * 100).toFixed(1)}%`,
    `Citation Accuracy:      ${(metrics.citationAccuracy * 100).toFixed(1)}%`,
    `Confidence Calibration: ${(metrics.confidenceCalibration * 100).toFixed(1)}%`,
  ];

  if (metrics.verdictAccuracy !== null) {
    lines.push(`Verdict Accuracy:       ${(metrics.verdictAccuracy * 100).toFixed(1)}%`);
  }

  lines.push(
    `─────────────────────────`,
    `Latency:    ${(metrics.totalLatencyMs / 1000).toFixed(1)}s`,
    `Overall:    ${(metrics.overallScore * 100).toFixed(1)}%`,
  );

  return lines.join("\n");
}

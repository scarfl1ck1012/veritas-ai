// ============================================================
// Meta-Evaluator Agent — Self-Critique & Quality Assurance
// ============================================================
// Reviews synthesized reports for logical consistency, 
// unsupported conclusions, and calibration issues.
// Can trigger re-analysis if confidence is too low.
// ============================================================

import { generateJSON } from "@/lib/ai/gemini";
import type { VerificationReport } from "@/lib/types";
import { withTrace } from "@/lib/observability/langfuse";

export interface EvaluationResult {
  approved: boolean;
  overallQualityScore: number; // 0-1
  issues: EvaluationIssue[];
  suggestions: string[];
  adjustedConfidence: number | null; // null = no adjustment needed
  reasoning: string;
}

export interface EvaluationIssue {
  type: "unsupported_conclusion" | "circular_reasoning" | "missing_evidence" | "overconfidence" | "underconfidence" | "inconsistency";
  severity: "critical" | "warning" | "info";
  subClaimId: string | null;
  description: string;
}

const META_EVALUATOR_SYSTEM = `You are a meta-evaluator for Veritas AI, a claim verification system.
Your job is to review verification reports for quality and logical consistency.

You must check for:
1. UNSUPPORTED CONCLUSIONS: Verdicts that aren't backed by cited evidence
2. CIRCULAR REASONING: Using the claim itself as evidence for the claim
3. MISSING EVIDENCE: Sub-claims marked as SUPPORTED with no or weak evidence
4. OVERCONFIDENCE: High confidence scores with sparse or ambiguous evidence
5. UNDERCONFIDENCE: Low confidence when strong evidence exists
6. INCONSISTENCY: Contradictions between sub-claim verdicts and the overall verdict

Quality scoring:
- 0.9-1.0: Report is thorough, well-reasoned, properly calibrated
- 0.7-0.89: Minor issues but generally reliable
- 0.5-0.69: Significant issues that reduce trustworthiness
- 0.0-0.49: Major issues — report should be regenerated

Set approved=true if qualityScore >= 0.7, false otherwise.`;

export async function evaluateReport(
  report: VerificationReport
): Promise<EvaluationResult> {
  return withTrace("Agent: Evaluate", { reportId: report.id }, async () => {
    const reportSummary = JSON.stringify(
      {
        overallVerdict: report.overallVerdict,
        overallConfidence: report.overallConfidence,
        summary: report.summary,
        subClaimVerdicts: report.subClaimVerdicts.map((v) => ({
          id: v.subClaim.id,
          text: v.subClaim.text,
          verdict: v.verdict,
          confidence: v.confidence,
          reasoning: v.reasoning,
          evidenceCount: v.evidence.length,
          topEvidenceSimilarity: v.evidence[0]?.similarity || 0,
        })),
      },
      null,
      2
    );

    const prompt = `Review the following Verification Report:

Report ID: ${report.id}
Claim: "${report.claimText}"

Report Details:
${reportSummary}

Provide a JSON assessment of this report's quality based on the system instructions. Ensure your response strictly follows this JSON format:
{
  "approved": boolean,
  "overallQualityScore": number between 0 and 1,
  "issues": [
    {
      "type": "unsupported_conclusion" | "circular_reasoning" | "missing_evidence" | "overconfidence" | "underconfidence" | "inconsistency",
      "severity": "critical" | "warning" | "info",
      "subClaimId": "sc_X" or null if report-level,
      "description": "description of the issue"
    }
  ],
  "suggestions": ["actionable improvement suggestions"],
  "adjustedConfidence": null or adjusted number if the overall confidence seems miscalibrated,
  "reasoning": "brief explanation of the evaluation"
}

Return ONLY the JSON object.`;

    return generateJSON<EvaluationResult>(prompt, META_EVALUATOR_SYSTEM);
  });
}

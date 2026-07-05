"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import type {
  SubClaim,
  RetrievalResult,
  VerificationReport,
  AgentTraceStep,
  AgentStatus,
} from "@/lib/types";

// ============================================================
// Sample Claims for Demo
// ============================================================
const SAMPLE_CLAIMS = [
  {
    label: "🚗 Auto Hail Damage",
    text: "My 2021 Toyota Camry sustained significant hail damage on March 15, 2024 while parked at my home in Denver, CO. The damage includes approximately 50 dents across the hood, roof, and trunk. I obtained a repair estimate of $8,500 from a local body shop for paintless dent repair and panel replacement.",
  },
  {
    label: "🏠 Home Water Damage",
    text: "A pipe burst in the upstairs bathroom on January 5, 2024, causing water damage to the ceiling and walls of the living room below. The water also damaged our hardwood floors and a leather sofa. We have obtained a repair estimate of $22,000 from a licensed contractor, which includes drying, mold remediation, drywall replacement, and floor refinishing.",
  },
  {
    label: "🔥 Suspicious Fire Claim",
    text: "A fire started in my kitchen on February 20, 2024 due to a faulty electrical outlet. The fire caused $45,000 in damage to the kitchen and adjacent dining room. I increased my coverage limits just 2 weeks before the incident. The fire department report states the origin was near the stove area.",
  },
];

// ============================================================
// Agent Step Configuration
// ============================================================
const AGENT_STEPS: { step: AgentTraceStep["step"]; label: string; description: string }[] = [
  {
    step: "analyze-image",
    label: "Image Analyzer",
    description: "Assessing visual evidence damage and authenticity",
  },
  {
    step: "analyze-audio",
    label: "Audio Analyst",
    description: "Transcribing and extracting facts from claimant statement",
  },
  {
    step: "analyze-pdf",
    label: "Document Parser",
    description: "Extracting structured data and financials from PDF evidence",
  },
  {
    step: "decompose",
    label: "Claim Decomposer",
    description: "Breaking claim into independently verifiable sub-claims",
  },
  {
    step: "retrieve",
    label: "Evidence Retriever",
    description: "Searching knowledge base via hybrid RAG (semantic + keyword)",
  },
  {
    step: "synthesize",
    label: "Report Synthesizer",
    description: "Generating verification report with verdicts and confidence scores",
  },
  {
    step: "evaluate",
    label: "Meta-Evaluator",
    description: "Reviewing report for logical consistency and confidence calibration",
  },
];

// ============================================================
// Confidence Ring Component
// ============================================================
function ConfidenceRing({ confidence, size = 80 }: { confidence: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - confidence * circumference;

  const getColor = (c: number) => {
    if (c >= 0.7) return "#10b981";
    if (c >= 0.4) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="confidence-ring">
        <circle cx={size / 2} cy={size / 2} r={radius} className="confidence-track" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="confidence-fill"
          stroke={getColor(confidence)}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-sm font-bold text-text-primary">
        {Math.round(confidence * 100)}%
      </span>
    </div>
  );
}

// ============================================================
// Verdict Badge Component
// ============================================================
function VerdictBadge({ verdict }: { verdict: string }) {
  const classes =
    verdict === "SUPPORTED"
      ? "verdict-supported"
      : verdict === "REFUTED"
        ? "verdict-refuted"
        : "verdict-insufficient";

  const label =
    verdict === "SUPPORTED"
      ? "✓ Supported"
      : verdict === "REFUTED"
        ? "✗ Refuted"
        : "? Insufficient Evidence";

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
}

// ============================================================
// Typing Indicator
// ============================================================
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      <div className="w-2 h-2 rounded-full bg-brand-400 typing-dot" />
      <div className="w-2 h-2 rounded-full bg-brand-400 typing-dot" />
      <div className="w-2 h-2 rounded-full bg-brand-400 typing-dot" />
    </div>
  );
}

// ============================================================
// Agent Trace Step Component
// ============================================================
function AgentTraceStepUI({
  step,
  trace,
}: {
  step: (typeof AGENT_STEPS)[0];
  trace: AgentTraceStep | undefined;
}) {
  const status: AgentStatus = trace?.status || "pending";

  const statusIcon = {
    pending: (
      <div className="w-10 h-10 rounded-full bg-surface-3 border-2 border-border flex items-center justify-center">
        <div className="w-3 h-3 rounded-full bg-text-muted" />
      </div>
    ),
    running: (
      <div className="w-10 h-10 rounded-full bg-brand-600/20 border-2 border-brand-500 flex items-center justify-center agent-running">
        <div className="w-3 h-3 rounded-full bg-brand-400 animate-pulse" />
      </div>
    ),
    complete: (
      <div className="w-10 h-10 rounded-full bg-verdict-supported/20 border-2 border-verdict-supported flex items-center justify-center">
        <svg className="w-5 h-5 text-verdict-supported" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>
    ),
    error: (
      <div className="w-10 h-10 rounded-full bg-verdict-refuted/20 border-2 border-verdict-refuted flex items-center justify-center">
        <svg className="w-5 h-5 text-verdict-refuted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
    ),
  };

  return (
    <div className="trace-line pb-8">
      <div className="flex items-start gap-4">
        {statusIcon[status]}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className={`font-semibold text-sm ${status === "pending" ? "text-text-muted" : "text-text-primary"}`}>
              {step.label}
            </h3>
            {status === "running" && (
              <span className="text-xs text-brand-400 font-medium">Processing...</span>
            )}
            {status === "complete" && trace?.completedAt && (
              <span className="text-xs text-text-muted">
                {new Date(trace.completedAt).toLocaleTimeString()}
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted mb-2">{step.description}</p>

          {/* Running indicator */}
          {status === "running" ? <TypingIndicator /> : null}

          {/* Output preview */}
          {status === "complete" && trace?.output ? (
            <div className="mt-2 p-3 rounded-lg bg-surface-2/50 border border-border text-xs font-mono text-text-secondary max-h-40 overflow-y-auto">
              <pre className="whitespace-pre-wrap">
                {typeof trace.output === "string"
                  ? trace.output
                  : JSON.stringify(trace.output, null, 2).slice(0, 500)}
              </pre>
            </div>
          ) : null}

          {/* Error */}
          {status === "error" && trace?.error ? (
            <div className="mt-2 p-3 rounded-lg bg-verdict-refuted/5 border border-verdict-refuted/20 text-xs text-verdict-refuted">
              {trace.error}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Sub-Claim Verdict Card
// ============================================================
function SubClaimVerdictCard({
  verdict,
}: {
  verdict: VerificationReport["subClaimVerdicts"][0];
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="glass-card p-4 animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-text-muted">
              {verdict.subClaim.id}
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-surface-3 text-text-muted">
              {verdict.subClaim.category}
            </span>
          </div>
          <p className="text-sm text-text-primary">{verdict.subClaim.text}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <VerdictBadge verdict={verdict.verdict} />
          <ConfidenceRing confidence={verdict.confidence} size={48} />
        </div>
      </div>

      {/* Reasoning */}
      <p className="text-xs text-text-secondary mt-2 leading-relaxed">
        {verdict.reasoning}
      </p>

      {/* Evidence toggle */}
      {verdict.evidence.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1 transition-colors"
          >
            <svg
              className={`w-3 h-3 transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
            {verdict.evidence.length} evidence source{verdict.evidence.length !== 1 ? "s" : ""}
          </button>

          {expanded && (
            <div className="mt-2 space-y-2">
              {verdict.evidence.map((e, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-surface-2/50 border border-border text-xs"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-text-primary">
                      {e.source}
                    </span>
                    <span className="text-text-muted">→ {e.section}</span>
                    <span className="ml-auto text-text-muted">
                      {(e.similarity * 100).toFixed(1)}% match
                    </span>
                  </div>
                  <p className="text-text-secondary leading-relaxed">
                    &quot;{e.content.slice(0, 300)}
                    {e.content.length > 300 ? "..." : ""}&quot;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Main Verification Page
// ============================================================
export default function VerifyPage() {
  const [claimText, setClaimText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [traces, setTraces] = useState<Map<string, AgentTraceStep>>(new Map());
  const [report, setReport] = useState<VerificationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateTrace = useCallback(
    (step: string, update: Partial<AgentTraceStep>) => {
      setTraces((prev) => {
        const next = new Map(prev);
        const existing = next.get(step) || {
          step: step as AgentTraceStep["step"],
          status: "pending" as AgentStatus,
          label: "",
          description: "",
        };
        next.set(step, { ...existing, ...update });
        return next;
      });
    },
    []
  );

  const runVerification = useCallback(async () => {
    if (!claimText.trim() || isRunning) return;

    setIsRunning(true);
    setReport(null);
    setError(null);
    setTraces(new Map());

    try {
      let currentClaimText = claimText;

      // ---- Step 0: Image Analysis (Optional) ----
      if (imageFile) {
        updateTrace("analyze-image", {
          status: "running",
          startedAt: new Date().toISOString(),
        });

        const formData = new FormData();
        formData.append("image", imageFile);
        formData.append("claimContext", claimText);

        const analyzeRes = await fetch("/api/analyze-image", {
          method: "POST",
          body: formData,
        });

        if (!analyzeRes.ok) {
          const err = await analyzeRes.json();
          throw new Error(`Image analysis failed: ${err.error}`);
        }

        const { analysis } = (await analyzeRes.json()) as {
          analysis: import("@/lib/ai/image-analyzer").ImageAnalysisResult;
        };

        updateTrace("analyze-image", {
          status: "complete",
          completedAt: new Date().toISOString(),
          output: `Damage: ${analysis.damageAssessment.severity} | Authentic: ${analysis.authenticity.isLikelyAuthentic ? "Yes" : "No"}`,
        });

        // Append image analysis to claim text for downstream agents
        currentClaimText += `\n\n[Visual Evidence Analysis]\nDamage: ${analysis.damageAssessment.hasDamage ? analysis.damageAssessment.damageType : "None"} (${analysis.damageAssessment.severity})\nAffected: ${analysis.damageAssessment.affectedAreas.join(", ")}\nAuthenticity Score: ${analysis.authenticity.confidenceScore}`;
      }

      // ---- Step 0.5: Audio Analysis (Optional) ----
      if (audioFile) {
        updateTrace("analyze-audio", {
          status: "running",
          startedAt: new Date().toISOString(),
        });

        const formData = new FormData();
        formData.append("audio", audioFile);
        formData.append("claimContext", claimText);

        const analyzeRes = await fetch("/api/analyze-audio", {
          method: "POST",
          body: formData,
        });

        if (!analyzeRes.ok) {
          const err = await analyzeRes.json();
          throw new Error(`Audio analysis failed: ${err.error}`);
        }

        const { analysis } = (await analyzeRes.json()) as {
          analysis: import("@/lib/ai/audio-analyzer").AudioAnalysisResult;
        };

        updateTrace("analyze-audio", {
          status: "complete",
          completedAt: new Date().toISOString(),
          output: `Sentiment: ${analysis.sentiment} | Facts: ${analysis.claimRelevance.extractedFacts.length} | Contradictions: ${analysis.claimRelevance.contradictions.length}`,
        });

        currentClaimText += `\n\n[Audio Statement Analysis]\nTranscription: "${analysis.transcription}"\nFacts Extracted: ${analysis.claimRelevance.extractedFacts.join("; ")}\nContradictions: ${analysis.claimRelevance.contradictions.length > 0 ? analysis.claimRelevance.contradictions.join("; ") : "None"}\nSentiment: ${analysis.sentiment}`;
      }

      // ---- Step 0.75: PDF Analysis (Optional) ----
      if (pdfFile) {
        updateTrace("analyze-pdf", {
          status: "running",
          startedAt: new Date().toISOString(),
        });

        const formData = new FormData();
        formData.append("pdf", pdfFile);
        formData.append("claimContext", claimText);

        const analyzeRes = await fetch("/api/analyze-pdf", {
          method: "POST",
          body: formData,
        });

        if (!analyzeRes.ok) {
          const err = await analyzeRes.json();
          throw new Error(`PDF analysis failed: ${err.error}`);
        }

        const { analysis } = (await analyzeRes.json()) as {
          analysis: import("@/lib/ai/pdf-analyzer").PdfAnalysisResult;
        };

        const hasFinancials = analysis.financials.totalAmount !== null;
        
        updateTrace("analyze-pdf", {
          status: "complete",
          completedAt: new Date().toISOString(),
          output: `Type: ${analysis.documentType} | Facts: ${analysis.extractedFacts.length} | Financials: ${hasFinancials ? `${analysis.financials.currency || '$'}${analysis.financials.totalAmount}` : 'None'}`,
        });

        currentClaimText += `\n\n[Document Evidence Analysis]\nType: ${analysis.documentType}\nSummary: ${analysis.summary}\nFacts Extracted: ${analysis.extractedFacts.join("; ")}\nFinancials: ${hasFinancials ? `Total: ${analysis.financials.currency || '$'}${analysis.financials.totalAmount}` : 'None'}`;
      }

      // ---- Step 1: Decompose ----
      updateTrace("decompose", {
        status: "running",
        startedAt: new Date().toISOString(),
      });

      const decomposeRes = await fetch("/api/decompose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: currentClaimText }),
      });

      if (!decomposeRes.ok) {
        const err = await decomposeRes.json();
        throw new Error(`Decomposition failed: ${err.error}`);
      }

      const { subClaims } = (await decomposeRes.json()) as {
        subClaims: SubClaim[];
      };

      updateTrace("decompose", {
        status: "complete",
        completedAt: new Date().toISOString(),
        output: `Found ${subClaims.length} sub-claims:\n${subClaims.map((sc) => `  [${sc.category}] ${sc.text}`).join("\n")}`,
      });

      // ---- Step 2: Retrieve ----
      updateTrace("retrieve", {
        status: "running",
        startedAt: new Date().toISOString(),
      });

      const retrieveRes = await fetch("/api/retrieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subClaims }),
      });

      if (!retrieveRes.ok) {
        const err = await retrieveRes.json();
        throw new Error(`Retrieval failed: ${err.error}`);
      }

      const { results: retrievalResults, totalEvidence } = (await retrieveRes.json()) as {
        results: RetrievalResult[];
        totalEvidence: number;
      };

      updateTrace("retrieve", {
        status: "complete",
        completedAt: new Date().toISOString(),
        output: `Retrieved ${totalEvidence} evidence passages across ${subClaims.length} sub-claims`,
      });

      // ---- Step 3: Synthesize ----
      updateTrace("synthesize", {
        status: "running",
        startedAt: new Date().toISOString(),
      });

      const synthesizeRes = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimText: currentClaimText, subClaims, retrievalResults }),
      });

      if (!synthesizeRes.ok) {
        const err = await synthesizeRes.json();
        throw new Error(`Synthesis failed: ${err.error}`);
      }

      const { report: verificationReport } = (await synthesizeRes.json()) as {
        report: VerificationReport;
      };

      updateTrace("synthesize", {
        status: "complete",
        completedAt: new Date().toISOString(),
        output: `Verdict: ${verificationReport.overallVerdict} (${Math.round(verificationReport.overallConfidence * 100)}% confidence)`,
      });

      setReport(verificationReport);

      // ---- Step 4: Evaluate ----
      updateTrace("evaluate", {
        status: "running",
        startedAt: new Date().toISOString(),
      });

      const evaluateRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report: verificationReport }),
      });

      if (!evaluateRes.ok) {
        const err = await evaluateRes.json();
        throw new Error(`Evaluation failed: ${err.error}`);
      }

      const { evaluation } = (await evaluateRes.json()) as {
        evaluation: import("@/lib/agents/evaluator").EvaluationResult;
      };

      updateTrace("evaluate", {
        status: "complete",
        completedAt: new Date().toISOString(),
        output: `Quality Score: ${Math.round(evaluation.overallQualityScore * 100)}% | Issues: ${evaluation.issues.length}`,
      });

      setReport((prev) => prev ? { ...prev, evaluationResult: evaluation } : prev);

      // ---- Step 5: Save to DB ----
      const finalReport = { ...verificationReport, evaluationResult: evaluation };
      const saveRes = await fetch("/api/reports/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report: finalReport, claimText: currentClaimText }),
      });

      if (!saveRes.ok) {
        console.error("Failed to save report to DB");
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Verification failed";
      setError(message);

      // Mark current running step as error
      setTraces((prev) => {
        const next = new Map(prev);
        for (const [key, val] of next) {
          if (val.status === "running") {
            next.set(key, { ...val, status: "error", error: message });
          }
        }
        return next;
      });
    } finally {
      setIsRunning(false);
    }
  }, [claimText, isRunning, updateTrace]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-surface-0/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <span className="font-bold text-lg text-text-primary">Veritas AI</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded bg-verdict-supported/10 text-verdict-supported border border-verdict-supported/20">
              ● Live
            </span>
            <span className="text-xs text-text-muted">Gemini 2.0 Flash</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel: Claim Input */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-card p-6">
              <h2 className="font-semibold text-text-primary mb-1">Submit Claim</h2>
              <p className="text-xs text-text-muted mb-4">
                Enter an insurance claim to verify against the knowledge base
              </p>

              <textarea
                id="claim-input"
                value={claimText}
                onChange={(e) => setClaimText(e.target.value)}
                placeholder="Describe the insurance claim to verify..."
                rows={6}
                className="w-full bg-surface-2 border border-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 resize-none transition-all"
              />

              <div className="mt-2 flex items-center justify-between gap-4 p-3 rounded-xl border border-border bg-surface-2/50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-primary truncate">
                    {imageFile ? imageFile.name : "Attach photo evidence (optional)"}
                  </p>
                  <p className="text-[10px] text-text-muted">JPG, PNG, WebP up to 5MB</p>
                </div>
                <div>
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setImageFile(file);
                    }}
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-3 hover:bg-surface-4 text-xs font-medium text-text-primary transition-colors border border-border"
                  >
                    <svg className="w-3.5 h-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                    {imageFile ? "Change" : "Upload"}
                  </label>
                  {imageFile && (
                    <button
                      onClick={() => setImageFile(null)}
                      className="ml-2 text-xs text-verdict-refuted hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Audio Upload */}
              <div className="mt-2 flex items-center justify-between gap-4 p-3 rounded-xl border border-border bg-surface-2/50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-primary truncate">
                    {audioFile ? audioFile.name : "Attach claimant audio statement (optional)"}
                  </p>
                  <p className="text-[10px] text-text-muted">MP3, WAV, OGG up to 5MB</p>
                </div>
                <div>
                  <input
                    type="file"
                    id="audio-upload"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setAudioFile(file);
                    }}
                  />
                  <label
                    htmlFor="audio-upload"
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-3 hover:bg-surface-4 text-xs font-medium text-text-primary transition-colors border border-border"
                  >
                    <svg className="w-3.5 h-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                    </svg>
                    {audioFile ? "Change" : "Upload"}
                  </label>
                  {audioFile && (
                    <button
                      onClick={() => setAudioFile(null)}
                      className="ml-2 text-xs text-verdict-refuted hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* PDF Upload */}
              <div className="mt-2 flex items-center justify-between gap-4 p-3 rounded-xl border border-border bg-surface-2/50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-primary truncate">
                    {pdfFile ? pdfFile.name : "Attach document evidence (optional)"}
                  </p>
                  <p className="text-[10px] text-text-muted">PDF up to 10MB (Estimates, Police Reports)</p>
                </div>
                <div>
                  <input
                    type="file"
                    id="pdf-upload"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setPdfFile(file);
                    }}
                  />
                  <label
                    htmlFor="pdf-upload"
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-3 hover:bg-surface-4 text-xs font-medium text-text-primary transition-colors border border-border"
                  >
                    <svg className="w-3.5 h-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    {pdfFile ? "Change" : "Upload"}
                  </label>
                  {pdfFile && (
                    <button
                      onClick={() => setPdfFile(null)}
                      className="ml-2 text-xs text-verdict-refuted hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <button
                id="verify-btn"
                onClick={runVerification}
                disabled={!claimText.trim() || isRunning}
                className="w-full mt-3 px-4 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200 flex items-center justify-center gap-2"
              >
                {isRunning ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Verifying...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                    </svg>
                    Verify Claim
                  </>
                )}
              </button>
            </div>

            {/* Sample Claims */}
            <div className="glass-card p-6">
              <h3 className="font-semibold text-text-primary text-sm mb-3">
                Sample Claims
              </h3>
              <div className="space-y-2">
                {SAMPLE_CLAIMS.map((sample) => (
                  <button
                    key={sample.label}
                    onClick={() => setClaimText(sample.text)}
                    disabled={isRunning}
                    className="w-full text-left p-3 rounded-lg bg-surface-2/50 border border-border hover:border-brand-500/30 hover:bg-surface-3/50 text-xs text-text-secondary transition-all duration-200 disabled:opacity-50"
                  >
                    <span className="font-medium text-text-primary">
                      {sample.label}
                    </span>
                    <p className="mt-1 line-clamp-2">{sample.text}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Center Panel: Agent Trace */}
          <div className="lg:col-span-3">
            <div className="glass-card p-6">
              <h2 className="font-semibold text-text-primary mb-1">Agent Pipeline</h2>
              <p className="text-xs text-text-muted mb-6">
                Real-time multi-agent execution trace
              </p>

              <div className="space-y-0">
                {AGENT_STEPS.map((step) => {
                  // Only show analyze-image if an image was provided or if it's already in the traces map
                  if (step.step === "analyze-image" && !imageFile && !traces.has("analyze-image")) return null;
                  
                  // Only show analyze-audio if an audio file was provided or if it's already in the traces map
                  if (step.step === "analyze-audio" && !audioFile && !traces.has("analyze-audio")) return null;
                  
                  // Only show analyze-pdf if a pdf file was provided or if it's already in the traces map
                  if (step.step === "analyze-pdf" && !pdfFile && !traces.has("analyze-pdf")) return null;
                  
                  return (
                    <AgentTraceStepUI
                      key={step.step}
                      step={step}
                      trace={traces.get(step.step)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Verification Report */}
          <div className="lg:col-span-5">
            <div className="glass-card p-6">
              <h2 className="font-semibold text-text-primary mb-1">
                Verification Report
              </h2>
              <p className="text-xs text-text-muted mb-4">
                Structured analysis with evidence citations
              </p>

              {!report && !error && !isRunning && (
                <div className="flex flex-col items-center justify-center py-16 text-text-muted">
                  <svg className="w-12 h-12 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <p className="text-sm">Submit a claim to see the verification report</p>
                </div>
              )}

              {isRunning && !report && (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-24 w-full" />
                  ))}
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-verdict-refuted/5 border border-verdict-refuted/20 text-sm text-verdict-refuted">
                  <p className="font-semibold mb-1">Verification Error</p>
                  <p className="text-xs">{error}</p>
                </div>
              )}

              {report && (
                <div className="space-y-6 animate-fade-in">
                  {/* Overall Verdict */}
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-2/50 border border-border">
                    <ConfidenceRing confidence={report.overallConfidence} size={72} />
                    <div>
                      <VerdictBadge verdict={report.overallVerdict} />
                      <p className="text-xs text-text-muted mt-2">
                        Processed in {(report.processingTimeMs / 1000).toFixed(1)}s
                        · {report.modelUsed}
                      </p>
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary mb-2">
                      Executive Summary
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      {report.summary}
                    </p>
                  </div>

                  {/* Sub-Claim Verdicts */}
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary mb-3">
                      Sub-Claim Analysis ({report.subClaimVerdicts.length})
                    </h3>
                    <div className="space-y-3">
                      {report.subClaimVerdicts.map((v, i) => (
                        <SubClaimVerdictCard key={i} verdict={v} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

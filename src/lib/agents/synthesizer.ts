// ============================================================
// Report Synthesizer Agent
// ============================================================
import { generateJSON } from "@/lib/ai/gemini";
import { PROMPTS } from "@/lib/prompts/v1";
import type {
  SubClaim,
  RetrievalResult,
  VerificationReport,
  SubClaimVerdict,
} from "@/lib/types";
import { withTrace } from "@/lib/observability/langfuse";

interface SynthesizerOutput {
  overallVerdict: string;
  overallConfidence: number;
  summary: string;
  subClaimVerdicts: {
    subClaimId: string;
    verdict: string;
    confidence: number;
    reasoning: string;
  }[];
}

export async function synthesizeReport(
  claimText: string,
  subClaims: SubClaim[],
  retrievalResults: RetrievalResult[]
): Promise<VerificationReport> {
  return withTrace("Agent: Synthesize", { claimText, subClaims: subClaims.length }, async () => {
    const startTime = Date.now();

  // Format sub-claims with evidence for the prompt
  const formattedEvidence = retrievalResults
    .map((r) => {
      const sc = subClaims.find((s) => s.id === r.subClaimId);
      const evidenceList = r.evidence
        .map(
          (e, i) =>
            `  Evidence ${i + 1} [${e.source} — ${e.section}] (similarity: ${e.similarity.toFixed(3)}):\n  "${e.content.slice(0, 500)}"`
        )
        .join("\n\n");

      return `Sub-Claim "${r.subClaimId}" (${sc?.category || "UNKNOWN"}, ${sc?.importance || "medium"}):
"${r.subClaimText}"

Retrieved Evidence:
${evidenceList || "  No evidence found."}`;
    })
    .join("\n\n---\n\n");

  // Generate the report via Gemini
  const raw = await generateJSON<SynthesizerOutput>(
    PROMPTS.synthesizer.user(claimText, formattedEvidence),
    PROMPTS.synthesizer.system
  );

  // Map back to full type with evidence
  const subClaimVerdicts: SubClaimVerdict[] = raw.subClaimVerdicts.map((v) => {
    const sc = subClaims.find((s) => s.id === v.subClaimId);
    const retrieval = retrievalResults.find((r) => r.subClaimId === v.subClaimId);

    return {
      subClaim: sc || { id: v.subClaimId, text: "", category: "CAUSAL" as const, importance: "medium" as const },
      verdict: v.verdict as SubClaimVerdict["verdict"],
      confidence: v.confidence,
      evidence: retrieval?.evidence || [],
      reasoning: v.reasoning,
    };
  });

  const processingTimeMs = Date.now() - startTime;

    return {
      id: `report_${Date.now()}`,
      claimText,
      overallVerdict: raw.overallVerdict as VerificationReport["overallVerdict"],
      overallConfidence: raw.overallConfidence,
      subClaimVerdicts,
      summary: raw.summary,
      generatedAt: new Date().toISOString(),
      processingTimeMs,
      modelUsed: "gemini-2.0-flash",
    };
  });
}

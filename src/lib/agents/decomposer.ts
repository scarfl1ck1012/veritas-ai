// ============================================================
// Claim Decomposer Agent
// ============================================================
import { generateJSON } from "@/lib/ai/gemini";
import { PROMPTS } from "@/lib/prompts/v1";
import type { SubClaim } from "@/lib/types";

import { withTrace } from "@/lib/observability/langfuse";

export async function decomposeClaim(claimText: string): Promise<SubClaim[]> {
  return withTrace("Agent: Decompose", { claimText }, async () => {
    const subClaims = await generateJSON<SubClaim[]>(
      PROMPTS.decomposer.user(claimText),
      PROMPTS.decomposer.system
    );

    // Validate and sanitize
    return subClaims.map((sc, idx) => ({
      id: sc.id || `sc_${idx + 1}`,
      text: sc.text,
      category: sc.category || "CAUSAL",
      importance: sc.importance || "medium",
    }));
  });
}

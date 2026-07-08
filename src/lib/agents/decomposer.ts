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

    let claimsArray: SubClaim[] = [];
    if (Array.isArray(subClaims)) {
      claimsArray = subClaims as SubClaim[];
    } else if (subClaims && Array.isArray((subClaims as any).subClaims)) {
      claimsArray = (subClaims as any).subClaims;
    } else if (subClaims && Array.isArray((subClaims as any).claims)) {
      claimsArray = (subClaims as any).claims;
    } else {
      console.warn("Unexpected subClaims format:", subClaims);
      claimsArray = [];
    }

    // Validate and sanitize
    return claimsArray.map((sc: any, idx: number) => ({
      id: sc.id || `sc_${idx + 1}`,
      text: sc.text,
      category: sc.category || "CAUSAL",
      importance: sc.importance || "medium",
    }));
  });
}

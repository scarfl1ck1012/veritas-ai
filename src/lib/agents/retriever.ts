// ============================================================
// Evidence Retriever Agent
// ============================================================
import { hybridRetrieve } from "@/lib/rag/retriever";
import type { SubClaim, RetrievalResult } from "@/lib/types";

import { withTrace } from "@/lib/observability/langfuse";

export async function retrieveEvidence(
  subClaims: SubClaim[]
): Promise<RetrievalResult[]> {
  return withTrace("Agent: Retrieve", { subClaims }, async () => {
    const results: RetrievalResult[] = [];

    // Retrieve evidence for each sub-claim (sequentially to respect rate limits)
    for (const sc of subClaims) {
      const evidence = await hybridRetrieve(sc.text, 5);
      results.push({
        subClaimId: sc.id,
        subClaimText: sc.text,
        evidence,
      });
    }

    return results;
  });
}

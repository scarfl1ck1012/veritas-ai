// ============================================================
// Evidence Retriever Agent
// ============================================================
import { hybridRetrieve } from "@/lib/rag/retriever";
import type { SubClaim, RetrievalResult } from "@/lib/types";

export async function retrieveEvidence(
  subClaims: SubClaim[]
): Promise<RetrievalResult[]> {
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
}

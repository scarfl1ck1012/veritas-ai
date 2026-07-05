// ============================================================
// API: /api/retrieve — Evidence Retrieval via Hybrid RAG
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { retrieveEvidence } from "@/lib/agents/retriever";
import type { SubClaim } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { subClaims } = (await req.json()) as { subClaims: SubClaim[] };

    if (!subClaims || !Array.isArray(subClaims) || subClaims.length === 0) {
      return NextResponse.json(
        { error: "subClaims array is required" },
        { status: 400 }
      );
    }

    const results = await retrieveEvidence(subClaims);

    return NextResponse.json({
      success: true,
      results,
      agentStep: "retrieve",
      totalEvidence: results.reduce((sum, r) => sum + r.evidence.length, 0),
    });
  } catch (error) {
    console.error("Retrieval error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Retrieval failed" },
      { status: 500 }
    );
  }
}

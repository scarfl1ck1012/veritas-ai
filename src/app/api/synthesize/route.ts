// ============================================================
// API: /api/synthesize — Report Synthesis
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { synthesizeReport } from "@/lib/agents/synthesizer";
import type { SubClaim, RetrievalResult } from "@/lib/types";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const { claimText, subClaims, retrievalResults } = (await req.json()) as {
      claimText: string;
      subClaims: SubClaim[];
      retrievalResults: RetrievalResult[];
    };

    if (!claimText || !subClaims || !retrievalResults) {
      return NextResponse.json(
        { error: "claimText, subClaims, and retrievalResults are required" },
        { status: 400 }
      );
    }

    const report = await synthesizeReport(claimText, subClaims, retrievalResults);

    return NextResponse.json({
      success: true,
      report,
      agentStep: "synthesize",
    });
  } catch (error) {
    console.error("Synthesis error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Synthesis failed" },
      { status: 500 }
    );
  }
}

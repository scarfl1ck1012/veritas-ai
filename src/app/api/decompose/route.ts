// ============================================================
// API: /api/decompose — Claim Decomposition (streaming JSON)
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { decomposeClaim } from "@/lib/agents/decomposer";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { claim } = await req.json();

    if (!claim || typeof claim !== "string") {
      return NextResponse.json(
        { error: "claim text is required" },
        { status: 400 }
      );
    }

    const subClaims = await decomposeClaim(claim);

    return NextResponse.json({
      success: true,
      subClaims,
      agentStep: "decompose",
      modelUsed: "gemini-2.0-flash",
    });
  } catch (error) {
    console.error("Decomposition error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Decomposition failed" },
      { status: 500 }
    );
  }
}

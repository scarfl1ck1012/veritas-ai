// ============================================================
// API: /api/evaluate — Meta-Evaluation of Reports
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { evaluateReport } from "@/lib/agents/evaluator";
import type { VerificationReport } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { report } = (await req.json()) as { report: VerificationReport };

    if (!report) {
      return NextResponse.json(
        { error: "report is required" },
        { status: 400 }
      );
    }

    const evaluation = await evaluateReport(report);

    return NextResponse.json({
      success: true,
      evaluation,
      agentStep: "evaluate",
    });
  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Evaluation failed" },
      { status: 500 }
    );
  }
}

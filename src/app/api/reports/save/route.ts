import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verificationReports, claims } from "@/lib/db/schema";
import { getAuth } from "@clerk/nextjs/server";
import type { VerificationReport } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { userId } = getAuth(req);
    
    // We allow saving even if there's no userId (for anonymous/public usage depending on settings)
    // But if we want to restrict it, we can enforce it.
    
    const { report, claimText } = await req.json() as { report: VerificationReport, claimText: string };

    if (!report) {
      return NextResponse.json({ error: "report is required" }, { status: 400 });
    }

    const db = getDb();

    // 1. Create the claim first
    const [newClaim] = await db
      .insert(claims)
      .values({
        claimText: claimText || report.claimText,
        status: "verified",
        completedAt: new Date(),
      })
      .returning({ id: claims.id });

    // 2. Save the report and link to the user
    await db
      .insert(verificationReports)
      .values({
        userId: userId || null, // from Clerk
        claimId: newClaim.id,
        overallVerdict: report.overallVerdict,
        overallConfidence: report.overallConfidence,
        reportData: report as unknown as Record<string, unknown>,
        summary: report.summary,
        modelUsed: report.modelUsed || "gemini-2.0-flash",
        processingTimeMs: report.processingTimeMs || 0,
      });

    return NextResponse.json({ success: true, message: "Report saved successfully" });
  } catch (error) {
    console.error("Save report error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save report" },
      { status: 500 }
    );
  }
}

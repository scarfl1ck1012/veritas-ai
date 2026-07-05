import { getDb } from "@/lib/db";
import { verificationReports, claims } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function HistoryPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/");
  }

  const db = getDb();

  // Fetch reports for this user
  const reports = await db
    .select({
      id: verificationReports.id,
      claimId: verificationReports.claimId,
      claimText: claims.claimText,
      overallVerdict: verificationReports.overallVerdict,
      overallConfidence: verificationReports.overallConfidence,
      createdAt: verificationReports.createdAt,
      summary: verificationReports.summary,
    })
    .from(verificationReports)
    .innerJoin(claims, eq(verificationReports.claimId, claims.id))
    .where(eq(verificationReports.userId, user.id))
    .orderBy(desc(verificationReports.createdAt));

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Claim History</h1>
        <p className="text-text-muted">Review your previously verified claims and their verdicts.</p>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border border-border bg-surface-1">
          <p className="text-text-muted">No verification reports found.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {reports.map((report) => (
            <div key={report.id} className="p-6 rounded-2xl border border-border bg-surface-1 hover:bg-surface-2 transition-colors">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h3 className="text-lg font-medium text-text-primary line-clamp-2">
                  {report.claimText}
                </h3>
                <div className="shrink-0 flex items-center gap-2">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                    report.overallVerdict === "SUPPORTED"
                      ? "bg-verdict-supported/10 text-verdict-supported border-verdict-supported/20"
                      : report.overallVerdict === "REFUTED"
                      ? "bg-verdict-refuted/10 text-verdict-refuted border-verdict-refuted/20"
                      : "bg-verdict-inconclusive/10 text-verdict-inconclusive border-verdict-inconclusive/20"
                  }`}>
                    {report.overallVerdict}
                  </span>
                </div>
              </div>
              <p className="text-sm text-text-secondary mb-4 line-clamp-3">
                {report.summary}
              </p>
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>{new Date(report.createdAt).toLocaleDateString()} at {new Date(report.createdAt).toLocaleTimeString()}</span>
                <span>Confidence: {Math.round(report.overallConfidence * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

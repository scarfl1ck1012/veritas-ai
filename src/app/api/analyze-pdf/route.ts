import { NextRequest, NextResponse } from "next/server";
import { analyzePdf } from "@/lib/ai/pdf-analyzer";

export const maxDuration = 60; // Max execution time for vercel

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("pdf") as File | null;
    const claimContext = formData.get("claimContext") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "pdf file is required" },
        { status: 400 }
      );
    }

    if (!claimContext) {
      return NextResponse.json(
        { error: "claimContext is required" },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const mimeType = file.type || "application/pdf";

    // Validate size (e.g. 10MB max for Gemini PDF)
    if (buffer.byteLength > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF file too large. Max size is 10MB." },
        { status: 400 }
      );
    }

    const analysis = await analyzePdf(base64, mimeType, claimContext);

    return NextResponse.json({
      success: true,
      analysis,
      filename: file.name,
      agentStep: "analyze-pdf",
    });
  } catch (error) {
    console.error("PDF analysis error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "PDF analysis failed" },
      { status: 500 }
    );
  }
}

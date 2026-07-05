// ============================================================
// API: /api/analyze-image — Multimodal Image Analysis
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { analyzeImage } from "@/lib/ai/image-analyzer";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const claimContext = formData.get("claimContext") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "image file is required" },
        { status: 400 }
      );
    }

    if (!claimContext) {
      return NextResponse.json(
        { error: "claimContext is required" },
        { status: 400 }
      );
    }

    // Convert file to base64
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    const analysis = await analyzeImage(base64, mimeType, claimContext);

    return NextResponse.json({
      success: true,
      analysis,
      filename: file.name,
      agentStep: "analyze-image",
    });
  } catch (error) {
    console.error("Image analysis error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Image analysis failed" },
      { status: 500 }
    );
  }
}

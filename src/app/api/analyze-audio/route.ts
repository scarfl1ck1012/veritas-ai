// ============================================================
// API: /api/analyze-audio — Multimodal Audio Analysis
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { analyzeAudio } from "@/lib/ai/audio-analyzer";

export const maxDuration = 60; // Max execution time for vercel

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("audio") as File | null;
    const claimContext = formData.get("claimContext") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "audio file is required" },
        { status: 400 }
      );
    }

    if (!claimContext) {
      return NextResponse.json(
        { error: "claimContext is required" },
        { status: 400 }
      );
    }

    // Get arrayBuffer directly
    const buffer = await file.arrayBuffer();
    const mimeType = file.type || "audio/mp3";

    // Validate size (e.g. 5MB max for fast HF inference)
    if (buffer.byteLength > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Audio file too large. Max size is 5MB." },
        { status: 400 }
      );
    }

    const analysis = await analyzeAudio(buffer, mimeType, claimContext);

    return NextResponse.json({
      success: true,
      analysis,
      filename: file.name,
      agentStep: "analyze-audio",
    });
  } catch (error) {
    console.error("Audio analysis error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Audio analysis failed" },
      { status: 500 }
    );
  }
}

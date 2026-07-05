// ============================================================
// Audio Analyzer — Whisper + Gemini
// ============================================================
import { HfInference } from "@huggingface/inference";
import { generateJSON } from "./gemini";

const hf = new HfInference(process.env.HF_ACCESS_TOKEN);

export interface AudioAnalysisResult {
  transcription: string;
  claimRelevance: {
    isRelevant: boolean;
    extractedFacts: string[];
    contradictions: string[];
  };
  sentiment: "distressed" | "neutral" | "calm" | "angry";
}

/**
 * Analyzes an audio file by first transcribing it with Whisper,
 * then extracting structured claim facts via Gemini/Groq.
 */
import { withTrace } from "@/lib/observability/langfuse";

export async function analyzeAudio(
  audioBuffer: ArrayBuffer,
  mimeType: string,
  claimContext: string
): Promise<AudioAnalysisResult> {
  return withTrace("Agent: AnalyzeAudio", { claimContext, mimeType }, async () => {
    if (!process.env.HF_ACCESS_TOKEN) {
      throw new Error("HF_ACCESS_TOKEN is required for audio transcription.");
    }

  // 1. Transcribe audio using HuggingFace Whisper API
  // We use whisper-large-v3 for best accuracy
  let transcription = "";
  try {
    const result = await hf.automaticSpeechRecognition({
      model: "openai/whisper-large-v3",
      data: new Blob([audioBuffer], { type: mimeType }),
    });
    transcription = result.text;
  } catch (error: any) {
    console.error("Whisper transcription failed:", error);
    throw new Error(`Audio transcription failed: ${error.message}`);
  }

  if (!transcription.trim()) {
    throw new Error("Audio transcription resulted in empty text. The file might be silent or corrupted.");
  }

  // 2. Analyze the transcribed text for claim relevance using LLM
  const systemPrompt = `You are an expert insurance claims audio analyst.
You are given a transcription of an audio recording provided by a claimant, alongside the initial written claim context.
Your job is to analyze the transcription and extract structured facts, check for contradictions with the written claim, and assess the claimant's sentiment/tone.

Return ONLY a JSON object matching this TypeScript interface:
{
  "transcription": string, // The raw transcription provided to you
  "claimRelevance": {
    "isRelevant": boolean, // Does the audio relate to the insurance claim?
    "extractedFacts": string[], // Key facts mentioned in the audio (e.g., dates, damage descriptions, amounts)
    "contradictions": string[] // Any facts in the audio that contradict the written claim context
  },
  "sentiment": "distressed" | "neutral" | "calm" | "angry"
}`;

  const prompt = `Written Claim Context:
${claimContext}

Audio Transcription:
"${transcription}"`;

  const analysis = await generateJSON<Omit<AudioAnalysisResult, "transcription">>(prompt, systemPrompt);

    return {
      transcription,
      ...analysis,
    };
  });
}

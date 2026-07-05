// ============================================================
// Image Analyzer — Multimodal Evidence Analysis via Gemini Vision
// ============================================================
// HuggingFace Tasks: Image-Text-to-Text, Image Classification,
//                    Zero-Shot Image Classification
// ============================================================

import { GoogleGenerativeAI } from "@google/generative-ai";
import { withTrace } from "@/lib/observability/langfuse";

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenerativeAI(key);
}

export interface ImageAnalysisResult {
  description: string;
  damageAssessment: {
    hasDamage: boolean;
    damageType: string;
    severity: "none" | "minor" | "moderate" | "severe";
    affectedAreas: string[];
    estimatedRepairRange: string;
  };
  authenticity: {
    isLikelyAuthentic: boolean;
    concerns: string[];
    confidenceScore: number;
  };
  relevantDetails: string[];
}

// --- Analyze an image against a claim context ---
export async function analyzeImage(
  imageBase64: string,
  mimeType: string,
  claimContext: string
): Promise<ImageAnalysisResult> {
  return withTrace("Agent: AnalyzeImage", { claimContext, mimeType }, async () => {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert insurance claim image analyst for Veritas AI.

Analyze this image in the context of the following insurance claim:
"""
${claimContext}
"""

Provide your analysis as JSON with this exact structure:
{
  "description": "Detailed description of what the image shows",
  "damageAssessment": {
    "hasDamage": true/false,
    "damageType": "type of damage visible (e.g., hail dents, water stains, fire damage, collision damage)",
    "severity": "none" | "minor" | "moderate" | "severe",
    "affectedAreas": ["list of affected areas visible"],
    "estimatedRepairRange": "estimated cost range based on visible damage (e.g., '$3,000 - $6,000')"
  },
  "authenticity": {
    "isLikelyAuthentic": true/false,
    "concerns": ["any concerns about image authenticity, staging, or manipulation"],
    "confidenceScore": 0.0-1.0
  },
  "relevantDetails": ["other observations relevant to the claim"]
}

Return ONLY the JSON object.`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    },
  ]);

    const text = result.response.text();
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as ImageAnalysisResult;
  });
}

// --- Batch analyze multiple images ---
export async function analyzeImages(
  images: { base64: string; mimeType: string; filename: string }[],
  claimContext: string
): Promise<{ filename: string; analysis: ImageAnalysisResult }[]> {
  const results: { filename: string; analysis: ImageAnalysisResult }[] = [];

  for (const img of images) {
    try {
      const analysis = await analyzeImage(img.base64, img.mimeType, claimContext);
      results.push({ filename: img.filename, analysis });
    } catch (error) {
      console.error(`Failed to analyze ${img.filename}:`, error);
      results.push({
        filename: img.filename,
        analysis: {
          description: "Analysis failed",
          damageAssessment: {
            hasDamage: false,
            damageType: "unknown",
            severity: "none",
            affectedAreas: [],
            estimatedRepairRange: "N/A",
          },
          authenticity: {
            isLikelyAuthentic: false,
            concerns: ["Analysis failed — manual review required"],
            confidenceScore: 0,
          },
          relevantDetails: [`Error: ${error instanceof Error ? error.message : "Unknown error"}`],
        },
      });
    }

    // Rate limiting between images
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return results;
}

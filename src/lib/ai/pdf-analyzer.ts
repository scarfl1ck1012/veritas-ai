// ============================================================
// PDF Analyzer — Multimodal Evidence Analysis via Gemini 2.0
// ============================================================
// Uses Gemini 2.0 Flash's native PDF understanding to extract
// structured text, estimates, and tabular data from documents.
// ============================================================

import { GoogleGenerativeAI } from "@google/generative-ai";
import { withTrace } from "@/lib/observability/langfuse";

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenerativeAI(key);
}

export interface PdfAnalysisResult {
  documentType: "repair_estimate" | "police_report" | "medical_bill" | "policy_document" | "other";
  summary: string;
  extractedFacts: string[];
  financials: {
    totalAmount: number | null;
    currency: string | null;
    lineItems: { description: string; amount: number }[];
  };
  authenticity: {
    isLikelyAuthentic: boolean;
    concerns: string[];
    confidenceScore: number;
  };
}

/**
 * Analyzes a PDF document (base64) using Gemini 2.0 Flash
 */
export async function analyzePdf(
  pdfBase64: string,
  mimeType: string,
  claimContext: string
): Promise<PdfAnalysisResult> {
  return withTrace("Agent: AnalyzePdf", { claimContext, mimeType }, async () => {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert insurance document parser for Veritas AI.
Analyze this PDF document in the context of the following insurance claim:
"""
${claimContext}
"""

Extract structured data from the document. Pay close attention to financial tables, estimates, and factual statements that relate to the claim.

Return ONLY a JSON object matching this TypeScript interface:
{
  "documentType": "repair_estimate" | "police_report" | "medical_bill" | "policy_document" | "other",
  "summary": "Brief summary of the document's contents",
  "extractedFacts": ["List of key facts, dates, names, or events mentioned in the document"],
  "financials": {
    "totalAmount": number | null, // The final total or sum if present
    "currency": "USD" | "EUR" | etc or null,
    "lineItems": [
      { "description": "description of the item or labor", "amount": number }
    ]
  },
  "authenticity": {
    "isLikelyAuthentic": true/false, // Does this look like a standard document?
    "concerns": ["Any signs of tampering, inconsistencies, or unusual formatting"],
    "confidenceScore": 0.0-1.0
  }
}

Return ONLY the JSON object, with no markdown formatting.`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: mimeType || "application/pdf",
          data: pdfBase64,
        },
      },
    ]);

    const text = result.response.text();
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as PdfAnalysisResult;
  });
}

// ============================================================
// Gemini AI Client — Free Tier
// ============================================================
import { GoogleGenerativeAI, type GenerateContentResult } from "@google/generative-ai";

let genAI: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error(
        "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey"
      );
    }
    genAI = new GoogleGenerativeAI(key);
  }
  return genAI;
}

// --- Text Generation (streaming) ---
export async function* streamText(
  prompt: string,
  systemInstruction?: string
): AsyncGenerator<string> {
  const model = getClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: systemInstruction || undefined,
  });

  const result = await model.generateContentStream(prompt);
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}

// --- Text Generation (non-streaming, for structured output) ---
export async function generateText(
  prompt: string,
  systemInstruction?: string
): Promise<string> {
  const model = getClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: systemInstruction || undefined,
  });

  const result: GenerateContentResult = await model.generateContent(prompt);
  return result.response.text();
}

// --- JSON Generation (structured output) ---
export async function generateJSON<T>(
  prompt: string,
  systemInstruction?: string
): Promise<T> {
  const model = getClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: systemInstruction || undefined,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    // Sometimes the model wraps JSON in markdown code blocks
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as T;
  }
}

// --- Embedding Generation ---
export async function generateEmbedding(text: string): Promise<number[]> {
  const model = getClient().getGenerativeModel({
    model: "gemini-embedding-exp-03-07",
  });

  const result = await model.embedContent(text);
  return result.embedding.values;
}

// --- Batch Embeddings (with rate limiting) ---
export async function generateEmbeddings(
  texts: string[],
  batchSize = 5,
  delayMs = 200
): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((t) => generateEmbedding(t))
    );
    embeddings.push(...batchResults);

    // Rate limiting for free tier
    if (i + batchSize < texts.length) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return embeddings;
}

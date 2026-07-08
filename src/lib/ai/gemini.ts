// ============================================================
// Gemini AI Client — Free Tier
// ============================================================
import { GoogleGenerativeAI, type GenerateContentResult } from "@google/generative-ai";
import Groq from "groq-sdk";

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

let groqClient: Groq | null = null;
function getGroqClient(): Groq | null {
  if (groqClient === null && process.env.GROQ_API_KEY) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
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
  try {
    const model = getClient().getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: systemInstruction || undefined,
    });

    const result: GenerateContentResult = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: any) {
    // Fallback to Groq if rate limited (429) or server error (500+)
    const status = error.status || error.response?.status;
    if ((status === 429 || status >= 500) && getGroqClient()) {
      console.warn("⚠️ Gemini failed, falling back to Groq (llama-3.3-70b-versatile) for text generation...");
      const groq = getGroqClient()!;
      const messages: any[] = [];
      if (systemInstruction) {
        messages.push({ role: "system", content: systemInstruction });
      }
      messages.push({ role: "user", content: prompt });
      
      const completion = await groq.chat.completions.create({
        messages,
        model: "llama-3.3-70b-versatile",
      });
      return completion.choices[0]?.message?.content || "";
    }
    throw error;
  }
}

// --- JSON Generation (structured output) ---
export async function generateJSON<T>(
  prompt: string,
  systemInstruction?: string
): Promise<T> {
  let text = "";
  try {
    const model = getClient().getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: systemInstruction || undefined,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(prompt);
    text = result.response.text();
  } catch (error: any) {
    const status = error.status || error.response?.status;
    if ((status === 429 || status >= 500) && getGroqClient()) {
      console.warn("⚠️ Gemini failed, falling back to Groq (llama-3.3-70b-versatile) for JSON generation...");
      const groq = getGroqClient()!;
      const messages: any[] = [];
      if (systemInstruction) {
        messages.push({ role: "system", content: systemInstruction });
      }
      messages.push({ role: "user", content: prompt + "\n\nCRITICAL: Respond ONLY with valid JSON." });
      
      const completion = await groq.chat.completions.create({
        messages,
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });
      text = completion.choices[0]?.message?.content || "{}";
    } else {
      throw error;
    }
  }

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
    model: "gemini-embedding-2",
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

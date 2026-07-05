// ============================================================
// Langfuse Observability Integration
// ============================================================
import { Langfuse } from "langfuse";

// Initialize Langfuse client
// Requires LANGFUSE_SECRET_KEY and LANGFUSE_PUBLIC_KEY in .env.local
const langfuse = new Langfuse({
  secretKey: process.env.LANGFUSE_SECRET_KEY || "",
  publicKey: process.env.LANGFUSE_PUBLIC_KEY || "",
  baseUrl: process.env.LANGFUSE_BASEURL || "https://cloud.langfuse.com",
});

const isLangfuseConfigured = !!process.env.LANGFUSE_PUBLIC_KEY;

// Log missing config once to avoid spamming the console
if (!isLangfuseConfigured && process.env.NODE_ENV !== "production") {
  console.warn(
    "⚠️ Langfuse credentials not found. Tracing is disabled. Add LANGFUSE_PUBLIC_KEY & LANGFUSE_SECRET_KEY to .env.local for observability."
  );
}

/**
 * Wraps an agent execution block with a Langfuse trace.
 * Use this for high-level agent steps (Decompose, Retrieve, Synthesize).
 */
export async function withTrace<T>(
  name: string,
  input: any,
  executionBlock: (trace: any) => Promise<T>
): Promise<T> {
  if (!isLangfuseConfigured) {
    return executionBlock(null);
  }

  const trace = langfuse.trace({
    name,
    input,
    metadata: { env: process.env.NODE_ENV },
  });

  try {
    const result = await executionBlock(trace);
    trace.update({ output: result });
    return result;
  } catch (error) {
    trace.update({ output: { error: error instanceof Error ? error.message : "Unknown error" } });
    throw error;
  } finally {
    // Flush asynchronously to not block the request
    await langfuse.flushAsync();
  }
}

/**
 * Logs an LLM generation call inside a parent trace.
 */
export function traceLLM(
  parentTrace: any, // LangfuseTraceClient
  model: string,
  prompt: string,
  systemInstruction?: string,
  options?: any
) {
  if (!parentTrace || !isLangfuseConfigured) {
    return {
      end: () => {},
      update: () => {},
    };
  }

  const generation = parentTrace.generation({
    name: "LLM Generation",
    model,
    modelParameters: options,
    input: [
      ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
      { role: "user", content: prompt }
    ],
  });

  return generation;
}

export default langfuse;

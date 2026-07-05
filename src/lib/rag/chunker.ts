// ============================================================
// Text Chunker — Recursive, paragraph-aware splitting
// ============================================================

export interface TextChunk {
  content: string;
  section: string;
  chunkIndex: number;
  tokenCount: number;
}

// Simple token approximation (1 token ≈ 4 chars for English)
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

// Split on section headers (markdown-style or ALL-CAPS lines)
function extractSections(text: string): { title: string; content: string }[] {
  const lines = text.split("\n");
  const sections: { title: string; content: string }[] = [];
  let currentTitle = "General";
  let currentContent: string[] = [];

  for (const line of lines) {
    // Detect markdown headers or ALL-CAPS section titles
    const headerMatch = line.match(/^#{1,4}\s+(.+)$/);
    const capsMatch = line.match(/^([A-Z][A-Z\s]{3,})$/);
    const numberedMatch = line.match(/^(?:SECTION|ARTICLE|PART)\s+\d+[.:]\s*(.+)/i);

    if (headerMatch || capsMatch || numberedMatch) {
      // Save previous section
      if (currentContent.length > 0) {
        sections.push({
          title: currentTitle,
          content: currentContent.join("\n").trim(),
        });
      }
      currentTitle = (headerMatch?.[1] || capsMatch?.[1] || numberedMatch?.[1] || "").trim();
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }

  // Push the last section
  if (currentContent.length > 0) {
    sections.push({
      title: currentTitle,
      content: currentContent.join("\n").trim(),
    });
  }

  return sections.filter((s) => s.content.length > 10);
}

// Recursively split text into chunks of target token size
function recursiveSplit(
  text: string,
  targetTokens: number,
  overlap: number,
  separators: string[] = ["\n\n", "\n", ". ", " "]
): string[] {
  if (estimateTokens(text) <= targetTokens) {
    return [text.trim()].filter((t) => t.length > 0);
  }

  const separator = separators[0];
  const nextSeparators = separators.slice(1);
  const parts = text.split(separator);

  const chunks: string[] = [];
  let current = "";

  for (const part of parts) {
    const combined = current ? current + separator + part : part;

    if (estimateTokens(combined) > targetTokens && current) {
      chunks.push(current.trim());

      // Overlap: keep the last portion of the previous chunk
      const overlapText = current.split(separator).slice(-1).join(separator);
      current =
        estimateTokens(overlapText) < overlap * 4
          ? overlapText + separator + part
          : part;
    } else {
      current = combined;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  // If we couldn't split with this separator, try the next one
  if (chunks.length === 1 && nextSeparators.length > 0) {
    return recursiveSplit(text, targetTokens, overlap, nextSeparators);
  }

  return chunks.filter((c) => c.length > 10);
}

// Main chunking function
export function chunkText(
  text: string,
  options: {
    targetTokens?: number;
    overlapTokens?: number;
    sourceLabel?: string;
  } = {}
): TextChunk[] {
  const { targetTokens = 512, overlapTokens = 50, sourceLabel = "" } = options;

  const sections = extractSections(text);
  const allChunks: TextChunk[] = [];
  let globalIndex = 0;

  for (const section of sections) {
    const splits = recursiveSplit(section.content, targetTokens, overlapTokens);

    for (const split of splits) {
      allChunks.push({
        content: split,
        section: section.title || sourceLabel,
        chunkIndex: globalIndex++,
        tokenCount: estimateTokens(split),
      });
    }
  }

  return allChunks;
}

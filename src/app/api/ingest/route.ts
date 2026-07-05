// ============================================================
// API: /api/ingest — Document Ingestion Pipeline
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { chunkText } from "@/lib/rag/chunker";
import { generateEmbeddings } from "@/lib/ai/gemini";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, source, content, documentType = "policy" } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "title and content are required" },
        { status: 400 }
      );
    }

    const sql = getSql();

    // 1. Insert the document
    const [doc] = await sql`
      INSERT INTO documents (title, source, content, document_type)
      VALUES (${title}, ${source || title}, ${content}, ${documentType})
      RETURNING id
    `;

    // 2. Chunk the text
    const chunks = chunkText(content, {
      targetTokens: 512,
      overlapTokens: 50,
      sourceLabel: title,
    });

    // 3. Generate embeddings in batches
    const texts = chunks.map((c) => c.content);
    const embeddings = await generateEmbeddings(texts, 3, 300);

    // 4. Insert chunks with embeddings
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embeddingStr = `[${embeddings[i].join(",")}]`;

      await sql`
        INSERT INTO document_chunks (document_id, content, section, chunk_index, token_count, embedding)
        VALUES (
          ${doc.id},
          ${chunk.content},
          ${chunk.section},
          ${chunk.chunkIndex},
          ${chunk.tokenCount},
          ${embeddingStr}::vector
        )
      `;
    }

    return NextResponse.json({
      success: true,
      documentId: doc.id,
      chunksCreated: chunks.length,
      message: `Ingested "${title}" → ${chunks.length} chunks with embeddings`,
    });
  } catch (error) {
    console.error("Ingestion error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ingestion failed" },
      { status: 500 }
    );
  }
}

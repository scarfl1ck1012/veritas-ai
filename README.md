# Veritas AI

Production-grade multimodal claim verification engine built with Next.js, Gemini AI, and pgvector.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your keys (see below)

# 3. Start the dev server
npm run dev

# 4. Initialize the database (one-time)
# Visit http://localhost:3000, then run:
curl -X POST http://localhost:3000/api/init-db

# 5. Seed sample documents
npx tsx scripts/seed.ts

# 6. Open http://localhost:3000/verify and submit a claim!
```

## Free Tier Setup

### 1. Neon PostgreSQL (Database + Vector Store)
1. Go to [console.neon.tech](https://console.neon.tech)
2. Create a free project (no credit card needed)
3. Copy the connection string to `DATABASE_URL` in `.env.local`

### 2. Google Gemini API (LLM + Embeddings)
1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Create an API key (free tier, no billing needed)
3. Copy the key to `GEMINI_API_KEY` in `.env.local`

## Architecture

```
Claim → Decomposer Agent → Sub-claims
                              ↓
                    Evidence Retriever (Hybrid RAG)
                    - Semantic search (pgvector)
                    - Keyword search (tsvector)
                    - Reciprocal Rank Fusion
                              ↓
                    Report Synthesizer → Verification Report
                    - Per-sub-claim verdicts
                    - Confidence scores
                    - Evidence citations
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | Next.js (App Router) |
| LLM | Google Gemini 2.0 Flash (free) |
| Vector DB | Neon PostgreSQL + pgvector |
| ORM | Drizzle |
| Deployment | Vercel (Hobby plan, free) |
| Language | TypeScript |

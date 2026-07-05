<div align="center">

# 🛡️ Veritas AI

### Production-Grade Multimodal Claim Verification Engine

**7-Agent Orchestration Pipeline · Hybrid RAG · Gemini 2.0 Flash · pgvector**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Gemini](https://img.shields.io/badge/Gemini_2.0-Flash-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![Neon](https://img.shields.io/badge/Neon-Serverless_Postgres-00E5A0?style=flat-square)](https://neon.tech)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=flat-square&logo=clerk&logoColor=white)](https://clerk.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?style=flat-square&logo=vercel)](https://vercel.com)

</div>

---

## What is Veritas AI?

Veritas AI is a **multi-agent AI system** that takes an insurance claim (text, images, audio recordings, PDF documents) and produces a structured **verification report** with per-sub-claim verdicts, confidence scores, and cited evidence.

It demonstrates production-level AI engineering patterns:

- **Multi-Agent Orchestration** — 7 specialized agents in a sequential pipeline
- **Hybrid RAG** — Semantic search (pgvector HNSW) + keyword search (tsvector GIN) fused via Reciprocal Rank Fusion
- **Multimodal Analysis** — Image damage assessment, audio transcription & fact extraction, PDF document parsing
- **LLM Resilience** — Automatic Groq Llama 3 fallback when Gemini hits free-tier rate limits
- **Observability** — Full Langfuse tracing across all agent execution paths
- **Authentication** — Clerk-powered user sessions with persistent report history

> **💰 Runs entirely on free tiers** — no credit card required for any service.

---

## Architecture

```
                          ┌─────────────────────┐
                          │    User Input        │
                          │  Text + Image/Audio  │
                          │  + PDF (optional)    │
                          └──────────┬──────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              ▼                      ▼                      ▼
     ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
     │  Image Analyzer  │  │  Audio Analyzer  │  │  PDF Analyzer   │
     │  Gemini Vision   │  │  Whisper + LLM   │  │  Gemini 2.0     │
     └────────┬────────┘  └────────┬────────┘  └────────┬────────┘
              │                    │                     │
              └──────────┬─────────┴─────────────────────┘
                         ▼
              ┌─────────────────────┐
              │   Claim Decomposer  │  Break claim → sub-claims
              └──────────┬──────────┘
                         ▼
              ┌─────────────────────┐
              │  Evidence Retriever │  Hybrid RAG (pgvector + tsvector)
              │  Reciprocal Rank    │  with cross-encoder reranking
              │  Fusion             │
              └──────────┬──────────┘
                         ▼
              ┌─────────────────────┐
              │  Report Synthesizer │  Per-sub-claim verdicts
              │  Structured output  │  + confidence scores
              └──────────┬──────────┘
                         ▼
              ┌─────────────────────┐
              │   Meta-Evaluator    │  Quality assurance gate
              │   Self-critique     │  Score + approve/reject
              └──────────┬──────────┘
                         ▼
              ┌─────────────────────┐
              │  Verification Report│  → Save to DB with userId
              └─────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 16 (App Router) | Full-stack React with API routes |
| **Language** | TypeScript | End-to-end type safety |
| **Primary LLM** | Gemini 2.0 Flash | Text/JSON/Vision/PDF generation |
| **Fallback LLM** | Groq (Llama 3 70B) | Automatic failover on 429/5xx |
| **Embeddings** | Gemini `text-embedding-004` | 768-dim vectors for semantic search |
| **ASR** | HuggingFace Whisper Large v3 | Audio transcription |
| **Database** | Neon PostgreSQL | Serverless Postgres (HTTP driver) |
| **Vector Search** | pgvector (HNSW) | Approximate nearest neighbor search |
| **Keyword Search** | tsvector (GIN) | Full-text search with ranking |
| **ORM** | Drizzle ORM | Type-safe schema + queries |
| **Auth** | Clerk | Session management + protected routes |
| **Observability** | Langfuse | Distributed tracing for all agents |
| **Deployment** | Vercel | Serverless hosting (hobby tier) |

---

## Agent Pipeline

| # | Agent | Model | Description |
|---|-------|-------|-------------|
| 1 | **Image Analyzer** | Gemini 2.0 Flash Vision | Detects damage type, severity, affected areas, and authenticity from photos |
| 2 | **Audio Analyzer** | Whisper v3 → Gemini Flash | Transcribes claimant statements, extracts facts, detects contradictions |
| 3 | **PDF Analyzer** | Gemini 2.0 Flash | Parses repair estimates, police reports, medical bills for facts & financials |
| 4 | **Claim Decomposer** | Gemini 2.0 Flash | Breaks compound claims into independently verifiable sub-claims |
| 5 | **Evidence Retriever** | Embedding + RRF | Hybrid RAG: pgvector semantic + tsvector keyword, fused via RRF |
| 6 | **Report Synthesizer** | Gemini 2.0 Flash | Produces structured verdict (SUPPORTED/REFUTED/INCONCLUSIVE) per sub-claim |
| 7 | **Meta-Evaluator** | Gemini 2.0 Flash | Self-critique quality gate — scores reports for faithfulness & calibration |

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/scarfl1ck1012/veritas-ai.git
cd veritas-ai

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your API keys (see Environment Setup below)

# 4. Start the dev server
npm run dev

# 5. Initialize the database (one-time, in another terminal)
curl -X POST http://localhost:3000/api/init-db

# 6. Seed sample insurance documents
npx tsx scripts/seed.ts

# 7. Open http://localhost:3000/verify and submit a claim!
```

---

## Environment Setup

All services have **free tiers** — no credit card required:

| Service | Get Your Key | Required |
|---------|-------------|----------|
| **Neon PostgreSQL** | [console.neon.tech](https://console.neon.tech) | ✅ Yes |
| **Google Gemini** | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | ✅ Yes |
| **Groq** | [console.groq.com](https://console.groq.com) | ✅ Yes (fallback) |
| **HuggingFace** | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) | Optional (audio) |
| **Clerk** | [clerk.com](https://clerk.com) | Optional (auth) |
| **Langfuse** | [langfuse.com](https://langfuse.com) | Optional (tracing) |

See [`.env.local.example`](.env.local.example) for the full list.

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/init-db` | POST | Initialize database tables and indexes |
| `/api/ingest` | POST | Ingest and chunk documents into vector store |
| `/api/decompose` | POST | Decompose a claim into sub-claims |
| `/api/retrieve` | POST | Hybrid RAG evidence retrieval |
| `/api/synthesize` | POST | Generate structured verification report |
| `/api/evaluate` | POST | Meta-evaluate report quality |
| `/api/analyze-image` | POST | Multimodal image damage analysis |
| `/api/analyze-audio` | POST | Audio transcription + fact extraction |
| `/api/analyze-pdf` | POST | PDF document parsing + financial extraction |
| `/api/reports/save` | POST | Save report to database (with userId) |

---

## Project Structure

```
veritas-ai/
├── src/
│   ├── app/
│   │   ├── api/                  # 10 API routes
│   │   │   ├── analyze-audio/    # Whisper ASR + fact extraction
│   │   │   ├── analyze-image/    # Vision damage assessment
│   │   │   ├── analyze-pdf/      # PDF document parsing
│   │   │   ├── decompose/        # Claim decomposition
│   │   │   ├── evaluate/         # Meta-evaluation
│   │   │   ├── ingest/           # Document ingestion
│   │   │   ├── init-db/          # Database initialization
│   │   │   ├── reports/save/     # Report persistence
│   │   │   ├── retrieve/         # Hybrid RAG retrieval
│   │   │   └── synthesize/       # Report synthesis
│   │   ├── history/              # Report history dashboard
│   │   ├── verify/               # Main verification UI
│   │   ├── globals.css           # Design system
│   │   ├── layout.tsx            # Root layout + ClerkProvider
│   │   └── page.tsx              # Landing page
│   ├── components/
│   │   └── Navbar.tsx            # Auth-aware navigation
│   ├── lib/
│   │   ├── agents/               # 4 core agents (decomposer, retriever, synthesizer, evaluator)
│   │   ├── ai/                   # Gemini client, image/audio/pdf analyzers
│   │   ├── db/                   # Drizzle schema + Neon client
│   │   ├── eval/                 # Evaluation harness + golden dataset
│   │   ├── observability/        # Langfuse tracing wrapper
│   │   ├── prompts/              # Versioned prompt templates
│   │   ├── rag/                  # Chunker + hybrid retriever
│   │   └── types.ts              # Shared TypeScript types
│   └── middleware.ts             # Clerk route protection
├── scripts/
│   └── seed.ts                   # Document seeding script
├── .env.local.example            # Environment variable template
└── package.json
```

---

## Key Design Decisions

### Why Hybrid RAG?
Pure semantic search misses exact terminology (policy numbers, clause references). Pure keyword search misses semantic similarity. **Reciprocal Rank Fusion** combines both, giving us the best of both worlds with zero additional latency.

### Why Groq Fallback?
Gemini's free tier has generous but finite rate limits. Rather than failing, Veritas automatically falls back to Groq's Llama 3 70B (also free) for text generation, ensuring the pipeline never breaks under load.

### Why Step-by-Step API Routes?
Vercel's serverless functions have a 300-second timeout on hobby tier. By splitting the pipeline into independent API routes (`/decompose` → `/retrieve` → `/synthesize` → `/evaluate`), each step runs within its own function invocation, avoiding timeouts on long claims.

### Why Gemini for PDFs?
Gemini 2.0 Flash has native multimodal PDF understanding — it can read tables, parse structured data, and extract financials directly from document bytes without requiring OCR preprocessing or third-party libraries.

---

## License

MIT

---

<div align="center">

**Built with ❤️ by [scarfl1ck1012](https://github.com/scarfl1ck1012)**

</div>

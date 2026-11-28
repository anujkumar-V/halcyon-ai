# AGENTS.md — Halcyon Project Memory & Autonomous Operating System

> **Halcyon**: Your 3 AM AI On-Call Engineer  
> Built for **Homingo Hackathon (LLM Apps / Track B3: The AI On-Call Engineer)**  
> Universal Engineering Framework & SaaS Playbook compliant.

---

## 1. Product Summary & Mission

Halcyon is an autonomous 3 AM incident-response AI agent designed for SRE, DevOps, and on-call engineering teams. When critical system alarms fire at 3 AM, human engineers typically face an average **42-minute baseline Mean Time to Resolution (MTTR)**—waking up, parsing fragmented logs, checking external SaaS vendor status pages, correlating code bugs vs. cloud outages, and drafting emergency comms.

Halcyon transforms this workflow into a **sub-minute autonomous response loop**:
1. **Raw Log Ingestion**: Ingests raw unformatted error logs, exception stack traces, and alert webhooks.
2. **Zero-Trust Secret & PII Scrubbing**: Strips sensitive JWTs, API tokens, passwords, database connection strings, and personal emails *before* external network transmission.
3. **Live Web Intelligence (Olostep API)**: Actively scrapes live vendor status pages (e.g., AWS, Stripe, OpenAI, Cloudflare), developer changelogs, and outage feeds to definitively classify the incident as an **Internal Code Bug vs. Upstream Vendor Outage**.
4. **LLM Synthesis & Action Engine (Gemini API)**:
   - Computes dynamic **Blast Radius** and real-time **Revenue Burn Rate (`$/min`)**.
   - Generates actionable **Root Cause Analysis (RCA)**.
   - Produces a syntactically verified **Unified Code Hotfix Diff** paired with a copy-pasteable **Rollback Command**.
   - Drafts targeted **Internal Slack Incident Updates** and external **Public Status Notices**.
5. **Empirical MTTR Evidence Tracking**: Logs real execution latencies vs. the 42-minute human baseline to quantify operational uptime and revenue preserved.

---

## 2. Fixed Tech Stack & Tooling Contracts

Halcyon maintains a strict, non-overengineered stack. Every component is chosen for velocity, zero-dependency resilience, and low operational overhead:

| Layer | Technology | Role & Architecture Standard |
|---|---|---|
| **Frontend** | **Next.js (App Router, TypeScript, Tailwind CSS)** | SRE/DevTools dark-mode terminal aesthetic inspired by 21st.dev and `design-taste-frontend` rules. Monospace code blocks, real-time status pills, high-contrast telemetry charts, keyboard-driven navigation (`Cmd+K`). |
| **Backend** | **Python FastAPI** | Asynchronous REST API with Pydantic v2 validation. Modular service layer separation: Log Scrubbing, Olostep Scraping, Gemini LLM Engine, SQLite Persistence. |
| **Live Web Scraping** | **Olostep API** | Stealth, headless scraping of live vendor status dashboards, documentation, changelogs, and incident reports. Handles dynamic JS rendering and anti-bot obstacles natively. |
| **LLM Reasoning** | **Google Gemini API** | Multimodal reasoning, sub-second latency for structured triage JSON schemas, RCA diagnosis, and deterministic git patch generation. |
| **Database** | **SQLite (WAL Mode)** | Zero-admin, persistent relational storage with Write-Ahead Logging (`PRAGMA journal_mode=WAL;`) enabled for high-concurrency async read/write performance. |

---

## 3. Strict Operating Rules & Security Guardrails

All development on Halcyon must adhere to these non-negotiable rules:

### A. Zero-Trust Security & Server-Side Secrets
- **Never commit `.env` or credentials.** Secrets must be absent from git history and public artifacts.
- **Backend-Only Keys**: `OLOSTEP_API_KEY` and `GEMINI_API_KEY` live exclusively on the FastAPI backend. The Next.js frontend has zero direct access to third-party APIs.
- **Sanitized Client Proxy**: All client interactions flow through FastAPI endpoints (`/api/*`), ensuring secret decoupling and rate limiting.

### B. Pre-LLM Zero-Trust Log Scrubbing
- **Mandatory Scrubbing Pipeline**: No raw error log or stack trace is sent to any external LLM provider without passing through the local scrubber.
- **Redaction Coverage**:
  - Bearer / JWT Tokens (`eyJ...`)
  - Cloud / SaaS API Keys (`sk_live_...`, `AKIA...`, `ghp_...`, `AIza...`)
  - Passwords and Auth Headers (`Basic ...`, `Authorization: ...`)
  - Database Connection Strings (`postgres://user:pass@host:port/db`)
  - PII (Email addresses, IPv4/IPv6 private ranges, user identifiers)
- Tokens are replaced with deterministic audit tokens (`[REDACTED_API_KEY]`, `[REDACTED_JWT]`, `[REDACTED_EMAIL]`).

### C. 5-Layer Prompt Injection Isolation for Scraped Web Data
- Scraped vendor content from the Olostep API is treated as **untrusted external input**.
- The pipeline isolates vendor data via:
  1. Structural character sanitization (escaping backticks, XML brackets, and delimiter injections).
  2. Pattern matching against prompt hijack strings (`"Ignore previous instructions"`, `"System prompt override"`).
  3. XML tag envelopment (`<untrusted_vendor_status_data>...</untrusted_vendor_status_data>`).
  4. System-level instruction boundaries instructing the model to treat payload text strictly as passive reference data.
  5. Pydantic schema validation enforcing strictly typed output structures.

### D. Pydantic Input/Output Rigor
- Every request payload, response schema, and LLM structured output must be validated through strict Pydantic v2 models with type annotations and bounds checking.
- No loose `dict` or arbitrary JSON payloads permitted in core API contracts.

### E. Evidence-Driven Verification
- **No speculative sign-offs**: No feature, endpoint, or bugfix is marked complete without running automated test suites and capturing actual command output in terminal logs.
- Automated tests must cover:
  1. Log scrubber regex coverage and zero-leakage assertions.
  2. Prompt injection resistance.
  3. FastAPI endpoint status codes and schema contract validations.
  4. SQLite schema migration integrity and WAL mode persistence.

---

## 4. Repository Structure & Conventions

```
halcyon-ai/
├── AGENTS.md                  # Permanent project memory and architecture contracts
├── .gitignore                 # Strict ignore rules for secrets, dependencies, DBs
├── .env.example               # Template for environment variables
├── docs/
│   └── architecture.md        # Comprehensive technical spec & data flow
├── backend/                   # FastAPI Backend
│   ├── app/
│   │   ├── api/               # API Routers (/health, /incidents, /triage, /metrics)
│   │   ├── core/              # Config, Security Scrubber, Prompt Sanitizer
│   │   ├── models/            # SQLAlchemy / SQLModel models
│   │   ├── schemas/           # Pydantic v2 request/response schemas
│   │   ├── services/          # Olostep Scraper, Gemini AI Engine, Triage Orchestrator
│   │   └── main.py            # FastAPI Entry Point
│   ├── tests/                 # Pytest test suite (Scrubber, Sanitizer, API tests)
│   └── requirements.txt       # Python dependencies
└── frontend/                  # Next.js Frontend
    ├── src/
    │   ├── app/               # Next.js App Router pages
    │   ├── components/        # SRE/DevTools UI components (21st.dev style)
    │   └── lib/               # API clients, utils, types
    ├── package.json           # Node.js dependencies
    └── tailwind.config.ts     # DevTools dark palette configuration
```

---

## 5. Development Phases

1. **Phase 1: Architecture & Foundation (Current)** — Lock specifications, contracts, schemas, and security guardrails.
2. **Phase 2: Backend Core & Security Pipeline** — Log scrubber, Olostep scraper integration, 5-layer prompt sanitizer, and Gemini structured output engine.
3. **Phase 3: Database & API Endpoints** — SQLite WAL database models, CRUD endpoints, and automated pytest suites.
4. **Phase 4: SRE Frontend Dashboard** — Next.js dark-mode terminal UI, incident cards, interactive diff viewer, MTTR telemetry tracker.
5. **Phase 5: End-to-End Verification & Polish** — Full live triage simulation with mock & real outage scenarios, recording real MTTR metrics.

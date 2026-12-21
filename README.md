# NyayaSetu — AI-Powered Legal Technology Platform

NyayaSetu is an independent Indian legal technology platform built around a three-service architecture: **Next.js App Router** frontend (`frontend/`), **Express.js + Mongoose** primary backend (`backend/`) connected to **MongoDB**, and an internal **Python + FastAPI** AI microservice (`ai-service/`).

---

## Architecture

```text
Frontend (Next.js)
        │  HTTPS / JWT Auth
        ▼
Express.js Backend (/api/v1)
        ├──► MongoDB Atlas (Users, Cases, Documents, Consultations, AI Conversations)
        └──► FastAPI AI Microservice (Internal HTTP + X-Internal-Service-Key)
                 ├── Legal AI Assistant (Chat + SSE Streaming, EN / HI / TA)
                 ├── Document Analysis (PDF, DOCX, TXT)
                 ├── Document Summarization
                 ├── Legal Document Generation (Drafts requiring lawyer review)
                 ├── Multilingual Translation (EN <-> HI, EN <-> TA)
                 └── Legal Search & Statutory Retrieval
```

- **Authentication & Rate Limiting**: Handled exclusively by Express.js (`backend/`). FastAPI does not accept unauthenticated external user traffic or maintain a duplicate user/case database.
- **No Redis**: Excluded by architecture design.

---

## Project Structure

```text
Final_year_Project/
├── frontend/                   # Next.js 15 App Router + React 19 + TypeScript UI
│   ├── src/
│   │   ├── app/                # Pages & layouts (/, /legal-resources, /dashboard/*)
│   │   ├── features/           # AuthGuard, CaseTimeline, AIChatInterface, FloatingAIChat
│   │   ├── services/           # Express API client modules (auth, case, document, consultation, ai)
│   │   └── config/env.ts
│   ├── tests/                  # Playwright responsive suite
│   ├── Dockerfile
│   └── .env.example
├── backend/                    # Primary Express.js + Mongoose Backend
│   ├── src/
│   │   ├── config/             # MongoDB, CORS, environment configuration
│   │   ├── controllers/        # Includes ai.controller.js
│   │   ├── models/             # Includes AiConversation.js
│   │   ├── routes/             # Includes ai.routes.js (/api/v1/ai/*)
│   │   ├── services/           # Includes aiService.js (internal FastAPI proxy + timeout handling)
│   │   └── middlewares/        # Auth, CSRF, rateLimit (aiRateLimiter), upload (aiDocumentUpload)
│   ├── tests/                  # Vitest + Supertest suites (express + ai integration)
│   ├── Dockerfile
│   └── .env.example
├── ai-service/                 # Dedicated Internal FastAPI AI Microservice
│   ├── app/
│   │   ├── main.py             # FastAPI app, /health, global error handlers
│   │   ├── config.py           # Pydantic settings (AI_PROVIDER, AI_MODEL, INTERNAL_SERVICE_KEY)
│   │   ├── api/routes/         # chat.py, documents.py, translation.py, legal_search.py
│   │   ├── services/           # llm_provider.py, legal_assistant.py, document_analyzer.py, document_generator.py, translator.py, legal_retrieval.py
│   │   ├── schemas/            # Pydantic request/response models
│   │   └── core/               # security.py (X-Internal-Service-Key), exceptions.py
│   ├── tests/                  # Pytest suite
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── docs/                       # Architecture, security, API, UI/UX & test documentation
├── docker-compose.yml          # Frontend + Express Backend + Internal FastAPI + MongoDB
└── package.json                # Monorepo helper scripts
```

---

## Environment Configuration

Copy each `.env.example` without committing real secrets:
- `frontend/.env.example` -> `frontend/.env.local` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_BASE_URL`)
- `backend/.env.example` -> `backend/.env` (`MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `AI_SERVICE_URL`, `AI_SERVICE_INTERNAL_KEY`, SMTP config)
- `ai-service/.env.example` -> `ai-service/.env` (`INTERNAL_SERVICE_KEY` matching `AI_SERVICE_INTERNAL_KEY`, `AI_PROVIDER=openai|gemini|openai_compatible`, `AI_MODEL`, `AI_API_KEY`)

---

## Local Development Commands

### 1. FastAPI AI Microservice (`ai-service/`)
```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Express.js Backend (`backend/`)
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 3. Next.js Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

---

## API Endpoints (Express `/api/v1/ai/*` -> FastAPI Internal)

All endpoints require Express `Authorization: Bearer <access_token>` (or auth cookie) and per-user rate limiting:

| Express Route | Internal FastAPI Target | Purpose |
| :--- | :--- | :--- |
| `GET /api/v1/ai/status` | `GET /health` | Reachability & provider credential readiness |
| `GET /api/v1/ai/conversations` | MongoDB (`AiConversation`) | List persisted user chat threads |
| `DELETE /api/v1/ai/conversations/:id` | MongoDB (`AiConversation`) | Delete a user thread |
| `POST /api/v1/ai/chat` | `POST /api/v1/chat` | Structured Indian legal Q&A + statutory grounding |
| `POST /api/v1/ai/chat/stream` | `POST /api/v1/chat/stream` | SSE streaming response + history persistence |
| `POST /api/v1/ai/documents/analyze` | `POST /api/v1/documents/analyze` | Multipart upload analysis (PDF, DOCX, TXT) |
| `POST /api/v1/ai/documents/summarize` | `POST /api/v1/documents/summarize` | Structured text summarization |
| `POST /api/v1/ai/documents/generate` | `POST /api/v1/documents/generate` | Structured draft generation (requires lawyer review) |
| `POST /api/v1/ai/translate` | `POST /api/v1/translation/translate` | Legal translation (`en<->hi`, `en<->ta`) |
| `POST /api/v1/ai/legal-search` | `POST /api/v1/legal-search/search` | Ranked Indian statutory retrieval |

---

## Testing Instructions

- **FastAPI unit & contract tests**: `cd ai-service && .venv/bin/pytest -v`
- **Express integration & live FastAPI bridge tests**: `cd backend && npm test`
- **Frontend lint, typecheck, build & Playwright**:
  ```bash
  cd frontend
  npm run lint
  npm run typecheck
  npm run build
  npm run test:e2e
  ```

---

## Docker & Deployment

`docker-compose.yml` orchestrates `frontend` (`:3000`), `backend` (`:5001`), `ai-service` (internal-only `:8000` on `nyayasetu-internal`), and `mongodb` (`nyayasetu_mongo_data` volume) without Redis:

```bash
# Ensure backend/.env and ai-service/.env exist with matching AI_SERVICE_INTERNAL_KEY / INTERNAL_SERVICE_KEY
docker compose build
docker compose up -d
docker compose ps
```

In production:
- Terminate TLS (HTTPS) in front of Next.js and Express.js via Nginx/Traefik/Cloud load balancer.
- Keep `ai-service` strictly on private/internal networking with a strong 32+ char `AI_SERVICE_INTERNAL_KEY`.
- Set `NODE_ENV=production` on Express and `APP_ENV=production` on FastAPI (disables public Swagger `/docs`).

# MindWell

Minimal mental wellness companion. Text + voice chat, mood tracking, journal.

- **Frontend** — Next.js 15 + Tailwind + shadcn-style UI
- **Backend** — FastAPI proxy to a Lyzr Studio agent
- **Voice** — ElevenLabs ConvAI widget (`agent_2501kh8rjjt9ee8s993ype4pxyxr`)
- **Storage** — local JSON in dev, Cloud Storage bucket in prod (env-switched)

```
hack1/
├── frontend/      Next.js app
├── backend/       FastAPI app
├── knowledge/     Source PDFs/links (uploaded to Lyzr knowledge base)
└── README.md
```

## Features

| Page | What |
|---|---|
| `/` | Hero, three-card feature overview |
| `/chat` | Text chat → Lyzr agent |
| `/voice` | ElevenLabs voice agent (floating widget on every page) |
| `/mood` | Five-point check-in, optional note |
| `/journal` | Free-form entries |

## Local run

### Backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --only-binary=:all: -r requirements.txt
copy .env.example .env
# edit .env: paste LYZR_API_KEY and LYZR_AGENT_ID
```

Run:
```powershell
Get-Content .env | ForEach-Object { if ($_ -match '^\s*([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($Matches[1].Trim(), $Matches[2].Trim()) } }
uvicorn app.main:app --reload --port 8080
```

`--only-binary=:all:` is critical on Python 3.14 + Windows AppControl: forces wheel-only,
avoids triggering Rust/source builds.

### Frontend

```powershell
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Open http://localhost:3000 (or 3001 if 3000 is taken — backend `.env` already lists both).

## Endpoints

- `POST /api/chat` — `{ client_id, message }` → `{ reply, citations[], grounded }`
- `GET  /api/mood?client_id=...` — `MoodEntry[]`
- `POST /api/mood` — `{ client_id, mood, score, note? }`
- `GET  /api/journal?client_id=...` — `JournalEntry[]`
- `POST /api/journal` — `{ client_id, title, body }`
- `GET  /healthz`

## Voice agent (ElevenLabs)

The floating orb in the bottom-right is an ElevenLabs ConvAI widget loaded from CDN.

- Agent ID: `agent_2501kh8rjjt9ee8s993ype4pxyxr`
- Branch ID: `agtbrch_3401kh8rjkdwedq8xe6vdnksft37`
- Hosted page: https://elevenlabs.io/app/talk-to?agent_id=agent_2501kh8rjjt9ee8s993ype4pxyxr&branch_id=agtbrch_3401kh8rjkdwedq8xe6vdnksft37

Voice traffic flows directly browser ↔ ElevenLabs. The MindWell backend is not involved.
No voice transcripts are stored on this app's storage.

To swap agent: edit `frontend/components/voice-widget.tsx` (`AGENT_ID`, `BRANCH_ID`).

## Deploy to GCP

### What you need

| Item | Why |
|---|---|
| GCP project with billing enabled | Hosts Cloud Run, Cloud Storage, Secret Manager |
| `gcloud` CLI installed + authenticated | Deploys via `gcloud run deploy --source` |
| Two Cloud Run services | One for frontend (`mindwell-web`), one for backend (`mindwell-api`) |
| One Cloud Storage bucket | `mindwell-data` — mood/journal JSON blobs |
| Secret Manager secrets | `LYZR_API_KEY` (and any others — never inline secrets in `--set-env-vars`) |
| Service account for backend | Roles: `roles/secretmanager.secretAccessor`, `roles/storage.objectAdmin` on the data bucket |
| Cloud Build (auto) | Triggered by `gcloud run deploy --source .` |
| Artifact Registry (auto) | Built images land here |

### Enable APIs

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  secretmanager.googleapis.com storage.googleapis.com artifactregistry.googleapis.com
```

### Bucket + secret

```bash
gcloud storage buckets create gs://mindwell-data --location=us-central1 --uniform-bucket-level-access

printf '%s' 'sk-default-mxIiRu9sVnm4k4ABKqU7zWCPXH4Th3je' | \
  gcloud secrets create LYZR_API_KEY --data-file=-
```

### Deploy backend

```bash
cd backend
gcloud run deploy mindwell-api \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "LYZR_AGENT_ID=69ec96e0dda009410a646475,LYZR_BASE_URL=https://agent-prod.studio.lyzr.ai,STORAGE_BACKEND=gcs,GCS_DATA_BUCKET=mindwell-data,ALLOWED_ORIGIN=https://YOUR-FRONTEND-URL.run.app" \
  --set-secrets "LYZR_API_KEY=LYZR_API_KEY:latest"
```

Grant the runtime service account access to the bucket:
```bash
PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')
SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

gcloud storage buckets add-iam-policy-binding gs://mindwell-data \
  --member="serviceAccount:${SA}" --role="roles/storage.objectAdmin"
```

### Deploy frontend

```bash
cd ../frontend
gcloud run deploy mindwell-web \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "NEXT_PUBLIC_API_URL=https://YOUR-BACKEND-URL.run.app"
```

After both are up, copy each service URL into the other's env (frontend → backend
`ALLOWED_ORIGIN`, backend URL → frontend `NEXT_PUBLIC_API_URL`) and redeploy.

## Knowledge sources (strict grounding)

The Lyzr agent answers ONLY from sources you upload to its Lyzr Studio knowledge base.

1. Lyzr Studio → your agent (`69ec96e0dda009410a646475`).
2. Knowledge Base → upload PDFs / paste URLs.
3. System prompt → paste:
   ```
   You are MindWell, a calm mental wellness companion.
   Use ONLY the knowledge base. If the question is not covered, reply exactly:
   "I don't have that in my knowledge base. Please add a source PDF or link covering this topic."
   Never invent facts, statistics, or clinical guidance from outside the sources.
   List sources at the end of every answer.
   For crisis signals (self-harm, suicide, abuse), advise contacting local emergency services.
   ```

The backend flips `grounded=false` whenever the reply contains the refusal phrase, and the
chat UI shows a "no source match" badge.

## Repository

- Origin: https://github.com/rajumanoj333/hack-gcp.git
- Branch: `master`

## Disclaimer

Not a medical service. Always advise users to seek qualified care for diagnosis or treatment.

#!/bin/bash
# Usage: bash deploy.sh <PROJECT_ID>
# Deploys MindWell (frontend + backend) to Cloud Run, end to end.
set -e

PROJECT_ID="${1:-$PROJECT_ID}"
if [ -z "$PROJECT_ID" ]; then
  echo "ERROR: pass project id  →  bash deploy.sh YOUR_PROJECT_ID"
  exit 1
fi

REGION="${REGION:-us-central1}"
DATA_BUCKET="mindwell-data-${PROJECT_ID}"
LYZR_KEY_DEFAULT="sk-default-mxIiRu9sVnm4k4ABKqU7zWCPXH4Th3je"
LYZR_API_KEY_VALUE="${LYZR_API_KEY:-$LYZR_KEY_DEFAULT}"

echo ""
echo "==> project=$PROJECT_ID region=$REGION bucket=$DATA_BUCKET"
echo ""

gcloud config set project "$PROJECT_ID"
gcloud config set run/region "$REGION"

echo "==> enabling APIs"
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  storage.googleapis.com \
  artifactregistry.googleapis.com

echo "==> bucket"
gcloud storage buckets create "gs://$DATA_BUCKET" \
  --location="$REGION" \
  --uniform-bucket-level-access 2>/dev/null || echo "    bucket exists, skipping"

echo "==> secret"
if gcloud secrets describe LYZR_API_KEY >/dev/null 2>&1; then
  echo "    secret exists, adding new version"
  printf '%s' "$LYZR_API_KEY_VALUE" | gcloud secrets versions add LYZR_API_KEY --data-file=-
else
  printf '%s' "$LYZR_API_KEY_VALUE" | gcloud secrets create LYZR_API_KEY --data-file=-
fi

PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

echo "==> IAM: $SA"
gcloud storage buckets add-iam-policy-binding "gs://$DATA_BUCKET" \
  --member="serviceAccount:${SA}" \
  --role="roles/storage.objectAdmin" >/dev/null

gcloud secrets add-iam-policy-binding LYZR_API_KEY \
  --member="serviceAccount:${SA}" \
  --role="roles/secretmanager.secretAccessor" >/dev/null

echo ""
echo "==> deploy backend (4-6 min)"
gcloud run deploy mindwell-api \
  --source ./backend \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --cpu 1 \
  --timeout 120 \
  --set-env-vars "LYZR_AGENT_ID=69ec96e0dda009410a646475,LYZR_BASE_URL=https://agent-prod.studio.lyzr.ai,LYZR_USER_ID=anonymous@mindwell.local,STORAGE_BACKEND=gcs,GCS_DATA_BUCKET=${DATA_BUCKET},ALLOWED_ORIGIN=*" \
  --set-secrets "LYZR_API_KEY=LYZR_API_KEY:latest"

API_URL=$(gcloud run services describe mindwell-api --format='value(status.url)')
echo "    API: $API_URL"

echo ""
echo "==> deploy frontend (3-5 min)"
gcloud run deploy mindwell-web \
  --source ./frontend \
  --allow-unauthenticated \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --set-env-vars "NEXT_PUBLIC_API_URL=${API_URL}"

WEB_URL=$(gcloud run services describe mindwell-web --format='value(status.url)')

echo ""
echo "==> tightening CORS"
gcloud run services update mindwell-api \
  --update-env-vars "ALLOWED_ORIGIN=${WEB_URL}"

echo ""
echo "==> verifying"
sleep 5
echo "    /healthz →"
curl -s -o /dev/null -w "    HTTP %{http_code}\n" "${API_URL}/healthz"
echo "    web →"
curl -s -o /dev/null -w "    HTTP %{http_code}\n" "${WEB_URL}/"

echo ""
echo "=========================================="
echo " API: $API_URL"
echo " WEB: $WEB_URL"
echo "=========================================="

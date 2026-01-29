#!/bin/bash
set -e

REGION=$1
SERVICE_ACCOUNT=$2

if [ -z "$REGION" ] || [ -z "$SERVICE_ACCOUNT" ]; then
  echo "Usage: ./deploy_cloud_run.sh <REGION> <SERVICE_ACCOUNT>"
  exit 1
fi

# Check for backend/.env
if [ ! -f "backend/.env" ]; then
  echo "Error: backend/.env file not found. Please create it with the required variables as specified in the README."
  exit 1
fi

# Prepare environment variables for Backend
# We read the .env file, ignore comments and empty lines, and format as KEY=VAL,KEY2=VAL2
echo "Reading environment variables from backend/.env..."
ENV_VARS=$(sed '/^#/d; /^$/d' backend/.env | paste -sd ',' -)

# Deploy Backend
echo "Deploying Backend..."
gcloud run deploy big-ask-backend \
  --source backend \
  --no-allow-unauthenticated \
  --service-account $SERVICE_ACCOUNT \
  --region $REGION \
  --ingress all \
  --set-env-vars "$ENV_VARS"

BACKEND_URL=$(gcloud run services describe big-ask-backend --region $REGION --format 'value(status.url)')
echo "Backend deployed at $BACKEND_URL"

# Deploy Frontend
echo "Deploying Frontend..."
# We pass BACKEND_URL as an environment variable to the container for the runtime rewrite
gcloud run deploy big-ask-frontend \
  --source frontend \
  --no-allow-unauthenticated \
  --service-account $SERVICE_ACCOUNT \
  --region $REGION \
  --ingress all \
  --set-env-vars BACKEND_URL=$BACKEND_URL

FRONTEND_URL=$(gcloud run services describe big-ask-frontend --region $REGION --format 'value(status.url)')
echo "Frontend deployed at $FRONTEND_URL"

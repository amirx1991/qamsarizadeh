#!/usr/bin/env bash
set -euo pipefail

APP="${1:-}"
ENV_NAME="${2:-staging}"

if [[ "$APP" != "cv" && "$APP" != "assistance" && "$APP" != "all" ]]; then
  echo "Usage: $0 <cv|assistance|all> [staging|production]" >&2
  exit 1
fi

if [[ "$ENV_NAME" != "staging" && "$ENV_NAME" != "production" ]]; then
  echo "Environment must be 'staging' or 'production'" >&2
  exit 1
fi

deploy_one() {
  local target="$1"
  echo "Applying ${target} (${ENV_NAME}) overlay..."
  kubectl apply -k "infrastructure/kubernetes/overlays/${ENV_NAME}/${target}"
}

if [[ "$APP" == "all" ]]; then
  deploy_one cv
  deploy_one assistance
else
  deploy_one "$APP"
fi

echo "Done. Check rollouts with: kubectl get pods -A"

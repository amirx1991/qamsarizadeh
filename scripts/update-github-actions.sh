#!/usr/bin/env bash
set -euo pipefail

# Update GitHub Actions secrets and variables from a local env file.
#
# Usage:
#   cp .github-actions.env.example .github-actions.env
#   # edit .github-actions.env with your real values
#   ./scripts/update-github-actions.sh
#
# Options:
#   -f, --file PATH      Path to env file (default: .github-actions.env)
#   -e, --env NAME       Target GitHub Environment (e.g. PROJECT)
#   -r, --repo REPO      Target repo in OWNER/REPO format (default: current git repo)
#       --dry-run        Show which keys would be updated without sending them
#   -h, --help           Show this help message

ENV_FILE=".github-actions.env"
GH_ENV=""
GH_REPO=""
DRY_RUN="false"

usage() {
  sed -n '3,16p' "$0" | sed 's/^# \{0,1\}//'
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    -f|--file)
      ENV_FILE="${2:-}"
      shift 2
      ;;
    -e|--env)
      GH_ENV="${2:-}"
      shift 2
      ;;
    -r|--repo)
      GH_REPO="${2:-}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "ERROR: Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: Env file not found: $ENV_FILE" >&2
  echo "Run: cp .github-actions.env.example $ENV_FILE" >&2
  exit 1
fi

if [[ "$DRY_RUN" != "true" ]]; then
  if ! command -v gh >/dev/null 2>&1; then
    echo "ERROR: GitHub CLI (gh) is not installed. See https://cli.github.com/" >&2
    exit 1
  fi
  if ! gh auth status >/dev/null 2>&1; then
    echo "ERROR: Not authenticated with gh. Run: gh auth login" >&2
    exit 1
  fi
fi

GH_SCOPE_ARGS=()
if [[ -n "$GH_REPO" ]]; then
  GH_SCOPE_ARGS+=(--repo "$GH_REPO")
fi
if [[ -n "$GH_ENV" ]]; then
  GH_SCOPE_ARGS+=(--env "$GH_ENV")
fi

SCOPE_LABEL="repository"
if [[ -n "$GH_ENV" ]]; then
  SCOPE_LABEL="environment:${GH_ENV}"
fi

strip_quotes() {
  local val="$1"
  if [[ "$val" =~ ^\"(.*)\"$ ]]; then
    printf '%s' "${BASH_REMATCH[1]}"
  elif [[ "$val" =~ ^\'(.*)\'$ ]]; then
    printf '%s' "${BASH_REMATCH[1]}"
  else
    printf '%s' "$val"
  fi
}

set_secret() {
  local name="$1"
  local value="$2"
  if [[ -z "$value" ]]; then
    echo "SKIP secret   ${name} (empty)"
    return
  fi
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "DRY  secret   ${name} -> ${SCOPE_LABEL}"
    return
  fi
  printf '%s' "$value" | gh secret set "$name" "${GH_SCOPE_ARGS[@]}"
  echo "SET  secret   ${name} -> ${SCOPE_LABEL}"
}

set_secret_from_file() {
  local name="$1"
  local file_path="$2"
  if [[ -z "$file_path" ]]; then
    echo "SKIP secret   ${name} (empty file path)"
    return
  fi
  if [[ ! -f "$file_path" ]]; then
    echo "ERROR: File for secret ${name} not found: ${file_path}" >&2
    exit 1
  fi
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "DRY  secret   ${name} (from ${file_path}) -> ${SCOPE_LABEL}"
    return
  fi
  gh secret set "$name" "${GH_SCOPE_ARGS[@]}" < "$file_path"
  echo "SET  secret   ${name} (from ${file_path}) -> ${SCOPE_LABEL}"
}

set_variable() {
  local name="$1"
  local value="$2"
  if [[ -z "$value" ]]; then
    echo "SKIP variable ${name} (empty)"
    return
  fi
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "DRY  variable ${name}=${value} -> ${SCOPE_LABEL}"
    return
  fi
  gh variable set "$name" --body "$value" "${GH_SCOPE_ARGS[@]}"
  echo "SET  variable ${name} -> ${SCOPE_LABEL}"
}

echo "Updating GitHub Actions secrets and variables (${SCOPE_LABEL}) from ${ENV_FILE}..."

while IFS= read -r raw_line || [[ -n "$raw_line" ]]; do
  line="${raw_line%$'\r'}"
  # Skip blank lines and comments
  if [[ -z "${line// /}" || "$line" =~ ^[[:space:]]*# ]]; then
    continue
  fi
  if [[ "$line" != *"="* ]]; then
    echo "WARN: Ignoring invalid line (no '='): $line" >&2
    continue
  fi

  key="${line%%=*}"
  key="${key#"${key%%[![:space:]]*}"}"
  key="${key%"${key##*[![:space:]]}"}"
  val="${line#*=}"
  val="$(strip_quotes "$val")"

  case "$key" in
    # Secrets used by .github/workflows/deploy-server.yml
    SERVER_HOST|SERVER_USER|SERVER_PORT|SERVER_PASSWORD|SERVER_SSH_KEY)
      set_secret "$key" "$val"
      ;;
    # Multiline SSH key loaded from a local file path
    SERVER_SSH_KEY_FILE)
      set_secret_from_file "SERVER_SSH_KEY" "$val"
      ;;
    # Secret used by .github/workflows/{assistance,cv,production-release}.yml
    KUBE_CONFIG_DATA)
      set_secret "$key" "$val"
      ;;
    KUBE_CONFIG_DATA_FILE)
      set_secret_from_file "KUBE_CONFIG_DATA" "$val"
      ;;
    # Variables used by .github/workflows/
    SERVER_APP_DIR|ENABLE_K8S_DEPLOY)
      set_variable "$key" "$val"
      ;;
    *)
      echo "WARN: Ignoring unknown key: $key" >&2
      ;;
  esac
done < "$ENV_FILE"

echo "Done."

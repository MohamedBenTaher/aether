#!/usr/bin/env bash
# Regenerate docs/swagger.json (and docs/docs.go if using swag).
# Run from backend root. Requires: go install github.com/swaggo/swag/cmd/swag@latest
set -e
cd "$(dirname "$0")/.."
if command -v swag >/dev/null 2>&1; then
  if swag init -g cmd/api/main.go -d internal/delivery/gin -o docs --parseDependency --parseInternal 2>/dev/null; then
    echo "Swagger docs regenerated in docs/"
  else
    echo "swag init skipped (add annotations to regenerate); using existing docs/swagger.json"
  fi
else
  echo "swag not found; install with: go install github.com/swaggo/swag/cmd/swag@latest"
  echo "Using existing docs/swagger.json"
fi

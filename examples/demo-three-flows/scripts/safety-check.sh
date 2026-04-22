#!/usr/bin/env bash
set -euo pipefail

if [[ ! -f "hookbridge.config.yaml" ]]; then
  echo "Missing hookbridge.config.yaml"
  exit 1
fi

if [[ -f ".env" ]]; then
  echo "Refusing to run tests while a local .env file is present."
  exit 1
fi

echo "Safety check passed."

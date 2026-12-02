#!/bin/bash
# Construit ensemble/cloud-sdk.js à partir de entry.js (une seule fois, ou après une mise à jour de Firebase).
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund
npx esbuild entry.js --bundle --format=esm --minify --target=es2019 --legal-comments=none --outfile=../../ensemble/cloud-sdk.js
ls -la ../../ensemble/cloud-sdk.js

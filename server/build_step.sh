#!/bin/bash
set -euo pipefail                 # ADDED: stop at the first failing command

echo "Build Script"

# Remove dist files just in case
rm -rf dist/ ../client/dist/

# Install backend dependencies
npm ci

# Build the frontend
cd ../client                      # CHANGED: one command per line, so a failure stops the script
npm ci
npm run build
cd ../server                      # CHANGED: was ../backend

# Move dist from client to server
mv ../client/dist/ ./dist/        # CHANGED: ./dist since we're back in server/
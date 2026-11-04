#!/bin/zsh
# Double-click this file in Finder to start local staging, then open http://localhost:8000
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
(sleep 1 && open "http://localhost:${PORT:-8000}") &
node tools/staging-server.js

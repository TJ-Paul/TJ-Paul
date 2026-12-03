#!/bin/sh
# Make an archived design the live one: ./switch.sh 2026-11-neon
set -e
cd "$(dirname "$0")"
if [ -z "$1" ] || [ ! -f "archive/$1/index.html" ]; then
  echo "Usage: ./switch.sh <design>"; echo "Designs:"; ls archive | grep -v README; exit 1
fi
cp "archive/$1/index.html" "archive/$1/style.css" "archive/$1/script.js" .
echo "Live design is now: $1. Commit and push to publish it."

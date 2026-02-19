#!/bin/bash
# Pre-deploy check: Fail if internal content detected in build output
# Usage: ./scripts/check-internal-leaks.sh [build-dir]

set -e

BUILD_DIR="${1:-docs-site/build}"

# Patterns that should NEVER appear in public docs
PATTERNS=(
  "INTERNAL"
  "CONFIDENTIAL"
  "competitor"
  "kill-sheet"
  "evidence-arsenal"
  "strategic-design"
  "licensing-strategy"
  "docs-internal"
)

echo "🔍 Checking $BUILD_DIR for internal content..."

if [ ! -d "$BUILD_DIR" ]; then
  echo "❌ FAIL: Build directory not found: $BUILD_DIR"
  exit 1
fi

FOUND=0
for pattern in "${PATTERNS[@]}"; do
  if grep -ri "$pattern" "$BUILD_DIR" > /dev/null 2>&1; then
    echo "❌ LEAK DETECTED: Found '$pattern' in build output:"
    grep -ri "$pattern" "$BUILD_DIR" | head -5
    FOUND=1
  fi
done

if [ $FOUND -eq 1 ]; then
  echo ""
  echo "❌ FAIL: Internal content detected in public build!"
  echo "   Check your docusaurus.config.js exclude patterns."
  exit 1
fi

echo "✅ PASS: No internal content found in build"
exit 0

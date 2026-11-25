#!/bin/bash
# Initialize MinIO storage with test PCP files

set -e

MINIO_ENDPOINT="${MINIO_ENDPOINT:-http://localhost:9000}"
MINIO_USER="${MINIO_ROOT_USER:-minioadmin}"
MINIO_PASSWORD=$(printf %s "${MINIO_ROOT_PASSWORD:-minioadmin}")
BUCKET="${MINIO_BUCKET:-idiomark-cloud}"

echo "🗄️  Initializing PCP storage..."
echo "   Endpoint: $MINIO_ENDPOINT"
echo "   Bucket: $BUCKET"
echo ""

# Install mc (MinIO Client) if not present
if ! command -v mc &> /dev/null; then
  echo "📦 Installing MinIO Client..."
  wget -q https://dl.min.io/client/mc/release/linux-amd64/mc -O /tmp/mc
  chmod +x /tmp/mc
  mc alias set local "$MINIO_ENDPOINT" "$MINIO_USER" "$MINIO_PASSWORD"
else
  mc alias set local "$MINIO_ENDPOINT" "$MINIO_USER" "$MINIO_PASSWORD"
fi

# Create bucket
echo "📝 Creating bucket: $BUCKET"
mc mb local/"$BUCKET" --ignore-existing

# Create test PCP files
echo "📝 Creating test PCP files..."

# usr_abc123_v7.idiomark
cat > /tmp/usr_abc123_v7.idiomark << 'EOF'
{
  "entity": { "id": "usr_abc123", "version": "v7" },
  "claims": {
    "pep_p": {
      "voice": {
        "formality": 0.62,
        "humor": 0.81,
        "enthusiasm": 0.75,
        "directness": 0.55
      },
      "patterns": {
        "peak_hours": ["09:00-11:00", "20:00-23:00"],
        "writing_style": "conversational"
      },
      "domains": ["technology", "design", "gaming"]
    },
    "pep_d": {
      "languages": ["TypeScript", "Python", "Rust"],
      "frameworks": ["React", "Next.js", "Node.js"],
      "experience": "senior"
    },
    "pep_g": {
      "platforms": ["Steam", "PlayStation"],
      "genres": ["RPG", "Strategy"],
      "playtime_avg": 15
    }
  },
  "generated_at": "2026-02-21T00:00:00Z"
}
EOF

# jane_developer_v3.idiomark
cat > /tmp/jane_developer_v3.idiomark << 'EOF'
{
  "entity": { "id": "jane_developer", "version": "v3" },
  "claims": {
    "pep_p": {
      "voice": { "formality": 0.8, "humor": 0.3 },
      "patterns": { "writing_style": "formal" }
    },
    "pep_d": {
      "languages": ["Python", "Go"],
      "frameworks": ["Django", "Kubernetes"]
    }
  },
  "generated_at": "2026-02-20T00:00:00Z"
}
EOF

# test_user_v1.idiomark
cat > /tmp/test_user_v1.idiomark << 'EOF'
{
  "entity": { "id": "test_user", "version": "v1" },
  "claims": {
    "pep_p": {
      "voice": { "formality": 0.5, "humor": 0.5 },
      "patterns": { "writing_style": "casual" }
    }
  },
  "generated_at": "2026-02-19T00:00:00Z"
}
EOF

# Upload files
echo "📤 Uploading PCP files..."
mc cp /tmp/usr_abc123_v7.idiomark local/"$BUCKET"/
mc cp /tmp/jane_developer_v3.idiomark local/"$BUCKET"/
mc cp /tmp/test_user_v1.idiomark local/"$BUCKET"/

# Make bucket public (for testing)
mc anonymous set download local/"$BUCKET"

echo ""
echo "✅ Storage initialization complete!"
echo ""
echo "🔍 Test with:"
echo "   curl http://localhost:9000/$BUCKET/usr_abc123_v7.idiomark"
echo ""
echo "📊 View at:"
echo "   http://localhost:9001"
echo ""

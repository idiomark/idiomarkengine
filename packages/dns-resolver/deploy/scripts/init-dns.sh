#!/bin/bash
# Initialize DNS records for test environment

set -e

PDNS_API_URL="${PDNS_API_URL:-http://localhost:8081}"
PDNS_API_KEY="${PDNS_API_KEY:-changeme}"
DOMAIN="${DNS_DOMAIN:-idiomark.cloud}"

echo "🔧 Initializing Idiomark DNS records..."
echo "   API: $PDNS_API_URL"
echo "   Domain: $DOMAIN"
echo ""

# Create zone (if it doesn't exist)
echo "📝 Creating zone: $DOMAIN"
curl -s -X POST "$PDNS_API_URL/api/v1/servers/localhost/zones" \
  -H "X-API-Key: $PDNS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "'$DOMAIN.'",
    "kind": "Native",
    "nameservers": ["ns1.'$DOMAIN'.", "ns2.'$DOMAIN.'"]
  }' || echo "Zone may already exist"

# Function to add DNS record
add_record() {
  local name="$1"
  local type="$2"
  local content="$3"
  local ttl="${4:-300}"

  echo "   Adding: $name [$type] = $content"

  curl -s -X PATCH "$PDNS_API_URL/api/v1/servers/localhost/zones/$DOMAIN" \
    -H "X-API-Key: $PDNS_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "rrsets": [{
        "name": "'$name'.'$DOMAIN.'.",
        "type": "'$type'",
        "ttl": '$ttl',
        "records": [{
          "content": "'$content'",
          "disabled": false
        }],
        "comments": []
      }]
  }'
}

# Add NS records
echo ""
echo "📝 Adding NS records..."
add_record "@" "NS" "ns1.$DOMAIN."
add_record "@" "NS" "ns2.$DOMAIN."
add_record "ns1" "A" "127.0.0.1"
add_record "ns2" "A" "127.0.0.1"

# Add Idiomark TXT records
echo ""
echo "📝 Adding Idiomark TXT records..."

add_record "_idiomark._tcp.usr_abc123" "TXT" \
  '"v=idiomark1;id=did:idiomark:usr_abc123;s3=http://minio:9000/idiomark-cloud/usr_abc123_v7.idiomark;ipfs=bafybeihdwdcefgh;consent=http://orchestrator:3001/consent/usr_abc123;ver=v7;sig=a7f3c8b2"'

add_record "_idiomark._tcp.jane_developer" "TXT" \
  '"v=idiomark1;id=did:idiomark:jane_developer;s3=http://minio:9000/idiomark-cloud/jane_developer_v3.idiomark;consent=http://orchestrator:3001/consent/jane_developer;ver=v3;sig=xyz123"'

add_record "_idiomark._tcp.test_user" "TXT" \
  '"v=idiomark1;id=did:idiomark:test_user;s3=http://minio:9000/idiomark-cloud/test_user_v1.idiomark;consent=http://orchestrator:3001/consent/test_user;ver=v1;sig=testsig"'

echo ""
echo "✅ DNS initialization complete!"
echo ""
echo "🔍 Test with:"
echo "   dig @localhost _idiomark._tcp.usr_abc123.$DOMAIN TXT"
echo ""

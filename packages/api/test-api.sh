#!/bin/bash
# PCP Cloud API Test Script

BASE_URL="http://127.0.0.1:3001"

echo "=================================="
echo "  PCP Cloud API - Test Suite"
echo "=================================="
echo ""

# Test 1: Health Check
echo "Test 1: Health Check"
curl -s "$BASE_URL/health" | jq '.' 2>/dev/null || curl -s "$BASE_URL/health"
echo -e "\n"

# Test 2: OAuth Token Exchange
echo "Test 2: OAuth Token Exchange"
AUTH_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/oauth" \
  -H "Content-Type: application/json" \
  -d '{"provider":"github","code":"test123","redirect_uri":"http://localhost:3000/callback"}')

echo "$AUTH_RESPONSE" | jq '.' 2>/dev/null || echo "$AUTH_RESPONSE"
TOKEN=$(echo "$AUTH_RESPONSE" | jq -r '.access_token' 2>/dev/null)
echo -e "\n"

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "ERROR: Failed to get access token"
  exit 1
fi

# Test 3: List Profiles (empty)
echo "Test 3: List Profiles (empty)"
curl -s "$BASE_URL/api/v1/profiles" \
  -H "Authorization: Bearer $TOKEN" | jq '.' 2>/dev/null || curl -s "$BASE_URL/api/v1/profiles" -H "Authorization: Bearer $TOKEN"
echo -e "\n"

# Test 4: Create Profile
echo "Test 4: Create Profile"
PROFILE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/profiles" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Profile","pcp_version":"1.0.0","personality":{"traits":["friendly"]}}')

echo "$PROFILE_RESPONSE" | jq '.' 2>/dev/null || echo "$PROFILE_RESPONSE"
PROFILE_ID=$(echo "$PROFILE_RESPONSE" | jq -r '.id' 2>/dev/null)
echo -e "\n"

if [ -z "$PROFILE_ID" ] || [ "$PROFILE_ID" = "null" ]; then
  echo "ERROR: Failed to create profile"
  exit 1
fi

# Test 5: List Profiles (1 item)
echo "Test 5: List Profiles (with 1 profile)"
curl -s "$BASE_URL/api/v1/profiles" \
  -H "Authorization: Bearer $TOKEN" | jq '.' 2>/dev/null || curl -s "$BASE_URL/api/v1/profiles" -H "Authorization: Bearer $TOKEN"
echo -e "\n"

# Test 6: Get Profile by ID
echo "Test 6: Get Profile by ID"
curl -s "$BASE_URL/api/v1/profiles/$PROFILE_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.' 2>/dev/null || curl -s "$BASE_URL/api/v1/profiles/$PROFILE_ID" -H "Authorization: Bearer $TOKEN"
echo -e "\n"

# Test 7: Update Profile
echo "Test 7: Update Profile"
curl -s -X PUT "$BASE_URL/api/v1/profiles/$PROFILE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Test Profile","is_public":true}' | jq '.' 2>/dev/null || curl -s -X PUT "$BASE_URL/api/v1/profiles/$PROFILE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Test Profile","is_public":true}'
echo -e "\n"

# Test 8: Generate Share Token
echo "Test 8: Generate Share Token"
SHARE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/profiles/$PROFILE_ID/share" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"expires_in":3600}')

echo "$SHARE_RESPONSE" | jq '.' 2>/dev/null || echo "$SHARE_RESPONSE"
SHARE_TOKEN=$(echo "$SHARE_RESPONSE" | jq -r '.share_token' 2>/dev/null)
echo -e "\n"

# Test 9: Delete Profile
echo "Test 9: Delete Profile"
DELETE_STATUS=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/v1/profiles/$PROFILE_ID" \
  -H "Authorization: Bearer $TOKEN")
echo "HTTP Status: $(echo "$DELETE_STATUS" | tail -1)"
echo -e "\n"

# Test 10: Verify Deletion
echo "Test 10: Verify Profile Deleted"
curl -s "$BASE_URL/api/v1/profiles/$PROFILE_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.' 2>/dev/null || curl -s "$BASE_URL/api/v1/profiles/$PROFILE_ID" -H "Authorization: Bearer $TOKEN"
echo -e "\n"

echo "=================================="
echo "  All Tests Completed"
echo "=================================="

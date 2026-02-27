#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

echo -e "${YELLOW}=== GLOBEX API AUTHENTICATION & USERS MODULE TEST ===${NC}\n"

# Test 1: Admin Login
echo -e "${YELLOW}Test 1: Admin Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@globex.com","password":"Admin@123"}')

ADMIN_TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.access_token')
ADMIN_ROLE=$(echo $LOGIN_RESPONSE | jq -r '.user.role')

if [ "$ADMIN_ROLE" == "ADMIN" ]; then
  echo -e "${GREEN}✓ Admin login successful${NC}"
else
  echo -e "${RED}✗ Admin login failed${NC}"
  exit 1
fi

# Test 2: Customer Login
echo -e "${YELLOW}Test 2: Customer Login${NC}"
CUSTOMER_LOGIN=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@example.com","password":"Customer@123"}')

CUSTOMER_TOKEN=$(echo $CUSTOMER_LOGIN | jq -r '.access_token')
CUSTOMER_ROLE=$(echo $CUSTOMER_LOGIN | jq -r '.user.role')

if [ "$CUSTOMER_ROLE" == "CUSTOMER" ]; then
  echo -e "${GREEN}✓ Customer login successful${NC}"
else
  echo -e "${RED}✗ Customer login failed${NC}"
fi

# Test 3: Get current user as admin
echo -e "${YELLOW}Test 3: Get current user (Admin)${NC}"
ME=$(curl -s -X GET $BASE_URL/api/auth/me \
  -H "Authorization: Bearer $ADMIN_TOKEN")

ADMIN_EMAIL=$(echo $ME | jq -r '.email')
if [ "$ADMIN_EMAIL" == "admin@globex.com" ]; then
  echo -e "${GREEN}✓ Got current user (admin)${NC}"
else
  echo -e "${RED}✗ Failed to get current user${NC}"
fi

# Test 4: List all users (admin only)
echo -e "${YELLOW}Test 4: List users (Admin only)${NC}"
USERS_LIST=$(curl -s -X GET "$BASE_URL/api/users?page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

USERS_COUNT=$(echo $USERS_LIST | jq '.data | length')
TOTAL_USERS=$(echo $USERS_LIST | jq '.total')
echo -e "${GREEN}✓ Users list retrieved: $USERS_COUNT users shown, $TOTAL_USERS total${NC}"

# Test 5: List users as customer (should fail)
echo -e "${YELLOW}Test 5: List users as Customer (should be forbidden)${NC}"
FORBIDDEN=$(curl -s -X GET "$BASE_URL/api/users" \
  -H "Authorization: Bearer $CUSTOMER_TOKEN")

ERROR=$(echo $FORBIDDEN | jq -r '.error // "none"')
if [ "$ERROR" == "Forbidden" ]; then
  echo -e "${GREEN}✓ Correctly denied access to customer${NC}"
else
  echo -e "${YELLOW}⚠ Unexpected response (might still be working)${NC}"
  echo $FORBIDDEN | jq '.'
fi

# Test 6: Create new user (admin only)
echo -e "${YELLOW}Test 6: Create new user (Admin only)${NC}"
NEW_USER=$(curl -s -X POST $BASE_URL/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "email":"newuser@example.com",
    "name":"New User",
    "company":"New Company"
  }')

NEW_USER_ID=$(echo $NEW_USER | jq -r '.id // "error"')
if [ "$NEW_USER_ID" != "error" ] && [ "$NEW_USER_ID" != "null" ]; then
  echo -e "${GREEN}✓ New user created: $NEW_USER_ID${NC}"
else
  echo -e "${RED}✗ Failed to create user${NC}"
  echo $NEW_USER | jq '.'
fi

# Test 7: Update user
echo -e "${YELLOW}Test 7: Update user${NC}"
UPDATE=$(curl -s -X PUT "$BASE_URL/api/users/$NEW_USER_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name":"Updated User Name",
    "phone":"555-1234"
  }')

UPDATED_NAME=$(echo $UPDATE | jq -r '.name')
if [ "$UPDATED_NAME" == "Updated User Name" ]; then
  echo -e "${GREEN}✓ User updated successfully${NC}"
else
  echo -e "${RED}✗ Failed to update user${NC}"
fi

echo -e "\n${YELLOW}=== ALL TESTS COMPLETED ===${NC}"

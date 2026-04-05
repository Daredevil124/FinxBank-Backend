#!/bin/bash
PORT=5006 node server.js > server.log 2>&1 &
SERVER_PID=$!
sleep 5

RANDOM_SUFFIX=$RANDOM

echo "--- 1. Testing Registration (Admin) ---"
REGISTER_RES=$(curl -s -X POST http://localhost:5006/api/auth/register -H "Content-Type: application/json" -d "{\"name\":\"Test Admin $RANDOM_SUFFIX\", \"email\":\"admin_$RANDOM_SUFFIX@example.com\", \"password\":\"password123\", \"role\":\"Admin\"}")
echo $REGISTER_RES

echo -e "\n--- 2. Testing Login ---"
LOGIN_RES=$(curl -s -X POST http://localhost:5006/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin_$RANDOM_SUFFIX@example.com\", \"password\":\"password123\"}")
echo $LOGIN_RES
TOKEN=$(echo $LOGIN_RES | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "Failed to get token! Exiting."
  kill $SERVER_PID
  exit 1
fi

echo -e "\n--- 3. Testing Create Financial Record ---"
RECORD_RES=$(curl -s -X POST http://localhost:5006/api/financial-records -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"amount":5000, "type":"income", "category":"Salary", "date":"2023-10-01", "description":"October Salary"}')
echo $RECORD_RES

echo -e "\n--- 4. Testing Dashboard Summary ---"
DASHBOARD_RES=$(curl -s -X GET http://localhost:5006/api/dashboard -H "Authorization: Bearer $TOKEN")
echo $DASHBOARD_RES

kill $SERVER_PID
rm test-api2.sh server.log

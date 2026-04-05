#!/bin/bash
# Start the server in the background
PORT=5005 node server.js > server.log 2>&1 &
SERVER_PID=$!

# Wait for the server to start and connect to DB
echo "Waiting for server to start..."
sleep 5

# Check if server is running
if ! kill -0 $SERVER_PID 2>/dev/null; then
  echo "Server failed to start. Logs:"
  cat server.log
  exit 1
fi

echo "--- 1. Testing Registration (Admin) ---"
REGISTER_RES=$(curl -s -X POST http://localhost:5005/api/auth/register -H "Content-Type: application/json" -d '{"name":"Test Admin", "email":"admin_test@example.com", "password":"password123", "role":"Admin"}')
echo $REGISTER_RES

echo -e "\n--- 2. Testing Login ---"
LOGIN_RES=$(curl -s -X POST http://localhost:5005/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin_test@example.com", "password":"password123"}')
echo $LOGIN_RES
TOKEN=$(echo $LOGIN_RES | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "Failed to get token! Exiting."
  kill $SERVER_PID
  exit 1
fi

echo -e "\n--- 3. Testing Create Financial Record ---"
RECORD_RES=$(curl -s -X POST http://localhost:5005/api/financial-records -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"amount":5000, "type":"income", "category":"Salary", "date":"2023-10-01", "description":"October Salary"}')
echo $RECORD_RES

echo -e "\n--- 4. Testing Dashboard Summary ---"
DASHBOARD_RES=$(curl -s -X GET http://localhost:5005/api/dashboard/summary -H "Authorization: Bearer $TOKEN")
echo $DASHBOARD_RES

# Cleanup
kill $SERVER_PID
rm test-api.sh server.log

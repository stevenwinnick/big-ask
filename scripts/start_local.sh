#!/bin/bash
# Start backend
echo "Starting backend..."
cd backend
go run main.go &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "Backend running on port 8080"
echo "Frontend running on port 3000"
echo "Press Ctrl+C to stop"

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait

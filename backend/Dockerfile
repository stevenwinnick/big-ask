# Build stage
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod ./
COPY main.go ./
RUN go build -o server main.go

# Runtime stage
FROM node:22-slim
WORKDIR /app

# Install gemini-cli and extensions
RUN npm install -g @google/gemini-cli@latest
RUN gemini extensions install https://github.com/gemini-cli-extensions/bigquery-data-analytics
RUN gemini extensions install https://github.com/gemini-cli-extensions/bigquery-conversational-analytics

COPY --from=builder /app/server ./server

ENV PORT=8080
EXPOSE 8080

CMD ["./server"]

# Build stage
FROM golang:1.22-alpine AS builder
WORKDIR /build

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /server ./cmd/api

# Run stage: minimal image, no secrets in image
FROM alpine:3.19
RUN apk add --no-cache ca-certificates
WORKDIR /app

# SQLite DB and data dir (mounted volume in compose)
ENV DB_PATH=/data/aether.db
# PORT and JWT_SECRET must be set via env_file or environment

COPY --from=builder /server /app/server
EXPOSE 8080

ENTRYPOINT ["/app/server"]

# Aether Goals — Backend

Go + Gin API with SQLite. See [docs/SPECS.md](../docs/SPECS.md) for the API contract.

## Setup

1. Copy `.env.example` to `.env` and set `JWT_SECRET` (and optionally `DB_PATH`, `PORT`, `GROQ_API_KEY`).
2. Install [swag](https://github.com/swaggo/swag) (optional, for regenerating Swagger from annotations):
   ```bash
   go install github.com/swaggo/swag/cmd/swag@latest
   ```

## Commands

- **Regenerate Swagger:** `make swagger` or `./scripts/gen-swagger.sh`  
  Updates `docs/swagger.json` (and `docs/docs.go` if you use swag annotations). The mobile app uses this file to generate its API client.

- **Start server (regenerate Swagger then run):** `make run`  
  Runs `make swagger` then `go run ./cmd/api`.

- **Build:** `make build`  
  Produces `bin/api`.

## Swagger UI

When the server is running, open [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html). The spec is served at `/swagger/doc.json`.

## Database

The backend uses SQLite (file at `DB_PATH`, default `data/aether.db`). Run the backend locally with `make run`; no Docker or separate DB server needed.

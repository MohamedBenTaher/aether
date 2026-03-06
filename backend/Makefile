.PHONY: swagger run build

# Regenerate swagger.json (and docs.go if swag is installed)
swagger:
	@./scripts/gen-swagger.sh

# Start API: regenerate swagger then run server (CGO_ENABLED=0 avoids dyld LC_UUID issues on macOS)
run: swagger
	CGO_ENABLED=0 go run ./cmd/api

build:
	CGO_ENABLED=0 go build -o bin/api ./cmd/api

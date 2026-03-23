package docs

import "embed"

// SwaggerJSON is embedded at build time; used by the router to serve /swagger/doc.json.
//go:embed swagger.json
var SwaggerJSON []byte

// Ensure embed is used (required for //go:embed directive).
var _ = embed.FS{}

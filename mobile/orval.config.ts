import { defineConfig } from "orval";

export default defineConfig({
  aether: {
    input: "../backend/docs/swagger.json",
    output: {
      target: "src/api/api.ts",
      schemas: "src/api/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "src/api/axios-instance.ts",
          exportName: "customInstance",
        },
        query: {
          useQuery: true,
          signal: true,
        },
      },
    },
  },
});

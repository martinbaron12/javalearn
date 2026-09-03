// orval.config.ts
import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "http://localhost:8080/v3/api-docs",
    output: {
      target: "./src/api/generated/api.ts",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/api/generated/axios-instance.ts",
          name: "AXIOS_INSTANCE",
        },
      },
    },
  },
});

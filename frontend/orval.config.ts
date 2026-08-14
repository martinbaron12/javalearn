import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: {
      target: 'http://localhost:8080/v3/api-docs',
    },
    output: {
      target: './src/api/generated.ts',
      client: 'react-query',
      baseUrl: '', 
      override: {
        useDates: true,
      },
    },
  },
});
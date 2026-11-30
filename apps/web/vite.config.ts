import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { createContentSecurityPolicy } from './src/lib/content-security-policy.ts';

export default defineConfig(({ command, mode, isPreview }) => {
  const policy =
    command === 'build' || isPreview
      ? createContentSecurityPolicy({
          ...loadEnv(mode, '../..', 'VITE_'),
          ...process.env,
        })
      : undefined;
  return {
    envDir: '../..',
    plugins: [
      tailwindcss(),
      react(),
      {
        name: 'production-security-headers',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'security-headers.conf',
            source: `add_header Content-Security-Policy "${policy}" always;\nadd_header X-Content-Type-Options nosniff always;\n`,
          });
        },
      },
    ],
    preview: { headers: policy ? { 'Content-Security-Policy': policy } : {} },
    test: {
      coverage: {
        provider: 'v8',
        thresholds: {
          branches: 45,
          functions: 40,
          lines: 55,
          statements: 55,
        },
      },
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      testTimeout: 10_000,
      env: {
        VITE_API_URL: 'http://localhost:4000',
        VITE_GRAPHQL_URL: 'http://localhost:4000/graphql',
        VITE_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
        VITE_WS_URL: 'ws://localhost:4000/graphql',
      },
    },
  };
});

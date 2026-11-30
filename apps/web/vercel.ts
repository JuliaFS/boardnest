import { createContentSecurityPolicy } from './src/lib/content-security-policy.ts';

// Vercel evaluates this at build time using the deployment's VITE_* variables.
export const config = {
  framework: 'vite',
  installCommand: 'pnpm install --frozen-lockfile',
  buildCommand: 'pnpm build',
  outputDirectory: 'dist',
  headers: [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: createContentSecurityPolicy(process.env),
        },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    },
  ],
  rewrites: [{ source: '/(.*)', destination: '/index.html' }],
};

import { loadEnvFile } from 'node:process';
import { spawnSync } from 'node:child_process';

// The prebuilt deploy evaluates vercel.ts again, outside Vercel's build-time
// environment loading. Use the same production variables pulled for the build.
loadEnvFile('apps/web/.vercel/.env.production.local');

const result = spawnSync(
  'pnpm',
  [
    'dlx',
    '--allow-build',
    'esbuild',
    'vercel@58.4.4',
    'deploy',
    '--prebuilt',
    '--prod',
    '--token',
    process.env.VERCEL_TOKEN,
    '--cwd',
    'apps/web',
  ],
  { stdio: 'inherit', env: process.env },
);

if (result.error) throw result.error;
process.exit(result.status ?? 1);

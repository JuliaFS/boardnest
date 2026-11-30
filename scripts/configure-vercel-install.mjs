import { readFile, writeFile } from 'node:fs/promises';

const projectPath = process.argv[2] ?? 'apps/web/.vercel/project.json';
const project = JSON.parse(await readFile(projectPath, 'utf8'));

// Vercel installs dependencies before compiling vercel.ts, so the command in
// that file is not yet available. Override the pulled local settings as well.
project.settings ??= {};
project.settings.installCommand = 'pnpm install --frozen-lockfile';

await writeFile(projectPath, `${JSON.stringify(project, null, 2)}\n`);

// Windows: a lower-case drive letter in cwd makes vitest load two copies of its runner. Re-launch from D:\…
import { spawnSync } from 'node:child_process';
import path from 'node:path';
const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase());
const cli = path.join(cwd, 'node_modules', 'vitest', 'vitest.mjs');
const r = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
process.exit(r.status ?? 1);

/** Vérifie la syntaxe de tous les fichiers .js du projet (`npm run check`) */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const roots = ['src', 'scripts', 'tests'];
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  }
};
roots.forEach((r) => {
  try {
    walk(r);
  } catch {
    /* dossier absent */
  }
});

let failed = 0;
for (const f of files) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (err) {
    failed++;
    console.error(`✗ ${f}\n${err.stderr}`);
  }
}
console.log(`${files.length - failed}/${files.length} fichiers valides.`);
process.exit(failed ? 1 : 0);

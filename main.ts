import { cpSync, mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

// Rainpost Garden — hand-in program. Copies the game and its screenshots
// into the output directory and writes the dossier the kit's library builds
// from them, so the gate can compare the two byte for byte.
const source = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const screenshots = readdirSync(join(source, 'screenshots')).filter(name => !name.startsWith('.'));
if (screenshots.length < 3 || screenshots.length > 4) {
  throw new Error('Supply three or four desktop screenshots.');
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  const destination = join(output, directory);
  if (resolve(join(source, directory)) === resolve(destination)) {
    throw new Error('Choose an output directory outside the source directories.');
  }
  cpSync(join(source, directory), destination, { recursive: true });
}
const dossier = buildDossier(output, caps);
const pending = join(output, '.dossier.tmp');
writeFileSync(pending, dossier);
renameSync(pending, join(output, 'dossier.json'));

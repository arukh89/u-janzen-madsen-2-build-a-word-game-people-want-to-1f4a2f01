// Ghost Letters entry point (Node 22, standard library only).
//
// The game itself is the static site in game/ next to this file: a browser
// opens game/index.html and plays offline, no network involved. This program
// hands the entry in: it stages game/ and screenshots/ into the output
// directory and asks the vendored make.fun library to summarize them into
// dossier.json, the document the judge reads.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output directory is /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the bounty's gate: at most 4 screenshots of 256 KiB each, at most
// 993 entries under game/ totalling 48 MiB, paths up to 1000 bytes, and a
// dossier text of at most 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function stage(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
stage(join(root, 'game'), join(outputDir, 'game'));
stage(join(root, 'screenshots'), join(outputDir, 'screenshots'));

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gateCaps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused: ${err.message}`);
  process.exitCode = 1;
}

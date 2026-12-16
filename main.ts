// Twinlight Atelier — hand-in program (Node 22, standard library only).
// Copies the static game and its screenshots beside this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere), then writes
// dossier.json with the kit's vendored buildDossier so the judge's summary is
// byte-for-byte the one the sealed scorer rebuilds. Deterministic: the same
// repository always produces the same output bytes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, screenshot count/size, and the game
// tree limits that share /output's overall entry and byte budget.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(sourceName: string): void {
  const source = join(repoRoot, sourceName);
  if (!existsSync(source)) throw new Error(`missing ${sourceName}/ beside main.ts`);
  cpSync(source, join(outputDir, sourceName), { recursive: true });
}

// Fail loudly before copying if the hand-in is incomplete, so a broken entry
// never reaches the grader as a silently empty output directory.
function assertEntryComplete(): void {
  for (const required of ['game/index.html', 'screenshots', 'LICENSE']) {
    if (!existsSync(join(repoRoot, required))) {
      throw new Error(`twinlight: required entry path missing: ${required}`);
    }
  }
}

assertEntryComplete();
mkdirSync(outputDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');

try {
  const dossier = buildDossier(outputDir, dossierCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`twinlight: dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`twinlight: dossier refused: ${err.message}`);
  process.exitCode = 1;
}

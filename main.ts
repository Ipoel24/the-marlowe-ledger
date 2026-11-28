// The Marlowe Ledger, handed in: this program copies the site (app/) and
// its screenshots into the grader's output directory, then writes the
// dossier the judge reads, using the kit's vendored library untouched.
// Node 22, standard library only, no network, no installs. Running it
// twice writes the same bytes twice, which the grader checks.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory holding this file.
const root = fileURLToPath(new URL('.', import.meta.url));
// The grader sets /output; outside it, MAKEFUN_OUTPUT_DIR stands in.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(root, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(root, 'screenshots'))) {
    cpSync(join(root, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  // The scorer's own caps, from the kit's gate: four screenshots at most,
  // each at most 256 KiB; app/ at most 993 entries and 16 MiB; the dossier
  // text at most 160 KiB. buildDossier refuses anything past them.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();

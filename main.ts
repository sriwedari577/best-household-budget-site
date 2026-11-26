// Dompet Rumah — household budget site, hand-in program (Node 22, stdlib only).
// Written for best-household-budget-site-20261126-1457. The site itself is
// plain static files in app/ (hash-routed, no build step, no network); the
// screenshots in screenshots/ are real renders of that code. This program
// copies app/ and screenshots/ beside it into the output directory and
// writes dossier.json with the kit's vendored buildDossier library, which
// must stay byte-identical to the kit copy in vendor/makefun-frontend.ts.
//
// Completeness log (builder, revised after a file-by-file check): app has
// 14 source files, screenshots has 4 images, and every route in main.js has
// a view and a mount function. The only figures shipped are the BPS Susenas
// Maret 2024 Table 2.1/2.2 values held in app/data.js. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps matching the gate: dossier text at most 160 KiB, at most 4
// screenshots of at most 256 KiB each, app/ at most 993 entries / 16 MiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

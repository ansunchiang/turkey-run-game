// Entrypoint for Gobbler's Great Escape: validates game/ and screenshots/, packages output, and writes dossier.json.

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MIN_SCREENSHOTS = 3;
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 262144;

const ENTRY_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

interface PreflightSummary {
  gameFiles: number;
  gameBytes: number;
  indexBytes: number;
  screenshotCount: number;
  screenshotBytes: number;
}

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function isPngOrJpeg(filePath: string): boolean {
  const header = Buffer.alloc(8);
  const fd = openSync(filePath, 'r');
  try {
    readSync(fd, header, 0, 8, 0);
  } finally {
    closeSync(fd);
  }
  const isPng = header.equals(PNG_MAGIC);
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  return isPng || isJpeg;
}

function scanGameTree(gameDir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const queue = [gameDir];
  while (queue.length > 0) {
    const current = queue.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name);
      const stat = lstatSync(fullPath);
      if (stat.isDirectory()) {
        queue.push(fullPath);
      } else if (stat.isFile()) {
        files += 1;
        bytes += stat.size;
      }
    }
  }
  return { files, bytes };
}

function runPreflight(gameDir: string, shotsDir: string): PreflightSummary {
  const problems: string[] = [];

  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    problems.push('game/ directory is missing.');
  }

  const indexPath = join(gameDir, 'index.html');
  let indexBytes = 0;
  if (!existsSync(indexPath) || !lstatSync(indexPath).isFile()) {
    problems.push('game/index.html is missing.');
  } else {
    indexBytes = lstatSync(indexPath).size;
    if (indexBytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`game/index.html is ${indexBytes} bytes (max ${INDEX_HTML_MAX_BYTES}).`);
    }
  }

  const tree = existsSync(gameDir) ? scanGameTree(gameDir) : { files: 0, bytes: 0 };

  let screenshotCount = 0;
  let screenshotBytes = 0;
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    problems.push('screenshots/ directory is missing.');
  } else {
    const names = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
    screenshotCount = names.length;
    if (screenshotCount < MIN_SCREENSHOTS || screenshotCount > MAX_SCREENSHOTS) {
      problems.push(
        `screenshots/ must contain ${MIN_SCREENSHOTS} or ${MAX_SCREENSHOTS} images (found ${screenshotCount}).`
      );
    }
    for (const name of names) {
      const shotPath = join(shotsDir, name);
      const stat = lstatSync(shotPath);
      if (!stat.isFile()) {
        problems.push(`screenshots/${name} is not a regular file.`);
        continue;
      }
      screenshotBytes += stat.size;
      if (stat.size > MAX_SCREENSHOT_BYTES) {
        problems.push(`screenshots/${name} is ${stat.size} bytes (max ${MAX_SCREENSHOT_BYTES}).`);
      }
      if (!isPngOrJpeg(shotPath)) {
        problems.push(`screenshots/${name} is not a valid PNG or JPEG image.`);
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(`Pre-flight failed:\n  - ${problems.join('\n  - ')}`);
  }

  return {
    gameFiles: tree.files,
    gameBytes: tree.bytes,
    indexBytes,
    screenshotCount,
    screenshotBytes,
  };
}

function resetOutputDir(outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  for (const child of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outDir, child), { recursive: true, force: true });
  }
}

function packageEntry(): void {
  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');

  const summary = runPreflight(gameSrc, shotsSrc);
  resetOutputDir(OUT_DIR);

  cpSync(gameSrc, join(OUT_DIR, 'game'), { recursive: true });
  cpSync(shotsSrc, join(OUT_DIR, 'screenshots'), { recursive: true });

  const dossierBytes = buildDossier(OUT_DIR, ENTRY_CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossierBytes);

  console.log(
    `Packaged Gobbler's Great Escape -> ${OUT_DIR} (${summary.gameFiles} game files, ${summary.gameBytes} bytes, ${summary.screenshotCount} screenshots, dossier ${dossierBytes.length} bytes)`
  );
}

try {
  packageEntry();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts dossier error (${err.limit ?? 'validation'}): ${err.message}`);
  } else if (err instanceof Error) {
    console.error(`main.ts error: ${err.message}`);
  } else {
    console.error('main.ts error:', err);
  }
  process.exitCode = 1;
}

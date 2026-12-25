// make-teaser.mjs — render the DRIFT concept teaser: teaser.html frame by frame (Playwright),
// a procedural score (score.py), muxed with ffmpeg into teaser.mp4 plus poster.jpg.
// Run:  node docs/next-game/visual/make-teaser.mjs            (full render, ~42 s at 24 fps)
//       node docs/next-game/visual/make-teaser.mjs --stills 2,8,10.2,15,25,30,34,39.5 <dir>
// Needs Chromium + Playwright, python3 with numpy, and ffmpeg with libx264. Outputs are not committed.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const FPS = 24, W = 1280, H = 720;
const args = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL(join(here, 'teaser.html')).href);
await page.evaluate(() => window.TEASER_READY);
const dur = await page.evaluate(() => window.TEASER_DURATION);
const frame = async (t, opts = {}) => { await page.evaluate(t => window.renderAt(t), t); return page.screenshot({ type: 'png', ...opts }); };

if (args[0] === '--stills') {
  const out = args[2] || here; mkdirSync(out, { recursive: true });
  for (const t of args[1].split(',').map(Number)) await frame(t, { path: join(out, `still-${t}.png`) });
  console.log('stills written to', out);
} else {
  const wav = join(here, 'score.wav'), mp4 = join(here, 'teaser.mp4');
  execFileSync('python3', [join(here, 'score.py'), wav, String(dur)], { stdio: 'inherit' });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(dur * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const buf = await frame(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 120 === 0) console.log(`frame ${i}/${n} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg exit ' + c)) : res())));
  await frame(39.5, { path: join(here, 'poster.jpg'), type: 'jpeg', quality: 88 });
  console.log('wrote', mp4, 'and poster.jpg');
}
if (errors.length) { console.error('page errors:', errors); process.exitCode = 1; }
await browser.close();

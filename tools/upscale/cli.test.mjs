import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import * as fs from 'node:fs/promises';
import sharp from 'sharp';
import { verifyVideo } from './media.mjs';

function plan(...args) {
  const run = spawnSync(process.execPath, [path.join(import.meta.dirname, 'cli.mjs'), '--json', '--dry-run', ...args],
    { cwd: os.tmpdir(), encoding: 'utf8' });
  const report = JSON.parse(run.stdout);
  assert.equal(run.status, report.ok ? 0 : 1);
  return report;
}

test('predictable asset IDs, mixed batch failures and unchanged sources', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sine upscale '));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const art = path.join(dir, 'Le’nore.png');
  const wide = path.join(dir, 'New Heroine & Friend.JPG');
  await sharp({ create: { width: 30, height: 40, channels: 4, background: '#fff8' } }).png().toFile(art);
  await sharp(art).rotate(90).jpeg().toFile(wide);
  const before = await fs.readFile(art);
  const batch = plan(art, dir, wide);
  assert.equal(batch.ok, false);
  assert.equal(batch.results[0].id, 'lenore-engelmeyer-portrait');
  assert.equal(batch.results[0].noise, '-1');
  assert.equal(batch.results[0].alpha, true);
  assert.equal(batch.results[1].ok, false);
  assert.equal(batch.results[2].id, 'new-heroine-friend-hero');
  const custom = plan('--name', 'Áda-Hero', '--role', 'illustration', '--photo', wide).results[0];
  assert.equal(custom.id, 'ada-illustration');
  assert.equal(custom.model, 'models-upconv_7_photo');
  assert.equal(plan('--name', 'A', art, wide).ok, false);
  assert.equal(plan('--role', 'motion', art).ok, false);
  assert.equal(plan('--noise', '4', art).ok, false);
  const chatDir = path.join(dir, '.user_uploaded');
  await fs.mkdir(chatDir);
  const preview = path.join(chatDir, 'media_preview.jpg');
  await fs.copyFile(art, preview);
  const rejected = plan(preview);
  assert.equal(rejected.ok, false);
  assert.match(rejected.results[0].error, /\.user_uploaded\//);
  assert.deepEqual(await fs.readFile(art), before);
});

test('reject lost frames, missing audio or subtitles, altered duration and wrong dimensions', () => {
  const source = { frames: 12, fps: 12, duration: 1, width: 160, height: 96, audio: 1, subtitles: 1 };
  const result = { ...source, width: 320, height: 192 };
  verifyVideo(source, result, 2);
  for (const change of [{ frames: 10 }, { audio: 0 }, { subtitles: 0 }, { duration: 2 }, { width: 160 }])
    assert.throws(() => verifyVideo(source, { ...result, ...change }, 2));
});

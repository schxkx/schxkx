import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeAssetIfChanged } from './write-asset.mjs';
test('creates and replaces generated SVGs without leaving temporary files', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-assets-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const target = path.join(dir, 'stats.svg');
  assert.equal(writeAssetIfChanged(target, '<svg/>'), true);
  assert.equal(writeAssetIfChanged(target, '<svg/>'), false);
  assert.equal(writeAssetIfChanged(target, '<svg><title>Stats</title></svg>'), true);
  assert.equal(fs.readFileSync(target, 'utf8'), '<svg><title>Stats</title></svg>');
  assert.deepEqual(fs.readdirSync(dir), ['stats.svg']);
});
test('does not silently replace a directory', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-assets-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  assert.throws(() => writeAssetIfChanged(dir, '<svg/>'));
  assert.ok(fs.statSync(dir).isDirectory());
});

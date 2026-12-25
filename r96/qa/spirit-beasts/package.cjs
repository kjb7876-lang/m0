// Check the shipped sheets against their public catalog and the runtime's build inputs.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const runtime = path.join(root, 'runtime-text');
const read = name => fs.readFileSync(path.join(root, name));
const json = name => JSON.parse(read(name));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const inputs = json('runtime-inputs.json');
const manifest = json('runtime-manifest.json');
assert.equal(digest(read('runtime-manifest.json')), inputs.runtimeManifestSHA256);
const published = new Map(manifest.files.map(row => [row.path, row]));
function checkFile(name) {
  const bytes = fs.readFileSync(path.join(runtime, name));
  assert(inputs.textPaths.includes(name), name);
  assert.equal(bytes.length, published.get(name)?.bytes, name);
  assert.equal(digest(bytes), published.get(name)?.sha256, name);
  return bytes;
}
for (const name of ['spirit-beast-passive.js', 'spirit-beast-render.js', 'gunner-arms-r561.js', 'slayer-blood-r425.js']) {
  assert.equal(digest(checkFile(name)), digest(read('client-source/' + name)), name);
}
const folder = 'assets/spirit-beasts/';
const catalog = JSON.parse(checkFile(folder + 'index.json'));
assert.deepEqual(catalog.frameSize, [256, 256]);
assert.deepEqual(catalog.size, [1024, 512]);
assert.deepEqual(catalog.rows, ['travel', 'impact']);
assert.equal(catalog.sheets.length, 10);
for (const key of ['hero', 'id', 'file', 'sha256']) {
  assert.equal(new Set(catalog.sheets.map(row => row[key])).size, 10, key);
}
for (const row of catalog.sheets) {
  assert.equal(row.file, row.id + '.webp');
  const bytes = checkFile(folder + row.file);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', row.file);
  assert.equal(digest(bytes), row.sha256, row.file);
  assert.equal(bytes.length, row.bytes, row.file);
  assert(bytes.length < 3000000, row.file);
}
// R1811b: rimmed copies of the three dark beasts. Same geometry; the contact cells come from the original sheet.
for (const id of ['goshawk', 'drone', 'chameleon']) {
  const bytes = checkFile('assets/r1811/' + id + '-rim.webp');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id);
  assert(bytes.length < 200000, id);
  assert(read('client-source/spirit-beast-render.js').includes("art: 'assets/r1811/" + id + "-rim.webp'"), id);
}
console.log('PASS 3 rimmed copies and 10 distinct published WebP sheets, 4 source mirrors and runtime manifest');

'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../../client-source/combat-read-r409.js'), 'utf8');

let clock = 0, readCost = 50, reads = 0;
function pixels(w, h) { return {data: new Uint8ClampedArray(w * h * 4)}; }
const context2d = {
  drawImage() {}, putImageData() {}, createImageData: pixels,
  getImageData(x, y, w, h) {
    reads++;
    clock += readCost;
    const result = pixels(w, h);
    result.data.fill(255);
    return result;
  }
};
const sandbox = {
  document: {createElement: () => ({getContext: () => context2d})},
  localStorage: {getItem: () => null}, setInterval() {}, performance: {now: () => clock}
};
sandbox.window = sandbox;
vm.runInNewContext(source, sandbox);
const api = sandbox.__STORYWORLD_COMBAT_READ_R409__;
function command(src) {
  return {kind: 'image', owner: {kind: 'enemy'}, image: {src}, sourceRect: [0, 0, 32, 32],
    points: [[0, 0], [32, 0], [32, 32], [0, 32]]};
}
function external(src) { return api.bake({src}, 0, 0, 32, 32, 3, 'enemy'); }

const first = command('first'), later = command('later'), cached = command('first');
api.process([first, later, cached]);
assert.equal(reads, 1, 'one slow 50ms bake must not reset the budget within the same render');
assert.equal(first.r409Outlined, 'enemy');
assert.equal(later.r409Outlined, undefined);
assert.equal(cached.image, first.image, 'a cached outline still applies after the budget runs out');

let nested = true;
const deferred = command('nested');
const hook = {get owner() {
  if (nested) { nested = false; api.process([deferred]); }
  return null;
}};
api.process([later, hook]);
assert.equal(later.r409Outlined, 'enemy', 'a new render gets a fresh budget');
assert.equal(deferred.r409Outlined, undefined, 're-entering command processing shares the outer budget');

const throwing = {get owner() { throw Error('test: interrupted frame'); }};
assert.throws(() => api.process([command('before-error'), throwing]), /interrupted frame/);
readCost = 8;
assert.ok(external('outside'), 'standalone calls resume after a frame throws and 40ms have elapsed');
assert.equal(external('outside-later'), null, 'standalone calls share their 40ms window');
clock += 41;
assert.ok(external('outside-later'));
assert.equal(reads, 5);
assert.equal(api.inspect().stats.errors, 0);
console.log('PASS same-frame slow bake, cache hits, next render, nested commands, exceptions and standalone budget');

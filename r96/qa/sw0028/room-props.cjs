'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../../client-source/props-r272.js'), 'utf8');

const tasks = [], intervals = [], world = new Map();
let audits = 0;
function scene(id, layer = 'STORY') {
  return {id, layer, exploration: {}, props: [{id: 'altar', path: 'blood_altar.webp'}]};
}
const game = {
  zone: 'last305', layer: 'STORY', regionById: {}, loading: false,
  getRoom(id = game.zone, layer = game.layer) { return world.get(layer + ':' + id); },
  setTimeout(fn) { tasks.push(fn); },
  setInterval(fn, ms) { assert.equal(ms, 300); intervals.push(fn); },
  localStorage: {getItem() { return null; }},
  __STORYWORLD_PROPS_PLACE_R406__: {indoorOf() { audits++; return false; }}
};
function enter(id, restored = false) {
  game.zone = id;
  const key = game.layer + ':' + id;
  if (restored || !world.has(key)) world.set(key, scene(id, game.layer));
  return game.room = game.getRoom();
}
game.window = game;
vm.runInNewContext(source, game);
const initial = enter('last305');
const protectedGoal = {id: 'objective', path: 'blood_altar.webp'};
initial.objective = protectedGoal;
initial.props.push(protectedGoal);
const otherLayer = scene('last305', 'DREAM');
world.set('DREAM:last305', otherLayer);
for (let i = 1; i < 1000; i++) {
  assert.equal(game.getRoom(), initial);
  assert.equal(game.getRoom('last305', 'DREAM'), otherLayer);
}
assert.equal(tasks.length, 1, 'ordinary current-room reads coalesce, lookups do not activate the opposite layer');
tasks.shift()();
assert.equal(audits, 1);
assert.equal(initial.props.length, 1);
assert.equal(initial.props[0], protectedGoal);
for (let i = 0; i < 1000; i++) game.getRoom();
assert.equal(tasks.length, 0, 'already visited current room has no per-frame backlog');
initial.props.push({id: 'late', r81NativeSkin: {path: 'assets/silver_seal_pillar.webp'}});
intervals[0]();
assert.equal(initial.props[1].r81NativeSkin.path, 'assets/props/v290/collapsed_pillar.webp');
enter('hub');
initial.props.push({id: 'late-altar', path: 'blood_altar.webp'});
enter('last305');
assert.equal(tasks.length, 1);
tasks.shift()();
assert.equal(initial.props.length, 2, 'entry audit includes the re-entered room and late changes');
const fresh = enter('last305', true);
assert.notEqual(fresh, initial);
assert.equal(tasks.length, 1);
tasks.shift()();
assert.equal(fresh.props.length, 0, 'same-zone deserialized room is audited');
console.log('PASS room lookup burst, late skin, objective, rapid re-entry and restored room');

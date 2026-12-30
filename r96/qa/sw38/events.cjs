// node --unhandled-rejections=strict r96/qa/sw38/events.cjs
// Exercise the actual passive and native swept-contact routines. Stub the audio
// boundary so a decoded clip, a muted device and a failing device see the same fight.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '../..', name), 'utf8');
const html = read('runtime-text/index.html');
const start = html.indexOf('function segmentContact152(');
const end = html.indexOf('tickShots=function(dt)', start);
assert(start >= 0 && end > start);
const passive = new vm.Script(html.slice(start, end) + '\n' + read('client-source/spirit-beast-passive.js'));
const heroes = ['hunter', 'hwando', 'gunner', 'neon', 'michaela', 'lauren', 'seoha', 'slayer', 'persona', 'ego'];

function fight(hero, fault = '') {
  const player = {hero: ({persona:'lauren', ego:'hwando'})[hero] || hero, level:77, x:0, y:0, hp:60};
  const room = {enemies:[], exploration:{expanded:true, bounds:[-50,-50,50,50]}};
  const events = [], damage = [], loads = [];
  const g = {
    room, player, started:true, time:0, modal:false, loading:false, document:{hidden:false},
    settings:{sound:true, volume:.8}, audioUnlocked:true, audioContext:{state:'running'}, soundProfiles:{},
    Math:Object.assign(Object.create(Math), {random:()=>.01}),
    maxHP:()=>100, attackPower:()=>10, clearLine:()=>true, blocked:()=>false,
    __STORYWORLD_PERSONA_HERO_R1113__:{formActive:()=>hero === 'persona'},
    __STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>hero === 'ego'},
    hitEnemy(e, amount, src) {
      if (e.reject) return false;
      if (e.absorb) return true; // A connection without actual HP loss.
      e.hp -= amount;
      damage.push([g.time, e.x, e.y, amount, src.casterHero, src.attackId]);
      api.onHit(e, amount, src); // Real splash callbacks must never start another volley.
      return true;
    },
    audioBuffer(file) {
      loads.push(file);
      if (fault === 'decode') return Promise.reject(new Error('decoder unavailable'));
      return Promise.resolve({});
    },
    sound(kind) {
      events.push({kind, time:g.time, damage:damage.length});
      if (fault === 'throw') throw new Error('no device');
      if (fault === 'reject') return Promise.reject(new Error('closed device'));
    }
  };
  g.window = g;
  passive.runInNewContext(g);
  const api = g.SpiritBeastPassive;
  const foe = (x, y, flags) => {
    const e = {x, y, hp:100, radius:.2, ...flags};
    room.enemies.push(e);
    return e;
  };
  const target = foe(4, 0);
  const hit = () => api.onHit(target, 1, {attackId9:'first', owner:'hero', friendly:true, sourceHero:player.hero});
  const step = n => {
    for (let i=0; i<n; i++) {
      g.time = Math.round(g.time*20 + 1)/20;
      api.tick(.05);
    }
  };
  return {g, api, hit, step, foe, target, events, damage, loads};
}

function volley(hero, setting, fault) {
  const f = fight(hero, fault);
  const {g, api, step, hit, foe, target, damage, events} = f;
  // R3900: the beast now lands at the target's flank on the hero's side, so the bystander stands behind the target, off the echo's path.
  const splash = foe(4.6, 0);
  if (setting) setting(g);
  step(1);
  hit();
  hit(); // Another contact with the same source id.
  step(140);
  const {spawns, launches, impacts, damagingHits, active} = api.inspect();
  assert.deepEqual([spawns, launches, impacts, damagingHits, active], [1,3,3+api.finishers[api.catalog[hero].id].pulses,2*(3+api.finishers[api.catalog[hero].id].pulses),0], hero);
  const spec = api.catalog[hero];
  assert(Math.abs(100 - target.hp - 10*spec.power*spec.core) < 1e-8);
  assert(Math.abs(100 - splash.hp - 10*spec.power) < 1e-8);
  assert.equal(new Set(damage.map(row => row[5])).size, impacts);
  if (!setting && !fault) {
    const launch = 'sw38_' + hero + '_launch', impact = 'sw38_' + hero + '_hit';
    // R1811: three echoes beside the enemy, then the beast's own move (one launch, one contact per pulse).
    assert.deepEqual(events.map(e => e.kind), [launch,impact,launch,impact,launch,impact,launch,...Array(impacts-3).fill(impact)], hero);
    for (let i=0; i<3; i++) {
      assert(Math.abs(events[2*i].time - (.05 + [.85,2.4,3.95][i])) < .051);
      assert.equal(events[2*i+1].time, damage[2*i][0], 'impact must follow actual contact');
      assert.equal(events[2*i+1].damage, 2*(i+1), 'one impact after the full splash');
    }
    for (const [key, phase] of [[launch,'launch'], [impact,'hit']]) {
      assert.deepEqual(Array.from(g.soundProfiles[key], row => row.path).sort(),
        [1,2].map(n => 'assets/sw38/' + hero + '-' + phase + '-' + n + '.mp3'));
    }
  }
  if (fault === 'throw' || fault === 'reject') assert(events.length > 0, 'playback fault exercised');
  if (fault === 'decode') assert(f.loads.length > 0, 'prefetch fault exercised');
  if (setting) {
    assert.equal(events.length, 0, 'muted or locked playback');
    assert.equal(f.loads.length, 0, 'no muted or locked prefetch');
  }
  return {damage, hp:g.player.hp, slowUntil:target.r75ArveliaSlowUntil};
}

for (const hero of heroes) {
  const reference = volley(hero);
  for (const mute of [g=>g.settings.sound=false, g=>g.settings.volume=0, g=>g.audioUnlocked=false])
    assert.deepEqual(volley(hero, mute), reference, hero);
  for (const fault of ['throw', 'reject', 'decode'])
    assert.deepEqual(volley(hero, null, fault), reference, hero);
}

for (const test of ['wall','vanished','reject','absorb']) {
  const f = fight('hwando');
  f.hit();
  if (test === 'wall') f.g.clearLine = () => false, f.target.x = 40;
  else if (test === 'vanished') f.g.room.enemies.length = 0;
  else f.target[test] = true;
  f.step(140);
  // R1811: an unreachable or vanished enemy draws no attack at all; a rejected hit still costs the four attacks.
  const quiet = ['wall','vanished'].includes(test);
  assert.equal(f.api.inspect().misses, 0, test);
  assert.equal(f.damage.length, 0, test);
  assert.deepEqual(f.events.map(e => e.kind), Array(quiet ? 0 : 4).fill('sw38_hwando_launch'), test);
}
{
  const f = fight('ego');
  f.target.absorb = true;
  f.foe(4, .6);
  f.hit();
  f.step(40);
  assert.equal(f.damage.length, 1, 'only splash damaged the nearby target');
  assert.deepEqual(f.events.map(e=>e.kind), ['sw38_ego_launch', 'sw38_ego_hit']);
}
{
  const f = fight('persona');
  f.hit();
  f.g.modal = true;
  f.step(56);
  assert.equal(f.damage.length, 0);
  assert.equal(f.events.length, 0, 'the first echo waits for the blink');
  f.g.modal = false;
  f.step(30);
  assert.deepEqual(f.events.map(e=>e.kind), ['sw38_persona_launch', 'sw38_persona_hit']);
  f.g.room = {enemies:[]};
  f.step(140);
  assert.equal(f.events.length, 2, 'no stale sounds on room switch');
}
{
  const f = fight('gunner');
  f.g.document.hidden = true;
  f.step(12);
  f.hit();
  assert.deepEqual(f.loads, []);
  assert.deepEqual(f.events, []);
  f.g.document.hidden = false;
  f.hit();
  f.step(30);
  assert.deepEqual(f.events.map(e=>e.kind), ['sw38_gunner_launch', 'sw38_gunner_hit']);
}
{
  const f = fight('hunter');
  f.g.player.level = 76;
  f.step(12);
  f.hit();
  assert.deepEqual(f.loads, []);
  assert.deepEqual(f.events, []);
  f.g.player.level = 77;
  f.hit();
  while (!f.events.length) f.step(1);
  f.g.settings.sound = false;
  f.step(140);
  assert.equal(f.damage.length, 4);
  assert.deepEqual(f.events.map(e=>e.kind), ['sw38_hunter_launch'], 'mute during flight');
}
// The native damage handler can request several enemyHit sounds in the
// same frame. They must not exhaust the volley's admission budget.
{
  const g = {document:{readyState:'loading'}, addEventListener(){}};
  g.window = g;
  vm.runInNewContext(read('client-source/sfx-mix-r993.js'), g);
  const mix = g.__STORYWORLD_SFX_MIX_R993__;
  for (const hero of heroes) {
    const state = mix.admitState();
    for (let i=0; i<3; i++) assert(mix.admit(state, 'enemyHit', 0, []));
    assert(!mix.admit(state, 'enemyHit', 0, []));
    for (const phase of ['launch','hit']) {
      const name = 'sw38_' + hero + '_' + phase;
      assert(mix.admit(state, name, 0, []), name);
      const {sub, target, prio} = mix.category(name);
      assert.deepEqual([sub, target, prio], ['tick', -43, 3]);
    }
    assert(!mix.admit(state, 'r972_slash', 0, []), 'other skill limits preserved');
  }
}
// Let any unhandled audio promise rejections surface before declaring success.
setImmediate(() => console.log('PASS 10 spirit forms, 3 launches and 3 confirmed AoEs each, mute, lock, errors, misses, immunity, pause and room switch'));

// Spirit beasts use game-space tiles and simulation seconds. A beast is transient:
// its hit goes through hitEnemy, so native immunity, kills, XP and stage rules apply.
(() => {
  'use strict';
  if (window.SpiritBeastPassive) return;

  const CHANCE = .0777, COOLDOWN = 7, WINDUP = .16, AFTERGLOW = .46;
  const LIFETIME = 7, VOLLEY = [0, 2.25, 4.5];
  const MAX_TARGETS = 8, MAX_KEYS = 192;
  function beast(id, name, effect, movement, radius, power, core, speed, height) {
    return Object.freeze({id, name, effect, movement, chance: CHANCE, cooldown: COOLDOWN,
      radius, power, core, speed, height});
  }
  const catalog = Object.freeze({
    hunter: beast('phoenix', '잿불 불사조', '불꽃을 두르고 급강하해 넓은 범위를 타격', 'dive', 2.6, 1.2, 1.1, 10, 1.7),
    hwando: beast('goshawk', '발도 참매', '곧게 파고들어 좁은 범위에 강타', 'dash', 1.45, 1.25, 1.55, 16, .75),
    gunner: beast('drone', '기억 추적 드론', '저공 비행 후 직격한 적에게 추가 피해', 'track', 1.65, 1.05, 1.8, 11, .45),
    neon: beast('dart-frog', '뇌독 도약', '전기 독개구리가 도약해 주변에 뇌독 충격', 'leap', 2.1, 1.3, 1.12, 8, 1.3),
    michaela: beast('lamb', '어린양의 축복', '적 근처로 뛰어들어 충격을 주고 영웅의 체력을 회복', 'bless', 1.9, 1.1, 1.1, 7, .75),
    lauren: beast('mammoth', '자수정 맘모스', '육중한 돌진으로 넓은 범위를 타격', 'charge', 2.8, 1.35, 1.15, 6.8, .05),
    seoha: beast('clock-rabbit', '시곗바늘 토끼', '두 번 뛰어올라 적에게 충격을 주고 잠시 둔화', 'hop', 2.0, 1.15, 1.12, 8.2, .95),
    slayer: beast('tiger', '적흑 맹호', '적에게 뛰어들어 직격 피해를 크게 증폭', 'pounce', 1.85, 1.25, 1.6, 11, .85),
    persona: beast('chameleon', '잔영 카멜레온', '적의 측면에서 기습해 주변을 타격', 'flank', 1.75, 1.25, 1.38, 10, .35),
    ego: beast('thunderbird', '적뢰 천둥새', '번개를 두르고 활강해 광역 충격', 'swoop', 2.55, 1.28, 1.28, 12, 2.1)
  });

  // Keep the two events on separate cooldowns. The game's sound() owns
  // variant rotation, mixing, voice limits and cancellation on scene change.
  let warmContext, warmHero;
  function canHear() {
    return typeof settings === 'object' && settings?.sound && settings.volume > 0 &&
      typeof audioUnlocked !== 'undefined' && audioUnlocked &&
      typeof audioContext !== 'undefined' && audioContext?.state === 'running' &&
      typeof soundProfiles === 'object' && soundProfiles && !paused();
  }
  function profiles(hero, phase) {
    const kind = 'sw38_' + hero + '_' + phase;
    if (!soundProfiles[kind]?.length) {
      soundProfiles[kind] = [1, 2].map(n => ({
        key: kind + '_' + n, path: 'assets/sw38/' + hero + '-' + phase + '-' + n + '.mp3',
        gain: phase === 'launch' ? .72 : .9, r541: true
      }));
    }
    return kind;
  }
  function warmSounds(hero) {
    if (!canHear() || typeof audioBuffer !== 'function' ||
        (warmHero === hero && warmContext === audioContext)) return;
    warmContext = audioContext;
    warmHero = hero;
    // Only the unlocked local form. Failed preloads can retry at playback.
    for (const phase of ['launch', 'hit']) {
      for (const row of soundProfiles[profiles(hero, phase)]) {
        try { audioBuffer(row.path)?.catch?.(() => {}); } catch (_) { /* optional audio */ }
      }
    }
  }
  function cue(hero, phase) {
    if (!canHear() || typeof sound !== 'function') return;
    try { sound(profiles(hero, phase))?.catch?.(() => {}); }
    catch (_) { /* Audio failure must never interrupt the volley or damage. */ }
  }

  const live = [], seen = new Set();
  const stats = {rolls: 0, spawns: 0, launches: 0, impacts: 0, damagingHits: 0, misses: 0};
  let companion, owner, arena, region, plane, identity, readyAt = -Infinity, lastTime, warmed;
  let serial = 0, dealing = false;
  const cap = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  const positioned = e => e && Number.isFinite(e.x) && Number.isFinite(e.y);
  const body = p => p && (p.r720Ally || p.r949Summon || p.r952Body || p.r952Unit || p.r952Summon || p.r1157Summon || p.r953Ally);
  const current = () => typeof player === 'object' ? player : null;
  const scene = () => typeof room === 'object' ? room : null;
  const now = () => typeof time === 'number' ? time : 0;
  const coop = () => window.__STORYWORLD_COOP_SIM_R62__;
  function heroId(p = current()) {
    if (!p || body(p)) return null;
    if (window.__STORYWORLD_EGO_SOVEREIGN_R1046__?.active?.()) return 'ego';
    if (window.__STORYWORLD_PERSONA_HERO_R1113__?.formActive?.()) return 'persona';
    return Object.prototype.hasOwnProperty.call(catalog, p.hero) ? p.hero : null;
  }
  function mode() {
    return window.__STORYWORLD_SKILL_UNLOCK_R1275__?.mode?.() ||
      (window.__STORYWORLD_SURVIVAL_R600__?.here?.() ? 'survival' : 'story');
  }
  function unlockLevel(hero, m = mode()) {
    const base = window.__STORYWORLD_SKILL_UNLOCK_R1275__?.at?.('p1', m) ?? (m === 'survival' ? 30 : 77);
    return hero === 'gunner' ? Math.max(base, 77) : base;
  }
  function eligibleId() {
    const p = current(), hero = heroId(p);
    if (!hero || !(p.hp > 0)) return null;
    const m = mode(), survival = window.__STORYWORLD_SURVIVAL_R600__;
    const level = m === 'survival' ? (survival?.wings?.S?.()?.lv ?? survival?.state?.()?.lv) : p.level;
    return Number(level) >= unlockLevel(hero, m) ? catalog[hero].id : null;
  }
  function description() {
    const hero = heroId(), spec = catalog[hero];
    if (!spec) return '';
    return spec.name + ' · ' + spec.effect + ' · 7초 동행, 잔상 3회(각 피해 ⅓) · Lv.' + unlockLevel(hero) +
      ' 해금 · 직접 적중 시 ' + (spec.chance * 100).toFixed(2) + '% · 재사용 ' + spec.cooldown + '초';
  }
  function paused() {
    return (typeof started !== 'undefined' && !started) || (typeof modal !== 'undefined' && modal) ||
      (typeof loading !== 'undefined' && loading) || (typeof storyScene !== 'undefined' && storyScene) ||
      (typeof document !== 'undefined' && document.hidden) ||
      (coop()?.mode?.() !== 'off' && coop()?.isPaused?.());
  }
  function isLocal(p) {
    const c = coop(), m = c?.mode?.();
    if (!p || body(p)) return false;
    if (!m || m === 'off') return true;
    return m === 'host' && c.localPlayer?.() === (p.__coopFacadeR62 ? c.currentPlayer?.() : p);
  }
  function reset() {
    companion = null;
    live.length = 0;
    seen.clear();
    readyAt = -Infinity;
    lastTime = undefined;
    warmed = undefined;
  }
  function sync(p, r, h, t) {
    const z = typeof zone === 'undefined' ? null : zone, l = typeof layer === 'undefined' ? null : layer;
    if (owner !== p || arena !== r || region !== z || plane !== l || identity !== h || t < lastTime) {
      reset();
      owner = p; arena = r; region = z; plane = l; identity = h;
    }
  }

  // R9 ties a piercing shot/volley to its cast. Native direct melee uses the
  // E568 action id. R1124's synthetic per-source ids alone don't prove a player attack.
  function actionKey(s, p) {
    if (!s || typeof s !== 'object' || s.friendly === false || s.hostile || s.enemy || s.ally ||
        s.r972 || s.r975Multi || s.r590 || s.r962Ally || s.r564Clone || body(s) || s.spiritBeast || s.forcedStory ||
        (s.owner != null && s.owner !== 'hero' && !(p.coopIdR62 && s.owner === 'hero:' + p.coopIdR62)) ||
        (s.coopOwnerR62 && s.coopOwnerR62 !== p.coopIdR62) || (s.coopIdR62 && s.coopIdR62 !== p.coopIdR62) ||
        s.sourceHero && s.sourceHero !== p.hero) return null;
    const ctx = s.e568HeroActionContext || (typeof e568HeroActionContext === 'object' ? e568HeroActionContext : null);
    if (ctx?.heroId && ctx.heroId !== p.hero) return null;
    const kind = s.kind || '';
    if (kind === 'r425' && s.sourceHero === 'slayer' && s.r425CastId != null &&
        (s.r425 === 'q-tornado' || s.r425 === 'r-burst')) return 'r425:' + s.r425 + ':' + s.r425CastId;
    if (s.r118Splash) return null;
    // Hunter's R replaces the original projectiles with one lance carrying the WER cast id.
    // Its petals, shards, burn and blast are follow-ups.
    if (s.r535 && s.r535 !== 'storm') return s.r535 === 'lance' && p.hero === 'hunter' &&
      s.r535G != null ? String(s.r535G) : null;
    if (kind === 'hero-thread-dance-r63') return s.hero === p.hero && !s.motif && Number.isFinite(s.castIdR63) &&
      (!s.playerId || s.playerId === p.coopIdR62) ? 'thread:' + s.castIdR63 : null;
    if (kind === 'hero-skill-r561') return s.sourceHero === 'gunner' && typeof s.attackId9 === 'string' &&
      s.attackId9.startsWith('gunner:') ? s.attackId9 : null;
    // Explicit direct skill routes. Passives, status ticks, summons and story shock may
    // carry a hero id or run under a live action; those are not first-hand attacks.
    if (kind && kind !== 'basic' && kind !== 'attack' && kind !== 'skill' &&
        kind !== 'story-wer') return null;
    if (s.attackId9 != null && (s.friendly === true || s.storyWER || s.attackKind9)) {
      return String(s.attackId9).replace(/^(ego-basic:\d+:\d+|ego-skill:\d+):(?:purify|field|memory|chain|heavy|burst|seal)$/, '$1');
    }
    if (ctx && (ctx.kind === 'attack' || ctx.kind === 'skill') && typeof ctx.id === 'string' && ctx.id.startsWith('e568:')) return ctx.id;
    if (s.attackId != null && (s.friendly === true || s.hero === p.hero)) return 'attack:' + s.attackId;
    return null;
  }

  function enemy(e) {
    return positioned(e) && e.hp > 0 && !e.deadRecorded && !e.dead && e.visible !== false && !e.disabled &&
      !e.ally && !e.friendly && !body(e) && (typeof damageable3 !== 'function' || damageable3(e));
  }
  const radius = e => cap(Number(e.radius || e.combatProfile?.hurtbox?.r) || .3, .12, 2.5);
  const hitX = e => e.x + (Number(e.combatProfile?.hurtbox?.x) || 0);
  const hitY = e => e.y + (Number(e.combatProfile?.hurtbox?.y) || 0);
  const clear = (a, b) => typeof clearLine !== 'function' || clearLine(a, b);
  function targetNear(e, p, r) {
    if (enemy(e) && clear(p, e)) return e;
    let next = null, best = 6 * 6;
    for (const foe of r.enemies) {
      if (!enemy(foe)) continue;
      const dd = (foe.x - e.x) ** 2 + (foe.y - e.y) ** 2;
      if (dd <= best && clear(p, foe)) { best = dd; next = foe; }
    }
    return next;
  }

  // The companion is visual only. Keep one flank for this summon and pull in
  // against a wall, so its projectiles cannot begin across the wall.
  function follow(c, p, dt) {
    let x = p.x - .98 * c.side, y = p.y + .10 * c.side;
    // Follow with a short, bounded lag. Never trail across a warp or through a wall.
    if (dt > 0) {
      const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy);
      if (d > .001 && d < 1.6) {
        const lag = Math.min(.31 / d, Math.exp(-dt * (c.lift ? 10 : 15)));
        x += dx * lag; y += dy * lag;
      }
    }
    const k = terrainContact153(p.x, p.y, x, y, .22, c.scene);
    const fraction = k == null ? 1 : cap(k - .08, 0, 1);
    c.x = p.x + (x - p.x) * fraction;
    c.y = p.y + (y - p.y) * fraction;
    c.progress = c.age / LIFETIME;
  }
  function aim(c) {
    const r = c.scene;
    if (enemy(c.target) && r.enemies.includes(c.target) &&
        Math.hypot(c.target.x - c.x, c.target.y - c.y) <= 18 && clear(c, c.target)) return c.target;
    let best = 18 * 18, next = null;
    for (const e of r.enemies) {
      if (!enemy(e)) continue;
      const d = (e.x - c.x) ** 2 + (e.y - c.y) ** 2;
      if (d <= best && clear(c, e)) { best = d; next = e; }
    }
    return next;
  }
  function launch(c) {
    // No enemy left: spend the shot along the last bearing. No automatic damage.
    const {spec, x, y} = c;
    const target = c.sent ? aim(c) : c.target;
    const tx = target ? hitX(target) : x + c.dx * 6;
    const ty = target ? hitY(target) : y + c.dy * 6;
    const ux = c.dx, uy = c.dy;
    const distance = Math.hypot(tx - x, ty - y);
    const dx = distance > .001 ? (tx - x) / distance : ux, dy = distance > .001 ? (ty - y) / distance : uy;
    const range = cap(distance + .9, 1.25, 18);
    c.lastShot = c.age;
    c.dx = dx; c.dy = dy; c.target = target;
    live.unshift({serial: ++serial, hero: c.hero, id: spec.id, name: spec.name, phase: 'travel',
      shot: ++c.sent, progress: 0, x, y, sx: x, sy: y, dx, dy, lift: c.lift, startLift: c.lift, radius: spec.radius,
      target, range, age: 0, distance: 0, damage: c.damage / VOLLEY.length, owner: c.owner, scene: c.scene, spec});
    stats.launches++;
    cue(c.hero, 'launch');
  }
  function summon(p, target, h) {
    const attack = typeof attackPower === 'function' ? attackPower() : 0;
    if (!(Number.isFinite(attack) && attack > 0)) return false;
    const spec = catalog[h], side = hitX(target) - hitY(target) >= p.x - p.y ? 1 : -1;
    companion = {serial: ++serial, hero: h, id: spec.id, name: spec.name, spec, target,
      phase: 'companion', owner: p, scene: arena, age: 0, sent: 0, dx: side, dy: 0,
      lift: ['dive','dash','track','swoop'].includes(spec.movement) ? .9 : 0, side, damage: attack * spec.power};
    follow(companion, p);
    live.push(companion);
    launch(companion);
    lastTime = now();
    stats.spawns++;
    return true;
  }

  function onHit(e, applied, s) {
    const p = current(), r = scene();
    if (dealing || !Number.isFinite(applied) || applied <= 0 || !isLocal(p) || !(p.hp > 0) ||
        paused() || !r?.enemies || !positioned(p) || !positioned(e) || body(e) || e.ally || e.friendly) return;
    const key = actionKey(s, p);
    if (key == null) return;
    const t = now(), h = heroId(p);
    sync(p, r, h, t);
    if (!h || !eligibleId() || seen.has(key) || !r.enemies.includes(e)) return;
    if (seen.size >= MAX_KEYS) seen.delete(seen.values().next().value);
    seen.add(key);
    if (companion || t < readyAt) return;
    const spec = catalog[h], renderer = window.SpiritBeastRender;
    if (typeof renderer?.ready === 'function' && !renderer.ready(spec.id)) {
      renderer.preload?.(spec.id);
      return;
    }
    const target = targetNear(e, p, r);
    if (!target) return;
    stats.rolls++;
    if (Math.random() >= spec.chance) return;
    if (summon(p, target, h)) {
      readyAt = t + spec.cooldown;
      window.SpiritBeastRender?.preload?.(spec.id);
    }
  }

  function impact(v, core) {
    v.phase = 'impact'; v.progress = 0; v.age = 0; v.lift = 0; v.target = core;
    stats.impacts++;
    // Ally ownership suppresses hero-on-hit passives. r118Splash marks this as
    // an already-resolved AoE so R118 won't expand it into a second splash.
    const source = {kind: 'spirit-beast', spiritBeast: true, owner: 'ally', ally: true, friendly: true,
      sourceHero: v.id, casterHero: v.hero, r118Splash: true, attackId: 'spirit:' + v.serial};
    let hits = 0;
    function strike(e) {
      const before = e.hp;
      const amount = v.damage * (e === core ? v.spec.core : 1);
      const ok = hitEnemy(e, amount, source);
      if (ok === false || !(e.hp < before)) return;
      hits++; stats.damagingHits++;
      if (v.hero === 'seoha' && e.hp > 0) e.r75ArveliaSlowUntil = Math.max(e.r75ArveliaSlowUntil || 0, now() + .85);
    }
    dealing = true;
    try {
      strike(core);
      for (const e of v.scene.enemies) {
        if (hits >= MAX_TARGETS || scene() !== v.scene || current() !== v.owner || paused()) break;
        if (e === core || !enemy(e)) continue;
        const reach = v.radius + radius(e);
        if ((hitX(e) - v.x) ** 2 + (hitY(e) - v.y) ** 2 <= reach * reach && clear(v, e)) strike(e);
      }
      if (hits && v.hero === 'michaela' && scene() === v.scene && current() === v.owner && v.owner.hp > 0 && typeof maxHP === 'function') {
        const max = maxHP();
        if (Number.isFinite(max) && max > v.owner.hp) v.owner.hp = Math.min(max, v.owner.hp + Math.min(max * .025 / VOLLEY.length, v.damage * .16));
      }
    } finally { dealing = false; }
    // A single audible contact even when all eight targets take damage.
    if (hits && scene() === v.scene && current() === v.owner && v.owner.hp > 0) cue(v.hero, 'hit');
  }
  function advance(v, dt) {
    v.age += dt;
    if (v.phase === 'impact') {
      v.progress = Math.min(1, v.age / AFTERGLOW);
      return v.progress < 1;
    }
    if (v.age <= WINDUP) return true;
    const travel = Math.min(dt, v.age - WINDUP);
    const step = Math.min(v.range - v.distance, v.spec.speed * travel);
    if (v.spec.movement === 'track' && enemy(v.target)) {
      const tx = hitX(v.target) - v.x, ty = hitY(v.target) - v.y, d = Math.hypot(tx, ty);
      if (d > .001) { v.dx = tx / d; v.dy = ty / d; }
    }
    const vx = v.dx * step, vy = v.dy * step;
    const terrain = terrainContact153(v.x, v.y, v.x + vx, v.y + vy, .22, v.scene);
    let first = terrain ?? Infinity, foe = null;
    for (const e of v.scene.enemies) {
      if (!enemy(e)) continue;
      const t = segmentContact152(hitX(e), hitY(e), radius(e) + .22, v.x, v.y, v.x + vx, v.y + vy);
      if (t !== null && t < first) { first = t; foe = e; }
    }
    if (terrain != null && !foe) { stats.misses++; return false; }
    const fraction = foe ? first : 1;
    const point = {x: v.x + vx * fraction, y: v.y + vy * fraction};
    v.x = point.x; v.y = point.y; v.distance += step * fraction;
    v.progress = Math.min(1, v.distance / v.range);
    const wave = Math.sin(Math.PI * v.progress * (v.spec.movement === 'hop' ? 2 : 1));
    v.lift = v.spec.height * (v.spec.movement === 'track' ? .8 + .2 * wave : Math.abs(wave));
    v.lift += v.startLift * (1 - v.progress) ** 3;
    if (foe) { impact(v, foe); return true; }
    if (v.progress >= 1) { stats.misses++; return false; }
    return true;
  }
  let warmAt = -Infinity;
  function tick(dt) {
    const p = current(), r = scene(), t = now();
    if (!isLocal(p)) return;
    const h = heroId(p);
    sync(p, r, h, t);
    if (!p.hp || p.hp < 0 || !r || (typeof loading !== 'undefined' && loading)) { reset(); return; }
    const elapsed = lastTime === undefined ? 0 : t - lastTime;
    lastTime = t;
    if (paused()) return;
    if (warmed === undefined || t >= warmAt) {
      const id = eligibleId();
      if (id) warmSounds(h);
      const renderer = window.SpiritBeastRender;
      if (id && renderer?.preload && (id !== warmed || renderer.needsPreload?.(id))) renderer.preload(id);
      warmed = renderer ? id : null; warmAt = t + .5;
    }
    if (!live.length || !(elapsed > 0 && Number.isFinite(dt) && dt > 0)) return;
    const step = Math.min(dt, elapsed);
    for (let i = live.length - 1; i >= 0; i--) {
      const v = live[i];
      if (v === companion) continue;
      if (!advance(v, step)) live.splice(i, 1);
      if (scene() !== r || current() !== p || !(p.hp > 0)) { reset(); return; }
    }
    const c = companion;
    if (!c) return;
    c.age += step;
    follow(c, p, step);
    while (c.sent < VOLLEY.length && c.age + 1e-8 >= VOLLEY[c.sent]) launch(c);
    if (c.age + 1e-8 >= LIFETIME) {
      live.splice(live.indexOf(c), 1);
      companion = null;
    }
  }

  const EMPTY = Object.freeze([]);
  function visuals() {
    if (!live.length || current() !== owner || scene() !== arena || heroId() !== identity ||
        !(owner.hp > 0) || (typeof loading !== 'undefined' && loading)) return EMPTY;
    return live;
  }
  window.SpiritBeastPassive = Object.freeze({catalog, heroId, mode, unlockLevel, eligibleId, description,
    onHit, tick, visuals, inspect: () => ({...stats, active: live.length, readyAt})});
  // Guarded like R1153: legacy CPU harnesses load overlays without the post-hook registry.
  const hooks = window.__STORYWORLD_POST_HOOKS__;
  if (hooks && typeof hooks.register === 'function')
    hooks.register('spiritBeast', {tick, restoreSave(_raw, ok) { if (ok !== false) reset(); }},
      error => console.error('Spirit beast passive', error));
})();

// Spirit beasts use game-space tiles and simulation seconds. A beast is transient:
// its hit goes through hitEnemy, so native immunity, kills, XP and stage rules apply.
// R1811 (사용자 2026-12-24 "일단 영웅근처로 소환된다음 적이 있으면 적에게 블링크해서 적근처에서 잔상날리거나 마지막에 고유스킬사용하고
//  사라지는걸로"): 영웅 곁에 나타남 → 적 곁으로 블링크 → 좌우를 바꿔 블링크하며 잔상 3번 → 영물마다 다른 고유 스킬 → 사라짐.
//  적이 없으면 영웅 곁을 지키다가 적이 보이면 블링크하고, 끝까지 없으면 헛공격 없이 사라진다.
//  한 번 소환의 피해 합은 전과 같다(잔상 20% × 3 + 고유 스킬 40%). 확률·해금·재사용·동행 7초도 그대로.
(() => {
  'use strict';
  if (window.SpiritBeastPassive) return;

  const CHANCE = .0777, COOLDOWN = 7, WINDUP = .16, AFTERGLOW = .46, FINISH_GLOW = .56;
  const LIFETIME = 7, ARRIVE = .6, VOLLEY = [.85, 2.4, 3.95], FINISH = 5.3;
  const SHOT_SHARE = .2, FINISH_SHARE = 1 - SHOT_SHARE * VOLLEY.length;
  // A blink settles for LEAD before the beast attacks. LOST / GUARD keep it from flickering between spots.
  const LEAD = .25, SHOT_GAP = 1, BLINK_GAP = .3, LOST = .45, GUARD = 1.2, LEASH = 14, FADE = .3, LATEST = 6;
  // Each beast ends its visit with its own move, drawn from its own authored sheet. pulses: contacts, and the
  // finisher damage is split between them. through: tiles it keeps charging past the target.
  const finishers = Object.freeze(Object.fromEntries(Object.entries({
    phoenix: {name: '잿불 강하', rise: 2.6, wind: .5, dash: .24, reach: 1.25},
    goshawk: {name: '발도 일섬', rise: .5, wind: .34, dash: .14, through: 2.4, reach: 1},
    drone: {name: '과부하 집중포화', rise: .9, wind: .42, dash: .2, pulses: 3, every: .15, reach: 1},
    'dart-frog': {name: '뇌독 연속 도약', rise: 1.7, wind: .3, dash: .3, arc: 1, pulses: 2, every: .32, reach: 1.1},
    lamb: {name: '축복의 종소리', rise: .9, wind: .4, dash: .3, arc: 1, reach: 1.25},
    mammoth: {name: '자수정 대돌진', rise: 0, wind: .46, dash: .3, through: 1.8, reach: 1.2},
    'clock-rabbit': {name: '멈춘 시각', rise: 1.2, wind: .3, dash: .42, arc: 2, slow: 2, reach: 1.25},
    tiger: {name: '맹호 쌍조', rise: 1.2, wind: .38, dash: .22, arc: 1, pulses: 2, every: .18, reach: 1},
    chameleon: {name: '그림자 급습', rise: 0, wind: .46, dash: .16, behind: true, reach: 1.1},
    thunderbird: {name: '적뢰 낙뢰', rise: 3, wind: .48, dash: .18, pulses: 2, every: .24, reach: 1.25}
  }).map(([id, row]) => [id, Object.freeze({pulses: 1, every: 0, arc: 0, through: 0, slow: .85, ...row})])));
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
  const stats = {rolls: 0, spawns: 0, launches: 0, blinks: 0, finishers: 0, impacts: 0, damagingHits: 0, misses: 0};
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
      ((window.__STORYWORLD_SURVIVAL_R600__?.inRun ?? window.__STORYWORLD_SURVIVAL_R600__?.here)?.() ? 'survival' : 'story');
  }
  function unlockLevel(hero, m = mode()) {
    const base = window.__STORYWORLD_SKILL_UNLOCK_R1275__?.at?.('p1', m) ?? (m === 'survival' ? 30 : 77);
    return hero === 'gunner' ? Math.max(base, 77) : base;
  }
  function eligibleId() {
    const p = current(), hero = heroId(p);
    if (!hero || !(p.hp > 0)) return null;
    const m = mode(), survival = window.__STORYWORLD_SURVIVAL_R600__;
    const level = m === 'survival' ? (survival?.runLevel?.() ?? survival?.wings?.S?.()?.lv ?? survival?.state?.()?.lv) : p.level;
    return Number(level) >= unlockLevel(hero, m) ? catalog[hero].id : null;
  }
  function description() {
    const hero = heroId(), spec = catalog[hero];
    if (!spec) return '';
    return spec.name + ' · ' + spec.effect + ' · 영웅 곁에 나타나 적 곁으로 블링크, 잔상 3회(각 피해 20%) 뒤 고유 스킬 \'' +
      finishers[spec.id].name + '\'(피해 40%)을 쓰고 사라짐 · 7초 동행 · Lv.' + unlockLevel(hero) +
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

  // R3900 (사용자 2026-12-30 "영웅을 바라보는게 아니라 적이나 진행방향을 바라보면서 영웅을 호위하는 느낌"): the beast used to
  // stand on the far side of the hero and look across them. Now it guards the front quarter and looks outward:
  // at the enemy, else where the hero is heading. While the hero stands still it scans the way ahead.
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function escort(c, p, dt) {
    const mx = p.x - c.px, my = p.y - c.py, speed = dt > 0 ? Math.hypot(mx, my) / dt : 0;
    c.px = p.x; c.py = p.y;
    const foe = c.target && standing(c.target, c.scene) ? c.target : null;
    let gx = 0, gy = 0;
    if (foe) { gx = hitX(foe) - p.x; gy = hitY(foe) - p.y; c.still = 0; }
    else if (speed > .6 && speed < 30) { gx = mx; gy = my; c.still = 0; }
    else c.still += dt || 0;
    if (Math.hypot(gx, gy) > .001) {
      const to = Math.atan2(gy, gx);
      c.ahead = dt > 0 ? c.ahead + wrap(to - c.ahead) * (1 - Math.exp(-dt * 12)) : to;
    }
    // Screen axes: right runs along x - y, down along x + y. The post stays off the hero's body on screen,
    // so for a heading straight up or down it stands at the front corner instead of right ahead.
    const a = c.ahead + Math.PI / 4, sx = Math.cos(a);
    if (Math.abs(sx) > .3) c.wing = Math.sign(sx);
    const tilt = cap(Math.atan2(Math.sin(a), Math.abs(sx)) + .3, -.77, .77);
    const post = c.wing > 0 ? tilt : Math.PI - tilt;
    c.post = dt > 0 ? c.post + wrap(post - c.post) * (1 - Math.exp(-dt * 9)) : post;
    if (foe) face(c, foe);
    else {
      const turn = Math.sign(wrap((c.wing > 0 ? 0 : Math.PI) - a)) || 1;
      const look = c.ahead + turn * .25 * (1 - Math.cos(Math.max(0, c.still - .4) * 1.9));
      c.dx = Math.cos(look); c.dy = Math.sin(look);
    }
    return c.post - Math.PI / 4;
  }
  // At the hero's front quarter: on arrival, and whenever no enemy is in reach. Pull in against a wall.
  function follow(c, p, dt) {
    const post = escort(c, p, dt);
    let x = p.x + 1.08 * Math.cos(post), y = p.y + 1.08 * Math.sin(post);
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
  }
  // Nearest hittable enemy around the beast, else around the hero, always in a clear line.
  function seek(c, p) {
    for (const [from, reach] of c.field ? [[c, 8], [p, 12]] : [[p, 12]]) {
      let best = reach * reach, next = null;
      for (const e of c.scene.enemies) {
        if (!enemy(e) || (e.x - p.x) ** 2 + (e.y - p.y) ** 2 > LEASH * LEASH) continue;
        const d = (e.x - from.x) ** 2 + (e.y - from.y) ** 2;
        if (d <= best && clear(from, e)) { best = d; next = e; }
      }
      if (next) return next;
    }
    return null;
  }
  const standing = (e, r) => positioned(e) && e.hp > 0 && !e.deadRecorded && !e.dead && !e.ally && !e.friendly && r.enemies.includes(e);
  // R3901: a long body needs more room, or its head ends up inside the enemy's.
  const ROOM = {mammoth: .35, phoenix: .2, thunderbird: .2};
  // A free spot at the enemy's left or right flank on the hero's side of it (R3900: never beyond the enemy, where
  // the beast would look back at the hero), from which the body can reach it without crossing a wall or a closed door.
  function spot(c, e, side) {
    const hx = hitX(e), hy = hitY(e), edge = radius(e), home = Math.atan2(c.owner.y - hy, c.owner.x - hx);
    // Straight behind the enemy on screen its body would hide the beast: first look for a turn that shows it.
    const near = Math.hypot(c.owner.x - hx, c.owner.y - hy) < 2.4;
    const shown = a => Math.sin(a + Math.PI / 4) > -.3 || Math.abs(Math.cos(a + Math.PI / 4)) > .62;
    const front = near ? [1, .6, .8] : [1, .5, .75, 1.3, 1.6];
    for (const [flank, turns, open] of [[side, front, 1], [side, [1, 1.25, .75, 1.5]], [-side, front, 1],
      [-side, [1, 1.25, .75, 1.5]], [side, [.5, 1.9, 2.4, 2.9]], [-side, [.5, 1.9, 2.4, 2.9]]]) for (const k of [1, .75, .5]) {
      const d = (Math.max(1.6, edge + 1.35) + (near ? 0 : ROOM[c.id] || 0)) * k;
      if (d < edge + .3) break;
      for (const turn of turns) {
        const a = home + flank * turn;
        if (open && !shown(a)) continue;
        const x = hx + Math.cos(a) * d, y = hy + Math.sin(a) * d;
        const wall = terrainContact153(x, y, hx, hy, .22, c.scene);
        if (wall == null || wall * d >= d - edge - .3) return {x, y, side: flank};
      }
    }
    return null;
  }
  function blink(c, x, y) {
    c.blink = {at: c.age, x: c.x, y: c.y, lift: c.lift, tx: x, ty: y};
    c.x = x; c.y = y; c.movedAt = c.age;
    stats.blinks++;
  }
  function face(c, e) {
    const dx = hitX(e) - c.x, dy = hitY(e) - c.y, d = Math.hypot(dx, dy);
    if (d > .001) { c.dx = dx / d; c.dy = dy / d; }
  }
  // Go to the enemy, or cross to its other flank. With no free spot the beast attacks from where it is.
  function approach(c, side) {
    // The first landing is the flank nearest to where the beast already stands.
    if (c.flank < 0) side = wrap(Math.atan2(c.y - hitY(c.target), c.x - hitX(c.target)) -
      Math.atan2(c.owner.y - hitY(c.target), c.owner.x - hitX(c.target))) < 0 ? -1 : 1;
    const at = spot(c, c.target, side);
    c.flank = c.sent;
    if (!at) {
      c.movedAt = c.age;
      c.ox = c.x - hitX(c.target); c.oy = c.y - hitY(c.target);
      return;
    }
    blink(c, at.x, at.y);
    c.field = true; c.side = -at.side;
    c.ox = at.x - hitX(c.target); c.oy = at.y - hitY(c.target);
    face(c, c.target);
  }
  // Keep pace with a walking enemy. A wall or a jump calls for another blink instead of a slide.
  function hold(c, dt) {
    const x = hitX(c.target) + c.ox, y = hitY(c.target) + c.oy, dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy);
    if (d > .02) {
      const k = Math.min(1, 9 * dt / d, 1 - Math.exp(-dt * 12)), nx = c.x + dx * k, ny = c.y + dy * k;
      if (d > 2.4 || terrainContact153(c.x, c.y, nx, ny, .22, c.scene) != null) {
        if (c.age - c.movedAt >= BLINK_GAP) approach(c, -c.side);
        return;
      }
      c.x = nx; c.y = ny;
    }
    face(c, c.target);
  }
  function launch(c) {
    const {spec, x, y, target} = c, tx = hitX(target), ty = hitY(target);
    const distance = Math.hypot(tx - x, ty - y);
    if (distance > .001) { c.dx = (tx - x) / distance; c.dy = (ty - y) / distance; }
    const {dx, dy} = c;
    c.lastShot = c.age;
    live.unshift({serial: ++serial, hero: c.hero, id: spec.id, name: spec.name, phase: 'travel',
      shot: ++c.sent, progress: 0, x, y, sx: x, sy: y, dx, dy, lift: c.lift, startLift: c.lift, radius: spec.radius,
      // Up close the echo still needs about a quarter second to read as a leap.
      speed: Math.min(spec.speed, Math.max(3.5, distance / .26)),
      target, range: cap(distance + .9, 1.25, 18), age: 0, distance: 0, damage: c.damage * SHOT_SHARE, share: SHOT_SHARE,
      slow: .85, owner: c.owner, scene: c.scene, spec});
    stats.launches++;
    cue(c.hero, 'launch');
  }
  function summon(p, target, h) {
    const attack = typeof attackPower === 'function' ? attackPower() : 0;
    if (!(Number.isFinite(attack) && attack > 0)) return false;
    const spec = catalog[h];
    companion = {serial: ++serial, hero: h, id: spec.id, name: spec.name, spec, target,
      phase: 'companion', owner: p, scene: arena, age: 0, sent: 0, dx: 1, dy: 0, px: p.x, py: p.y, ahead: 0, post: 0, wing: 1, still: 0,
      hover: ['dive','dash','track','swoop'].includes(spec.movement) ? .9 : 0, lift: 0, side: 1, damage: attack * spec.power,
      field: false, flank: -1, movedAt: -1, lastShot: -SHOT_GAP, blink: null, finish: null, progress: 0};
    companion.lift = companion.hover;
    follow(companion, p);
    live.push(companion);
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

  // Ally ownership suppresses hero-on-hit passives. r118Splash marks this as
  // an already-resolved AoE so R118 won't expand it into a second splash.
  const sourceOf = v => ({kind: 'spirit-beast', spiritBeast: true, owner: 'ally', ally: true, friendly: true,
    sourceHero: v.id, casterHero: v.hero, r118Splash: true, attackId: 'spirit:' + v.serial});
  // R1811b: the healed amount rises from the hero, and the finisher adds the game's own healing sigil at the feet.
  function showHeal(v, healed) {
    const p = v.owner;
    try {
      if (healed >= .5 && typeof floatText === 'function') floatText('+' + Math.round(healed), p.x, p.y, '#ffe3a6');
      if (v.finisher && healed > 0 && typeof fx === 'function' && typeof VFX === 'object' && VFX?.heal)
        fx('sigil', p.x, p.y, {asset: VFX.heal, size: 1.7, life: .8});
    } catch (_) { /* The heal itself never depends on its art. */ }
  }
  function impact(v, core) {
    v.phase = 'impact'; v.progress = 0; v.age = 0; v.lift = 0; v.target = core;
    stats.impacts++;
    const source = sourceOf(v);
    let hits = 0;
    function strike(e) {
      const before = e.hp;
      const amount = v.damage * (e === core ? v.spec.core : 1);
      const ok = hitEnemy(e, amount, source);
      if (ok === false || !(e.hp < before)) return;
      hits++; stats.damagingHits++;
      if (v.hero === 'seoha' && e.hp > 0) {
        // R1811b: the existing broken-clock status icon over the enemy shows the slow while it lasts.
        try { window.__STORYWORLD_DOTS_STATUS_R1153__?.mark?.(e, 'warp', v.slow); } catch (_) { /* optional art */ }
        e.r75ArveliaSlowUntil = Math.max(e.r75ArveliaSlowUntil || 0, now() + v.slow);
      }
    }
    dealing = true;
    try {
      if (core) strike(core);
      for (const e of v.scene.enemies) {
        if (hits >= MAX_TARGETS || scene() !== v.scene || current() !== v.owner || paused()) break;
        if (e === core || !enemy(e)) continue;
        const reach = v.radius + radius(e);
        if ((hitX(e) - v.x) ** 2 + (hitY(e) - v.y) ** 2 <= reach * reach && clear(v, e)) strike(e);
      }
      if (hits && v.hero === 'michaela' && scene() === v.scene && current() === v.owner && v.owner.hp > 0 && typeof maxHP === 'function') {
        const max = maxHP();
        if (Number.isFinite(max) && max > v.owner.hp) {
          const before = v.owner.hp;
          v.owner.hp = Math.min(max, before + Math.min(max * .025 * v.share, v.damage * .16));
          showHeal(v, v.owner.hp - before);
        }
      }
    } finally { dealing = false; }
    // A single audible contact even when all eight targets take damage.
    if (hits && scene() === v.scene && current() === v.owner && v.owner.hp > 0) cue(v.hero, 'hit');
  }
  function advance(v, dt) {
    v.age += dt;
    if (v.phase === 'impact') {
      v.progress = Math.min(1, v.age / (v.finisher ? FINISH_GLOW : AFTERGLOW));
      return v.progress < 1;
    }
    if (v.age <= WINDUP) return true;
    const travel = Math.min(dt, v.age - WINDUP);
    const step = Math.min(v.range - v.distance, v.speed * travel);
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
  // ── The finisher: gather, strike with the body itself, then fade out where it ends ──
  function beginFinish(c) {
    const move = finishers[c.id];
    if (move.behind) {
      const at = spot(c, c.target, c.side);
      if (at) { c.finish = {hidden: at}; }
    }
    c.finish = {move, stage: 'wind', t: 0, u: 0, from: c.lift, pulses: 0, struck: new Set(), ...c.finish};
    c.phase = 'finish';
    c.blink = null;
    stats.finishers++;
    cue(c.hero, 'launch');
  }
  function pulse(c) {
    const f = c.finish, core = enemy(c.target) && c.scene.enemies.includes(c.target) &&
      Math.hypot(hitX(c.target) - f.hx, hitY(c.target) - f.hy) < 2.5 ? c.target : null;
    if (core) { f.hx = hitX(core); f.hy = hitY(core); }
    const share = FINISH_SHARE / f.move.pulses;
    const v = {serial: ++serial, hero: c.hero, id: c.id, name: c.name, spec: c.spec, finisher: true, x: f.hx, y: f.hy,
      dx: c.dx, dy: c.dy, radius: c.spec.radius * f.move.reach, damage: c.damage * share, share, slow: f.move.slow,
      owner: c.owner, scene: c.scene};
    f.pulses++;
    // Drawn over the beast's own body. Only the newest burst of a volley may cover the struck bodies.
    if (f.burst) f.burst.stale = true;
    f.burst = v;
    live.push(v);
    impact(v, core);
    if (f.pulses === 1) for (const e of c.scene.enemies)
      if (positioned(e) && (hitX(e) - v.x) ** 2 + (hitY(e) - v.y) ** 2 <= (v.radius + radius(e)) ** 2) f.struck.add(e);
  }
  // A charge that goes through its target also strikes the bodies it passes, once each.
  function sweep(c, x, y) {
    const f = c.finish, v = {serial: ++serial, hero: c.hero, id: c.id}, source = sourceOf(v);
    for (const e of [...c.scene.enemies]) {
      if (f.struck.size >= MAX_TARGETS || companion !== c || scene() !== c.scene) return;
      if (f.struck.has(e) || !enemy(e) || segmentContact152(hitX(e), hitY(e), radius(e) + .5, c.x, c.y, x, y) == null) continue;
      f.struck.add(e);
      const before = e.hp;
      dealing = true;
      try { hitEnemy(e, c.damage * FINISH_SHARE, source); } finally { dealing = false; }
      if (e.hp < before) stats.damagingHits++;
    }
  }
  function stepFinish(c, dt) {
    const f = c.finish, move = f.move;
    f.t += dt;
    if (f.stage === 'wind') {
      if (!standing(c.target, c.scene)) c.target = seek(c, c.owner) || c.target;
      f.u = Math.min(1, f.t / move.wind);
      c.lift = f.from + (move.arc ? 0 : Math.max(0, move.rise - f.from)) * (1 - (1 - f.u) ** 2);
      if (standing(c.target, c.scene)) face(c, c.target);
      if (f.hidden && f.u >= .55) {
        // The chameleon is gone by now. It comes back at the enemy's other side.
        c.x = f.hidden.x; c.y = f.hidden.y; f.hidden = null;
        if (standing(c.target, c.scene)) face(c, c.target);
      }
      if (f.u < 1) return true;
      Object.assign(f, {stage: 'dash', t: 0, u: 0, sx: c.x, sy: c.y, sl: c.lift, hx: hitX(c.target), hy: hitY(c.target), edge: radius(c.target) + .22});
      return true;
    }
    if (f.stage === 'dash') {
      if (standing(c.target, c.scene) && Math.hypot(hitX(c.target) - f.hx, hitY(c.target) - f.hy) < 1.5) { f.hx = hitX(c.target); f.hy = hitY(c.target); }
      f.u = Math.min(1, f.t / move.dash);
      const dx = f.hx - f.sx, dy = f.hy - f.sy, d = Math.hypot(dx, dy) || 1, go = Math.max(0, d - f.edge) * f.u ** (move.arc ? 1 : 1.6);
      c.dx = dx / d; c.dy = dy / d;
      c.x = f.sx + c.dx * go; c.y = f.sy + c.dy * go;
      c.lift = f.sl * (1 - f.u ** 2) + (move.arc ? move.rise * Math.abs(Math.sin(Math.PI * move.arc * f.u)) : 0);
      if (f.u < 1) return true;
      c.blink = {at: c.age, x: f.sx, y: f.sy, lift: f.sl, tx: c.x, ty: c.y};
      if (move.through) {
        const far = f.edge * 2 + move.through, wall = terrainContact153(c.x, c.y, c.x + c.dx * far, c.y + c.dy * far, .22, c.scene);
        f.far = far * (wall == null ? 1 : cap(wall - .06, 0, 1));
      }
      Object.assign(f, {stage: 'strike', t: 0, u: 0, sx: c.x, sy: c.y});
      pulse(c);
      return companion === c;
    }
    if (f.stage === 'strike') {
      while (f.pulses < move.pulses && f.t + 1e-8 >= f.pulses * move.every) { pulse(c); if (companion !== c) return false; }
      const hop = move.arc === 1 && f.pulses < move.pulses ? Math.sin(Math.PI * (f.t % move.every) / move.every) : 0;
      c.lift = move.arc ? move.rise * .55 * Math.max(0, hop) : c.lift * Math.exp(-dt * 6);
      if (move.through) {
        const u = Math.min(1, f.t / .3), x = f.sx + c.dx * f.far * (1 - (1 - u) ** 2), y = f.sy + c.dy * f.far * (1 - (1 - u) ** 2);
        sweep(c, x, y);
        c.x = x; c.y = y;
        if (u < 1) return companion === c;
      } else if (f.pulses < move.pulses) return true;
      Object.assign(f, {stage: 'leave', t: 0, u: 0});
      return companion === c;
    }
    f.u = Math.min(1, f.t / FADE);
    return f.u < 1;
  }
  // One step of the visit. Returns false when the beast is gone.
  function visit(c, p, dt) {
    if (c.phase === 'finish') return stepFinish(c, dt);
    c.progress = Math.min(1, c.age / LIFETIME);
    const t = c.age + 1e-8;
    if (t < ARRIVE) { follow(c, p, dt); return true; }
    if (enemy(c.target) && c.scene.enemies.includes(c.target)) c.guardAt = null;
    else if (standing(c.target, c.scene) && t - (c.guardAt ??= c.age) < GUARD) { /* a brief guard: wait beside it */ }
    else c.target = null;
    if (c.target && (c.target.x - p.x) ** 2 + (c.target.y - p.y) ** 2 > LEASH * LEASH) c.target = null;
    if (!c.target && t < LATEST && t >= (c.seekAt || 0)) { c.seekAt = c.age + .12; c.target = seek(c, p); if (c.target) { c.guardAt = null; c.flank = -1; } }
    if (!c.target) {
      if (!c.field) follow(c, p, dt);
      else if (t - (c.lostAt ??= c.age) >= LOST) {
        // Nothing left to fight: return to the hero and wait there.
        const {x, y} = c;
        c.field = false; c.lostAt = null;
        follow(c, p);
        const bx = c.x, by = c.y; c.x = x; c.y = y;
        blink(c, bx, by);
      }
      return t < LIFETIME;
    }
    c.lostAt = null;
    const last = c.sent >= VOLLEY.length || t >= FINISH - SHOT_GAP;
    const due = last ? FINISH : Math.max(VOLLEY[c.sent], c.lastShot + SHOT_GAP);
    if (c.flank !== c.sent && t >= Math.min(due - LEAD, c.field && c.flank >= 0 ? Infinity : 0) && t - c.movedAt >= BLINK_GAP) approach(c, c.side);
    else if (c.field) hold(c, dt);
    else follow(c, p, dt);
    if (enemy(c.target) && t >= due && t - c.movedAt >= LEAD) {
      if (last) beginFinish(c); else launch(c);
    }
    return t < LIFETIME;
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
    const stays = visit(c, p, step);
    if (scene() !== r || current() !== p || !(p.hp > 0)) { reset(); return; }
    if (companion === c && !stays) {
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
  // R3280: the full-3D tower runs its own fight and reads these numbers and voices from here.
  const rule = Object.freeze({CHANCE, COOLDOWN, WINDUP, AFTERGLOW, FINISH_GLOW, LIFETIME, ARRIVE, VOLLEY: Object.freeze([...VOLLEY]),
    FINISH, SHOT_SHARE, FINISH_SHARE, LEAD, SHOT_GAP, BLINK_GAP, LOST, FADE, LATEST});
  window.SpiritBeastPassive = Object.freeze({catalog, finishers, rule, cue, heroId, mode, unlockLevel, eligibleId, description,
    actionKey, isLocal, /* R3421: 보스 스킬도 같은 뜻의 '손으로 친 한 번'으로 센다 */ onHit, tick, visuals, inspect: () => ({...stats, active: live.length, readyAt})});
  // Guarded like R1153: legacy CPU harnesses load overlays without the post-hook registry.
  const hooks = window.__STORYWORLD_POST_HOOKS__;
  if (hooks && typeof hooks.register === 'function')
    hooks.register('spiritBeast', {tick, restoreSave(_raw, ok) { if (ok !== false) reset(); }},
      error => console.error('Spirit beast passive', error));
})();

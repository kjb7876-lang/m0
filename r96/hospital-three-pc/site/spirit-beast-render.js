// Drawn inside the game's world pass, after native effects. Combat owns every position and timer.
(() => {
  'use strict';
  if (window.SpiritBeastRender) return;

  // The sheet is four 256px actor cells above four authored contact cells.
  const looks = {
    phoenix:       { accent: '#f4a05d', size: 2.30, flying: true },
    goshawk:       { accent: '#cfbea0', size: 2.10, flying: true },
    drone:         { accent: '#79c9f1', size: 1.86 },
    'dart-frog':   { accent: '#76dab6', size: 1.82 },
    lamb:          { accent: '#e6d9a9', size: 1.90 },
    mammoth:       { accent: '#c29be7', size: 2.52 },
    'clock-rabbit':{ accent: '#b5e4fb', size: 1.94 },
    tiger:         { accent: '#f26080', size: 2.20 },
    chameleon:     { accent: '#ab5267', size: 1.96 },
    thunderbird:   { accent: '#ff695d', size: 2.32, flying: true }
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // The third frame is the downstroke, the fourth folds the wing for recovery.
  const wing = [0, 1, 2, 2, 3, 1], stride = [0, 1, 2, 3, 2, 1];
  const sheets = new Map();
  const casts = new WeakMap();
  const BLINK_FADE = .36;
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let cutin = null;

  function ready(id) {
    return sheets.get(id)?.ready === true;
  }

  function needsPreload(id) {
    if (!Object.hasOwn(looks, id)) return false;
    const sheet = sheets.get(id);
    return !sheet || (sheet.retryAt > 0 && performance.now() >= sheet.retryAt);
  }

  function preload(id) {
    if (!Object.hasOwn(looks, id)) return Promise.resolve(false);
    const cached = sheets.get(id);
    if (cached && !needsPreload(id)) {
      sheets.delete(id);
      sheets.set(id, cached);
      return cached.promise;
    }
    const path = 'assets/spirit-beasts/' + id + '.webp';
    const image = new Image();
    image.decoding = 'async';
    if (location.protocol !== 'file:') image.crossOrigin = 'anonymous';
    const sheet = { path, image, ready: false, retryAt: 0 };
    // One sheet for the selected form and one for its departing cast. No pixel readbacks.
    sheets.delete(id);
    if (sheets.size >= 2) sheets.delete(sheets.keys().next().value);
    sheets.set(id, sheet);
    sheet.promise = new Promise(resolve => {
      const done = ok => {
        image.onload = image.onerror = null;
        sheet.ready = ok && image.naturalWidth === 1024 && image.naturalHeight === 512;
        if (!sheet.ready) sheet.retryAt = performance.now() + 5000;
        resolve(sheet.ready);
      };
      image.onerror = () => done(false);
      image.onload = () => {
        if (image.decode) image.decode().then(() => done(true), () => done(false));
        else done(true);
      };
      image.src = typeof urlFor === 'function' ? urlFor(path) : path;
    });
    return sheet.promise;
  }

  function panel() {
    if (cutin) return cutin;
    const host = document.getElementById('stage');
    if (!host) return null;
    const style = document.createElement('style');
    style.textContent = `
      #spirit-beast-cutin {position:absolute;z-index:3;top:44%;left:max(6px,env(safe-area-inset-left));width:clamp(134px,29%,232px);max-width:40%;height:clamp(43px,9vh,70px);display:flex;align-items:center;gap:4px;padding-right:10px;box-sizing:border-box;overflow:hidden;pointer-events:none;user-select:none;opacity:0;visibility:hidden;border-left:2px solid var(--beast-accent);background:linear-gradient(100deg,rgba(12,15,23,.92) 0%,rgba(17,18,27,.88) 60%,rgba(17,18,27,0) 100%);color:#fff6e9;}
      #spirit-beast-cutin[data-on] {visibility:visible;animation:spirit-beast-arrive .64s both;}
      #spirit-beast-cutin[data-lite][data-on] {animation:spirit-beast-fade .52s both;}
      #spirit-beast-cutin canvas {position:static;flex:none;display:block;width:37%;height:100%;pointer-events:none;}
      #spirit-beast-cutin span {display:grid;min-width:0;line-height:1.1;}
      #spirit-beast-cutin small {font-size:clamp(9px,1.4vh,12px);font-weight:600;color:var(--beast-accent);}
      #spirit-beast-cutin b {font-size:clamp(12px,2.3vh,19px);line-height:1.14;margin-top:2px;word-break:keep-all;}
      @keyframes spirit-beast-arrive {0%{opacity:0;transform:translateX(-12px)}16%,74%{opacity:1;transform:none}100%{opacity:0;transform:translateX(4px)}}
      @keyframes spirit-beast-fade {0%{opacity:0}18%,73%{opacity:1}100%{opacity:0}}
      @media(prefers-reduced-motion:reduce){#spirit-beast-cutin[data-on]{animation-name:spirit-beast-fade}}
    `;
    document.head.appendChild(style);
    const el = document.createElement('div');
    el.id = 'spirit-beast-cutin';
    el.setAttribute('aria-hidden', 'true');
    const portrait = document.createElement('canvas');
    portrait.width = 150;
    portrait.height = 100;
    const copy = document.createElement('span');
    const heading = document.createElement('small');
    heading.textContent = '영물 소환';
    const name = document.createElement('b');
    copy.append(heading, name);
    el.append(portrait, copy);
    host.appendChild(el);
    cutin = { el, portrait, name };
    el.addEventListener('animationend', () => el.removeAttribute('data-on'));
    return cutin;
  }

  function showCutin(cast, sheet, lite) {
    const ui = panel();
    if (!ui) return;
    const g = ui.portrait.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, 150, 100);
    // A close crop of the first right-facing action frame leaves the face and upper body visible.
    g.drawImage(sheet.image, 59, 37, 192, 128, 0, 0, 150, 100);
    ui.el.style.setProperty('--beast-accent', looks[cast.id].accent);
    ui.name.textContent = cast.name;
    ui.el.dataset.beast = cast.id;
    ui.el.toggleAttribute('data-lite', lite);
    // Overlapping procs replace the same small card without forcing synchronous layout.
    ui.el.getAnimations?.().forEach(animation => { animation.currentTime = 0; });
    ui.el.setAttribute('data-on', '');
  }

  function contactOffset(cast, unit) {
    const e = cast.target;
    // The struck body is already gone: keep the burst at the height where it stood.
    if (!e) return { x: 0, y: -actorHeight() * .45 / unit, worldX: cast.x, worldY: cast.y };
    const hit = project(cast.x, cast.y);
    const body = window.__STORYWORLD_PLAY_R115__?.centreOf?.(e);
    if (body && Number.isFinite(body.cx) && Number.isFinite(body.cy)) {
      return { x: (body.cx - hit.x) / unit, y: (body.cy - hit.y) / unit, worldX: e.x, worldY: e.y };
    }
    // Some native 3D actors never draw a measurable legacy sprite.
    const foot = project(e.x, e.y);
    const scale = e.combatProfile?.spriteRect?.height || (e.boss ? 2.05 : 1);
    const height = actorHeight() * scale * (e.defScale || 1) * .48 + (e.visualLiftPx || 0);
    return { x: (foot.x - hit.x) / unit, y: (foot.y - hit.y - height) / unit, worldX: e.x, worldY: e.y };
  }

  // R1811: a blink leaves the beast's own fading silhouettes along its path, oldest first, and one
  // authored contact spark where it lands. No line or ring drawn by code.
  function paintBlink(cast, sheet, size, flip, unit, tower, plain) {
    const b = cast.blink, age = cast.age - b.at;
    if (!(age >= 0 && age < BLINK_FADE)) return;
    const from = project(b.x, b.y), to = project(b.tx, b.ty);
    const rise = (b.lift || 0) * unit * Math.sqrt(3) / 2, body = size * (cast.phase === 'companion' ? .32 / .56 - .22 : .32);
    const back = to.x < from.x - .5 ? true : to.x > from.x + .5 ? false : flip;
    const near = cast.phase === 'finish', count = plain ? 1 : near ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const k = i / (near ? 2 : 3), life = clamp(1 - (age - k * .1) / (BLINK_FADE - .12), 0, 1);
      if (life <= 0) continue;
      const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k - rise * (1 - k) - (cast.lift || 0) * unit * Math.sqrt(3) / 2 * k - body;
      stamp(sheet, cast.serial + ':echo' + i, tower, b.x + (b.tx - b.x) * k, b.y + (b.ty - b.y) * k, x, y, size, back, 2, 0, (near ? .3 : .42) * life, plain ? 1 : 1 + .16 * (1 - life));
    }
    if (age < .2 && cast.phase === 'companion') {
      const s = size * .8;
      stamp(sheet, cast.serial + ':land', tower, b.tx, b.ty, to.x, to.y - (cast.lift || 0) * unit * Math.sqrt(3) / 2 - body, s, false,
        age < .07 ? 0 : 1, 256, .5 * (1 - age / .2), 1);
    }
  }
  function stamp(sheet, key, tower, wx, wy, x, y, size, flip, frame, row, alpha, stretch) {
    if (size <= 0 || alpha <= .01 || (!tower && (x < -size || x > W + size || y < -size || y > H + size))) return;
    const drawSprite = () => {
      ctx.save();
      try {
        ctx.translate(x, y);
        ctx.scale(flip ? -stretch : stretch, 1);
        ctx.globalAlpha = alpha;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(sheet.image, frame * 256, row, 256, 256, -size / 2, -size / 2, size, size);
      } finally { ctx.restore(); }
    };
    if (typeof ctx.scope === 'function') ctx.scope({ id: 'spirit-beast:' + key, kind: tower ? 'effect' : 'spirit-beast',
      r350: !!tower, r1369edge: !!tower, x: wx, y: wy, sourcePath: sheet.path, groundAligned: false }, drawSprite);
    else drawSprite();
  }

  function paint(cast, state, sheet, reduced, lite) {
    const { x, y, id } = cast;
    const look = looks[id];
    const u = clamp(cast.progress, 0, 1);
    const impact = cast.phase === 'impact';
    const tower = cast.scene?.towerInfoR1431 && !cast.scene.tower2dR1431;
    const ground = project(x, y);
    const unit = TILE * Math.SQRT2 * zoom;
    let cx = ground.x;
    let cy = ground.y;
    let size, angle = 0, flip = false, frame, opacity = 1;

    if (impact) {
      // Keep the image-centre offset at contact; later enemy motion must not move an area hit.
      if (!state.contact) state.contact = contactOffset(cast, unit);
      cx += state.contact.x * unit;
      cy += state.contact.y * unit;
      size = Math.min(cast.radius * 2 * unit / .85, Math.min(W, H) * .68);
      frame = Math.min(3, Math.floor(u * 4));
      const hitLevel = window.__STORYWORLD_HIT_TRANSLUCENT_R1271__?.level?.() ?? .4;
      // R1369: first 0.1s of a hit <= 0.6, afterwards <= 0.3 over bodies.
      const cap = (Number.isFinite(cast.age) ? cast.age : u * .46) < .1 ? .6 : .3;
      opacity = Math.min(1, (1 - u) / .24) * Math.min(cap, clamp(.28 + .8 * hitLevel, .35, .85)) * (lite ? .93 : 1);
    } else {
      const toward = project(x + cast.dx, y + cast.dy);
      let vx = toward.x - ground.x;
      let vy = toward.y - ground.y;
      // Tower billboards face its freely rotating camera; get the heading in those camera axes.
      if (tower) {
        const m = window.__STORYWORLD_PHASE1__?.controller?.state?.three?.camera?.matrixWorldInverse?.elements;
        if (m) {
          vx = m[0] * cast.dx + m[8] * cast.dy;
          vy = -(m[1] * cast.dx + m[9] * cast.dy);
        }
      }
      flip = vx < -.01;
      if (look.flying && !reduced) angle = clamp(Math.atan2(vy, Math.abs(vx)), -.42, .42);
      size = Math.min(actorHeight() * look.size, Math.min(W, H) * .53);
      // The orthographic engine maps vertical world distance with cos(30°).
      cy -= (cast.lift || 0) * unit * Math.sqrt(3) / 2 + size * .32;
      const blink = cast.blink, moved = blink ? cast.age - blink.at : Infinity;
      if (cast.phase === 'finish') {
        // R1811: the body itself strikes. It swells to the echo's full size, leaps, then fades where it ends.
        const f = cast.finish, wind = f.stage === 'wind', dash = f.stage === 'dash', leave = f.stage === 'leave';
        const grow = wind ? 1 - (1 - f.u) ** 2 : 1;
        cy += (1 - grow) * size * .56 * .22;
        size *= .56 + .44 * grow;
        frame = wind ? (f.u < .5 ? 0 : 1) : dash ? 2 : 3;
        if (!reduced) {
          if (dash && f.move.rise > 1 && !f.move.arc) angle = .55;
          else if (wind) angle = -.14 * grow;
          else if (!dash) angle = 0;
        } else angle = 0;
        opacity = leave ? .94 * (1 - f.u) : .94;
        if (wind && f.move.behind) opacity *= clamp(f.u < .55 ? 1 - f.u / .45 : (f.u - .6) / .3, 0, 1);
      } else if (cast.phase === 'companion') {
        size *= .56;
        cy += size * .22;
        // Keep a readable silhouette in reduced motion, without banking or looping in space.
        const drone = id === 'drone', airborne = look.flying || drone;
        const cycle = look.flying ? wing : stride;
        const rate = reduced ? 4 : drone ? 9 : look.flying ? 12 : 7;
        const phase = cast.age * rate;
        frame = cycle[Math.floor(phase) % cycle.length];
        angle = 0;
        if (!reduced) {
          const beat = phase * Math.PI / 3;
          const push = clamp(1 - (cast.age - cast.lastShot) / .32, 0, 1);
          if (airborne) {
            const glide = cast.age * (drone ? 3.4 : 2.8);
            cy -= size * (.074 * Math.sin(glide) - (drone ? 0 : .035 * Math.cos(beat)));
            cx += size * .07 * Math.sin(glide * .8);
            angle = .065 * Math.sin(glide) - .10 * push;
          } else {
            cy -= size * .027 * Math.abs(Math.sin(beat));
          }
          cx += (flip ? -1 : 1) * size * .085 * Math.sin(Math.PI * push);
        }
        opacity = .94 * Math.min(1, cast.age / .16, (1-u) * 18);
        if (moved < .12) opacity *= clamp(moved / .12, 0, 1);
      } else {
        frame = Math.min(3, Math.floor(u * 4));
        opacity = .53;
      }
    }
    if (state.readyAt !== null) opacity *= clamp((time - state.readyAt) / .09, 0, 1);
    // The echoes a blink leaves behind go under the arriving body.
    if (!impact && cast.blink) paintBlink(cast, sheet, size, flip, unit, tower, reduced || lite);
    if (size <= 0 || (!tower && (cx < -size || cx > W + size || cy < -size || cy > H + size))) return;
    const drawSprite = () => {
      ctx.save();
      try {
        ctx.translate(cx, cy);
        if (flip) ctx.scale(-1, 1);
        if (angle) ctx.rotate(angle);
        ctx.globalAlpha = opacity;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(sheet.image, frame * 256, impact ? 256 : 0, 256, 256, -size / 2, -size / 2, size, size);
      } finally { ctx.restore(); }
    };
    if (typeof ctx.scope === 'function') {
      // In a rotated tower view the body plane must be rooted at the struck actor, not its collision edge.
      // Three's general effect passes each dim overlapping billboards. This actor has one
      // authored opacity curve. The tower requires 'effect' to pick its air billboard,
      // with the existing "already handled" markers for visibility and hit opacity.
      ctx.scope({ id: 'spirit-beast:' + cast.serial + ':' + cast.phase, kind: tower ? 'effect' : 'spirit-beast',
        r350: !!tower, r1369edge: !!tower,
        x: impact ? state.contact.worldX : x, y: impact ? state.contact.worldY : y,
        sourcePath: sheet.path, groundAligned: false }, drawSprite);
    } else drawSprite();
  }

  function draw() {
    const list = window.SpiritBeastPassive?.visuals();
    if (!list?.length || modal || loading || !started) {
      if (cutin?.el.hasAttribute('data-on')) cutin.el.removeAttribute('data-on');
      return;
    }
    const reduced = !!(settings.reducedMotion || motionQuery?.matches);
    const lite = reduced || settings.lowFx || window.__STORYWORLD_PERF7_R1043__?.step?.() <= 2;

    for (let i = 0; i < list.length; i++) {
      const cast = list[i];
      const sheet = sheets.get(cast.id);
      let state = casts.get(cast);
      if (!state) {
        state = { contact: null, presented: false, readyAt: null, waiting: false };
        casts.set(cast, state);
      }
      if (!sheet?.ready) {
        state.waiting = true;
        continue;
      }
      if (state.waiting) {
        state.readyAt = time;
        state.waiting = false;
      }
      if (cast.phase === 'companion' && !state.presented) {
        state.presented = true;
        if (cast.age < .5) showCutin(cast, sheet, lite);
      }
      paint(cast, state, sheet, reduced, lite);
    }
  }

  window.SpiritBeastRender = Object.freeze({ draw, preload, needsPreload, ready });
})();

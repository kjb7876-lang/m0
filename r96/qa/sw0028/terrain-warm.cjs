'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../../client-source/cave-r204.js'), 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));

function game({mobile, coarse, sweep = false}) {
  const requests = [];
  const timers = [];
  class ThreeRenderer { render() {} }
  class Image {
    set src(url) {
      requests.push({url, image: this});
      if (sweep) queueMicrotask(() => this.onload());
    }
  }
  const context = {
    StoryPhase1: {ThreeRenderer}, Image, performance,
    matchMedia: () => ({matches: coarse}),
    localStorage: {getItem() { return null; }},
    setInterval() {},
    setTimeout(fn) { timers.push(fn); }
  };
  if (mobile !== undefined) context.__STORYWORLD_MOBILE_R63__ = {isMobile: () => mobile};
  context.window = context;
  vm.runInNewContext(source, context);
  const renderer = new ThreeRenderer();
  renderer.spatialRoot = {traverse() {}};
  renderer.spatialBuilt = true;
  renderer.sceneGeneration = 0;
  function enter(id) {
    const exploration = {floorCells: [[1, 1]]};
    context.room = {id, layer: 'STORY', exploration};
    renderer.sceneGeneration++;
    renderer.render({zone: id, layer: 'STORY', exploration, commands: []});
  }
  async function idle() {
    while (timers.length) {
      timers.shift()();
      await settle();
    }
  }
  return {requests, idle, enter, renderer};
}

(async () => {
  const desktop = game({mobile: false, coarse: false, sweep: true});
  await desktop.idle();
  const desktopPaths = desktop.requests.map(r => r.url);
  assert.equal(new Set(desktopPaths).size, desktopPaths.length);
  assert.ok(desktopPaths.includes('assets/r99/outdoor/tree-joseon-11.webp'));

  for (const device of [{mobile: true, coarse: false}, {coarse: true}]) {
    const phone = game(device);
    await phone.idle();
    assert.equal(phone.requests.length, 0, 'no world terrain requested at mobile boot');
    phone.enter('dist02');
    const files = phone.requests.map(r => r.url);
    const floor = 'assets/r118/tiles/swampmud.webp';
    const moss = 'assets/r99/outdoor/ground-moss.webp';
    assert.ok(files.includes(floor) && files.includes(moss));
    assert.equal(files.filter(p => p.includes('/tree-dead-')).length, 12);
    assert.ok(!files.some(p => /tree-(living|joseon)/.test(p)));
    phone.enter('dist02');
    assert.equal(phone.requests.length, files.length, 'share in-flight terrain between scene generations');

    phone.requests.find(r => r.url === moss).image.onload();
    phone.requests.find(r => r.url === floor).image.onerror();
    await settle();
    assert.equal(phone.requests.length, files.length, 'a failure does not start automatic retries');
    phone.enter('dist02');
    assert.deepEqual(phone.requests.slice(files.length).map(r => r.url), [floor],
      're-entry retries only the failed file, retaining successful and pending textures');
  }
  console.log('PASS mobile terrain first use, failed texture retry and desktop warm-up (' + desktopPaths.length + ' textures)');
})().catch(error => { console.error(error); process.exitCode = 1; });

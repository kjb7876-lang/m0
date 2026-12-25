// R2173 되풀이 도구: scripts/r96.browser.mjs 를 '한 장면 0.4초' 로 느려진 서버처럼 돌린다. CI 에서는 돌지 않는다.
// 상태 이상을 지운 바로 뒤(다음 장면이 그려지기 전)에 검사가 시간을 .3초 넘기면, 사라짐이 그 뒤에야 시작돼 멈춘 시간에서는 끝나지 않는다.
//   STORYWORLD_URL=http://127.0.0.1:4482/m0/ node r96/qa/r2173/slow-clear.mjs [검사 파일]
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';import {createRequire} from 'node:module';
const file=path.resolve(process.argv[2]||'scripts/r96.browser.mjs'),require=createRequire(import.meta.url);let s=fs.readFileSync(file,'utf8');
const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('자리를 못 찾음: '+a);s=s.replace(a,()=>b);};
const clear="await page.evaluate(()=>{__STORYWORLD_FIELDS_R61__.clear();});";
const slow="await page.evaluate(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(()=>setTimeout(()=>f(performance.now()),400));});await page.waitForTimeout(900);";
const afterFrame="await page.evaluate(()=>new Promise(ok=>{const d=drawHero;drawHero=function(...a){const r=d.apply(this,a);drawHero=d;setTimeout(()=>{__STORYWORLD_FIELDS_R61__.clear();ok();},0);return r;};}));";
swap(clear,slow+afterFrame);swap("import {chromium} from 'playwright';",`import {createRequire} from 'node:module';const {chromium}=createRequire(${JSON.stringify(import.meta.url)})(${JSON.stringify(require.resolve('playwright'))});`);swap('chromiumSandbox:true','chromiumSandbox:false');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'r2173-'));fs.mkdirSync(path.join(dir,'r96'));fs.writeFileSync(path.join(dir,'slow.mjs'),s);
process.exitCode=spawnSync(process.execPath,['slow.mjs'],{cwd:dir,stdio:'inherit',env:process.env}).status??1;

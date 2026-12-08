// R1441 조형물 전후 촬영(헤드리스 소프트웨어 렌더 — 그래픽·GPU 검증 아님). WITH=1 이면 client-source/props-align-r1441.js 를 끼워 넣는다(빌드 전 반복용).
//  사용: OUT=폴더 [WITH=1] node shot.mjs 'samong:S-02:sz115-S02-1@r123:sz115-S02-1:noticeboard:1' 'story:ep1a09@id' ...
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
import {boot,skip,go} from './lib.mjs';
const OUT=process.env.OUT||'/tmp/r1441-shots',WITH=!!process.env.WITH;fs.mkdirSync(OUT,{recursive:true});
const SRC=fs.readFileSync(new URL('../../client-source/props-align-r1441.js',import.meta.url),'utf8');
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const ctxHook=async ctx=>{if(WITH)await ctx.route(/\/index\.html(\?.*)?$|\/m0\/$/,async rt=>{const res=await rt.fetch();let t=await res.text();t=t.replace('<script src="./props-declutter-r1366.js"></script>','<script src="./props-declutter-r1366.js"></script>\n<script>'+SRC.replace(/<\/script>/g,'<\\/script>')+'</script>');rt.fulfill({response:res,body:t});});};
const {p}=await boot(b,{vp:{width:960,height:540},hook:ctxHook});
for(const spec of process.argv.slice(2)){const [tag,pid]=spec.split('@');const [mode,a,bb]=tag.split(':');
 if(mode==='story')await go(p,a);else if(mode==='samong'){await p.evaluate(async([k,z])=>{const i=__STORYWORLD_SAMONG_R103__.episodes.findIndex(e=>e.key===k);await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[a,bb]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);}
 await p.evaluate(()=>{try{player.hp=maxHP();player.invincible=1e9;}catch(_){}for(const e of room.enemies||[])e.spawnState='hidden';});await p.waitForTimeout(1500);
 const info=await p.evaluate(id=>{const q=(room.props||[]).find(x=>x.id===id);if(!q)return null;const o=q.r1441?.from||q;player.x=o.x-2.5;player.y=o.y+2.5;player.visible=false;cam.x=o.x;cam.y=o.y;const near=(room.props||[]).filter(x=>x&&x!==q&&Math.hypot(x.x-q.x,x.y-q.y)<3).map(x=>[x.id,String(x.path||'').split('/').pop(),+x.x.toFixed(2),+x.y.toFixed(2),x.r303Hide||'',x.r1441?.act||'']);return {near,x:q.x,y:q.y,from:q.r1441?.from||null,act:q.r1441?.act||null,hide:q.r303Hide||null,lift:q.visualLiftPx||0,path:q.path};},pid);
 await p.waitForTimeout(1200);const sc=await p.evaluate(id=>{const q=(room.props||[]).find(x=>x.id===id);if(!q)return null;const o=q.r1441?.from||q;const s=project(o.x,o.y);return{x:s.x,y:s.y};},pid);
 const f=OUT+'/'+(tag+'@'+pid).replace(/[^\w.-]/g,'_')+(WITH?'-after':'-before')+'.jpg';await p.screenshot({path:f,quality:80,clip:sc?{x:Math.max(0,Math.min(960-480,sc.x-240)),y:Math.max(0,Math.min(540-330,sc.y-220)),width:480,height:330}:{x:240,y:110,width:480,height:330}});console.log(f,JSON.stringify(info));}
await b.close();

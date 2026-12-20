// R1508d 창 너비가 좁을 때(≤1100) 무한생존 문·둥지 그림이 바닥에 덮여 안 보이던 문제 — 헤드리스 브라우저 검사(소프트웨어 렌더링, GPU·실기기 미검증).
//  원인: 문·둥지는 R266 '배우 먼저' 단계에서 주인(owner) 없이 'scene' 으로 기록됨 → 엔진 CommandScene 이 그 프레임 첫 몸 그림보다 앞선 scene 명령을
//  배경 층(layer 1)에 넣고, 그 위에 바닥 층(layer 2)을 그림. 넓은 창에서는 화면 안의 나무 등 몸 그림이 먼저 나와 우연히 맨 위 층(3)에 들어갔다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/)
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
const LAYERS=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,out={gate:[],nest:[],plate:[],bare:0};if(!r||!r.scene)return out;
 r.scene.traverse(o=>{const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){const s=String(m&&m.map&&m.map.image&&(m.map.image.src||m.map.image.currentSrc)||'');
  if(!o.visible)continue;const ow=o.userData&&o.userData.owner;if(ow&&ow.kind==='r1430label'&&!s)out.plate.push(o.layers.mask);if(ow&&ow.kind==='prop'&&String(ow.id||'').startsWith('r1430:')&&!s)out.bare++;if(s.includes('portal-gold'))out.gate.push(o.layers.mask);else if(s.includes('rift-blood'))out.nest.push(o.layers.mask);}});return out;};
for(const [vw,dx,dy] of [[960,1.6,-1.2],[1024,1.6,-1.2],[1100,1.6,-1.2],[1280,1.6,-1.2],[1280,2.2,0]]){
 const ctx=await b.newContext({viewport:{width:vw,height:Math.round(vw*9/16)}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
 await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="easy"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
 await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
 await p.evaluate(([dx,dy])=>{const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;W.qa.done(7);W.qa.rest(60);const s=W.pure.portalSpot(room.survivalR600.arena,'E');for(let i=0;i<30;i++){player.x=s.x+dx;player.y=s.y+dy;tick(1/30);}},[dx,dy]);
 await p.waitForTimeout(900);const L=await p.evaluate(LAYERS);const tag=vw+'×'+Math.round(vw*9/16)+' (영웅 '+dx+','+dy+')';
 check(L.gate.length>=1,tag+' 문 그림이 장면에 있음 '+JSON.stringify(L.gate));
 check(L.gate.length>=1&&L.gate.every(m=>m!==2),tag+' 문 그림이 배경 층(바닥 밑)에 들어가지 않음 '+JSON.stringify(L.gate));
 check(L.nest.every(m=>m!==2),tag+' 화면 안 둥지 그림도 배경 층에 안 들어감 '+JSON.stringify(L.nest));
 check(L.plate.length>=1&&L.plate.every(m=>m===8),tag+' 이름표 띠가 맨 위 층(넓은 창과 같은 자리) '+JSON.stringify(L.plate));
 check(L.bare===0,tag+' 문·둥지 주인 안에 그림 없는 사각형(문 발치 검은 띠) 없음 '+L.bare);
 check(errs.length===0,tag+' 페이지 오류 없음 '+errs.join(' / '));await ctx.close();}
await b.close();console.log((fails?'FAIL':'PASS')+' R1508d 좁은 창 문·둥지 층 검사 '+(n-fails)+'/'+n);process.exit(fails?1:0);

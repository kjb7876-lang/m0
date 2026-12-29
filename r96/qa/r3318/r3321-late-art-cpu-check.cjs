'use strict';
// R3321 CPU 검사(지은 게임을 헤드리스로 켬): 지역이 열려 놀 수 있게 된 뒤 남은 이펙트 그림이 늦어도 새 여정·불러오기·지역 이동이 바로 끝난다.
// 전에는 그 그림을 다 기다린 뒤에야 끝나서, 그 사이 다음 지역으로 가면 '새 여정을 저장하지 못했습니다'로 시작이 취소됐다.
const {createHarness}=require('../harness.cjs');let n=0,bad=0;const ok=(name,v,d)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',name,v?'':JSON.stringify(d)??'');};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// 엔진이 로딩 화면에서 기다리는 그림만 오고, 나머지는 풀어 줄 때까지 오지 않는다. FAIL=1 이면 풀 때 모두 실패한다
const HOLD=`(()=>{const P=Image.prototype,d=Object.getOwnPropertyDescriptor(P,'src'),held=[];let open=false,fail=false;
 const need=p=>{for(const id of ['hub',zone,__to]){const r=regionById[id];if(!r)continue;if([...r.paths,...(window.__STORYWORLD_WORLD_R74__?.assetPaths(id,layer)||[]),...bossSkillPaths150(id)].some(q=>p.endsWith(cleanPath(q))))return true;}return [...heroPaths(player?.hero||'hwando'),...Object.values(VFX)].some(q=>p.endsWith(cleanPath(q)));};
 window.__to='hub';Object.defineProperty(P,'src',{configurable:true,get:d.get,set(v){if(open||need(String(v))){if(open&&fail){this._src=v;queueMicrotask(()=>{this.onerror?.(Error('늦음'));this.dispatchEvent({type:'error'});});return;}d.set.call(this,v);return;}this._src=v;held.push([this,v]);}});
 window.__needed=()=>{for(let k=held.length-1;k>=0;k--)if(need(String(held[k][1]))){const [i,v]=held.splice(k,1)[0];d.set.call(i,v);}return held.length;};// 먼저 붙잡혔지만 이제 로딩 화면이 기다리는 그림은 온다
 window.__held=()=>held.length;window.__free=f=>{open=true;fail=!!f;for(const [i,v] of held.splice(0))i.src=v;};})()`;
const until=async(h,x,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(h.run(x))return true;await sleep(20);}return false;};
const BEGIN="window.__b='아직';__STORYWORLD_STORY_PROFILE_R54__.begin().then(v=>{__b=v},e=>{__b='오류 '+e.message});0";
const state="JSON.stringify({b:window.__b,m:window.__m,started,loading,zone,room:room?.id,err:__STORYWORLD_STORY_PROFILE_R54__.inspect().error})";
const saved="(()=>{const t=__STORYWORLD_TEST_STORAGE_B1__.store.getItem(normalSaveKeyR73());return t?JSON.parse(t).zone:null;})()";
(async()=>{
 {const h=createHarness();await h.boot();h.run('imageCache.clear()');h.run(HOLD);h.run(BEGIN);
  ok('쉼터가 열린다',await until(h,"started&&!loading&&zone==='hub'"),h.run(state));const held=h.run('__held()');ok('아직 안 온 이펙트 그림이 있다(시험 조건)',held>0,held);
  await sleep(300);ok('그 그림을 기다리지 않고 새 여정 시작이 끝난다',h.run('__b')===true,h.run(state));
  h.run("__to='dist00';window.__m='아직';enterRegion('dist00',null,{layer:'STORY',restore:true,noStory:true}).then(v=>{__m=v},e=>{__m='오류 '+e.message});0");
  for(let k=0;k<20&&h.run('loading');k++){h.run('__needed()');await sleep(50);}ok('이동한 뒤에도 안 온 그림이 있다(시험 조건)',h.run('__held()')>0);
  await until(h,"zone==='dist00'&&!loading");await sleep(300);ok('다음 지역 이동도 바로 끝난다',h.run('__m')===true,h.run(state));
  h.run('__free()');await sleep(500);ok('그림이 온 뒤에도 여정이 이어진다',h.run("started&&!loading&&zone==='dist00'&&player.hp>0&&__b===true"),h.run(state));
  ok('늦은 그림도 끝내 받는다',h.run("[...imageCache.keys()].every(p=>!!readyImage(p))"),h.run("JSON.stringify([...imageCache.keys()].filter(p=>!readyImage(p)).slice(0,5))"));}
 {const h=createHarness();await h.boot();h.run('imageCache.clear()');h.run(HOLD);h.run(BEGIN);await until(h,"started&&!loading&&zone==='hub'");
  h.run("__to='dist00';enterRegion('dist00',null,{layer:'STORY',restore:true,noStory:true});0");await sleep(200);h.run('__free()');await until(h,"zone==='dist00'&&!loading");await sleep(500);
  ok('쉼터가 열리자마자 넘어가도 시작이 취소되지 않는다',h.run("started&&__b===true&&zone==='dist00'"),h.run(state));}
 {const h=createHarness();await h.boot();h.run(BEGIN);await until(h,"__b!=='아직'");ok('그림이 모두 빠를 때도 시작된다',h.run('__b')===true&&h.run(saved)==='hub',h.run(state)+h.run(saved));
  h.run("window.__s=serializeSave();imageCache.clear();0");h.run(HOLD);h.run("window.__l='아직';restoreSave(__s).then(v=>{__l='끝'},e=>{__l='오류 '+e.message});0");
  await until(h,"started&&!loading&&zone==='hub'");await sleep(400);ok('불러오기도 늦은 그림을 기다리지 않는다',h.run('__l')==='끝',h.run('__l'));}
 {const h=createHarness();await h.boot();h.run('imageCache.clear()');h.run(HOLD);h.run(BEGIN);await until(h,"started&&!loading&&zone==='hub'");await sleep(200);h.run('__free(true)');await sleep(500);
  ok('늦은 그림이 끝내 실패해도 여정은 이어진다',h.run('started&&__b===true'),h.run(state));}
 console.log(bad?`R3321 FAIL ${bad}/${n}`:`R3321 ALL PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
process.on('unhandledRejection',e=>{console.log('FAIL 잡히지 않은 오류',String(e?.message||e));bad++;});

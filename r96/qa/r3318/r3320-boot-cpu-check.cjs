'use strict';
// R3320 CPU 검사(지은 게임을 헤드리스로 켬): 첫 화면은 쉼터 그림만 기다리고, 영웅 그림이 늦거나 못 와도 열린다. 지역에 들어갈 때는 로딩 화면을 바로 띄우고 영웅 그림을 기다린다.
const {createHarness}=require('../harness.cjs');let n=0,bad=0;const ok=(name,v,d)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',name,v?'':JSON.stringify(d)??'');};
const wait=(p,ms)=>Promise.race([p.then(()=>'끝',e=>'오류 '+e.message),new Promise(r=>setTimeout(()=>r('기다리는 중'),ms))]);
// 쉼터 그림이 아닌 것은 풀어 줄 때까지 도착하지 않는다
const HOLD=`(()=>{const b=ensureImages;window.__late=[];window.__release=null;const gate=new Promise((yes,no)=>{window.__release=yes;window.__fail=()=>no(Error('그림 없음'));});gate.catch(()=>{});
 ensureImages=function(paths,...a){const hub=new Set((regionById?.hub?.paths||[]).map(cleanPath)),late=paths.filter(Boolean).map(cleanPath).filter(p=>!hub.has(p));__late.push(late.length);return late.length?gate.then(()=>b.call(this,paths,...a)):b.call(this,paths,...a);};})()`;
(async()=>{
 {const h=createHarness();h.run(HOLD);const r=await wait(h.boot(),60000);ok('영웅 그림이 아직 안 와도 첫 화면이 열린다',r==='끝'&&h.run('booted&&!loading')===true,r);
  ok('나머지 그림을 뒤에서 부른다',h.run('__late.some(v=>v>20)'),h.run('JSON.stringify(__late)'));
  h.run("window.__in='밖';enterRegion('dist00',null,{layer:'STORY',restore:true,noStory:true}).then(v=>{window.__in=v;})");await new Promise(r=>setTimeout(r,300));
  ok('지역에 들어갈 때는 영웅 그림을 기다린다',h.run('__in')==='밖'&&h.run('room?.id')!=='dist00',h.run('__in'));
  ok('기다리는 동안 바로 로딩 화면이 떠 있다',h.run('loading')===true,h.run('loading'));
  h.run('__release()');for(let i=0;i<100&&h.run('__in')==='밖';i++)await new Promise(r=>setTimeout(r,100));
  ok('그림이 오면 들어간다',h.run("__in===true&&room.id==='dist00'"),h.run('String(__in)'));ok('들어갔을 때 영웅 그림이 다 와 있다',h.run('heroPaths(player.hero).every(p=>!!readyImage(p))'));}
 {const h=createHarness();h.run(HOLD);h.run('__fail()');const r=await wait(h.boot(),60000);ok('뒤에서 받는 그림이 실패해도 첫 화면은 열린다',r==='끝'&&h.run('booted&&!bootError')===true,r);}
 {const R=[];for(const id of ['dist06','ep1b07','last304']){const h=createHarness();h.run(HOLD);await h.boot();h.run(`enterRegion('${id}',null,{layer:'STORY',restore:true,noStory:true});0`);await new Promise(r=>setTimeout(r,300));R.push([id,h.run('loading')]);}
  ok('다른 지역도 로딩 화면이 바로 뜬다',R.every(v=>v[1]===true),R);}
 console.log(bad?`R3320 FAIL ${bad}/${n}`:`R3320 ALL PASS ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});

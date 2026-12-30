// R3716: 무한생존 휴대폰 시야 좁히기 견주기. 같은 싸움에서 시야(1·0.9·0.85·0.8)와 화면 밖 몹 쉬기(#2029, 있으면)를 번갈아 바꾸며 잰다.
//  SW_URL, SCN=survival:12, VIEW=844x390, CPU=1, NULLGL=1|0(0 = 소프트웨어로 진짜 그리기), WARM, ROUNDS, SHOT=폴더
import fs from 'node:fs';import {open,mean,quant} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on',TOUCH:'1',VIEW:E.VIEW||'844x390'}),{A,cdp}=S;await S.go(E.SCN||'survival:12');await S.pilot();
if(+E.CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+E.CPU});
// HOLD(기본 켬): 몹이 죽지 않게 해서 몰린 순간을 오래 붙잡는다. 네 조건이 같은 무리를 본다
if(E.HOLD!=='0')await A(()=>{setInterval(()=>{for(const e of room?.enemies||[])if(e.hp>0&&!e.boss)e.hp=e.maxHp=1e9;},16);});
await A(async w=>{await __vt.run(w,null,[],1);},+(E.WARM||900));
const info=await A(()=>({coarse:matchMedia('(pointer:coarse)').matches,W,H,zoom,f:__STORYWORLD_VIEW_R217__.factor(),rest:typeof __STORYWORLD_MOB3D_R1410__.rest,en:room.enemies.filter(e=>e.hp>0).length}));console.log(JSON.stringify(info));
// 그리기까지 끝난 시간(fin)은 화면 한 점을 되읽어 잰다. 삼각형 수는 그리기 호출의 인수로 센다
await A(()=>{const P=WebGL2RenderingContext.prototype;window.__tri=0;window.__dr=0;for(const [n,at] of [['drawElements',1],['drawArrays',2]]){const o=P[n];P[n]=function(...a){__tri+=a[at]/3;__dr++;return o.apply(this,a);};}for(const [n,at] of [['drawElementsInstanced',1],['drawArraysInstanced',2]]){const o=P[n];P[n]=function(...a){__tri+=a[at]/3*a[4-(at===2?1:0)];__dr++;return o.apply(this,a);};}});
const RS=(E.REST||'0,1').split(',').map(v=>v==='1'),conds=[1,.9,.85,.8].flatMap(f=>info.rest==='function'?RS.map(r=>[f,r]):[[f,null]]),R=conds.map(()=>[]);
for(let k=0;k<+(E.ROUNDS||10);k++)for(let j=0;j<conds.length;j++){const c=(j+k)%conds.length,[f,rest]=conds[c];
 R[c].push(...await A(async([f,rest])=>{__STORYWORLD_VIEW_R217__.set(f);if(rest!==null)__STORYWORLD_MOB3D_R1410__.rest(rest);await __vt.run(3,null,[],1);const out=[];
  for(let i=0;i<5;i++){const L=[];const T=__STORYWORLD_PHASE1__.controller.state.three,gl=T.renderer.getContext(),px=new Uint8Array(4),pn=__vt.R.pn;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t0=__tri,d0=__dr,a0=pn();await __vt.run(1,null,L,1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const fin=pn()-a0;const live=room.enemies.filter(e=>e.hp>0);let on=0,area=0;for(const e of live){const q=project(e.x,e.y);if(q.x>-30&&q.x<W+30&&q.y>-10&&q.y<H+70)on++;}
   out.push({ms:L[0][0]+L[0][1]+L[0][2],live:live.length,on,d3:__STORYWORLD_MOB3D_R1410__.inspect().shown,calls:__dr-d0,tri:__tri-t0,fin});}return out;},[f,rest]));}
console.log('시야 쉬기 | 평균ms p50 p90 | 산몹 화면몹 3D | 그리기 삼각형k');
conds.forEach(([f,r],c)=>{const L=R[c],m=k=>mean(L.map(x=>x[k]));console.log(f,r,'|',m('ms'),quant(L.map(x=>x.ms),.5),quant(L.map(x=>x.ms),.9),'|',m('live'),m('on'),m('d3'),'|',m('calls'),(m('tri')/1000).toFixed(0),'| 끝까지ms',m('fin'),quant(L.map(x=>x.fin),.5),'| 기준 대비(짝, 가운데값)',...['ms','fin'].map(k=>{const B=R[0],q=[];for(let i=0;i<L.length;i+=5){const s=a=>a.slice(i,i+5).map(x=>x[k]).sort((a,b)=>a-b)[2];q.push(s(L)/s(B));}return quant(q,.5);}));});
if(E.SHOT){fs.mkdirSync(E.SHOT,{recursive:true});await A(()=>{__pfCfg.nullgl=false;});for(const f of [1,.9,.85,.8]){await A(async f=>{__STORYWORLD_VIEW_R217__.set(f);const k=__vt;await k.run(1,null,[],1);},f);await S.shot(E.SHOT+'/view-'+f+'.png');}}
console.log((await S.errs()).slice(0,3));await S.b.close();

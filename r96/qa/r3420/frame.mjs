// R3420 보스 스킬이 한 장면에 드는 계산(ms)에 얼마를 더하는지(헤드리스, 그래픽 비용은 알 수 없음). r1700/lib.mjs 의 가상 시계를 쓴다.
//  SW_URL=… SCN=story:kair03,survival:14,tower3d:30 VIEW=1280x720 TOUCH= node frame.mjs
//  네 가지를 순서를 뒤섞어(라틴 방진 두 번) 60장면씩 번갈아 잰다. 싸움이 길어질수록 느려지는 것이 한쪽에 쏠리지 않게.
//   끔 = 기능 전체 끔, 빈손 = 켬·장착 0, 일곱 = 장착 7(저절로 나감), 가득 = 장착 7에 다섯 시전이 늘 겹침(실제로는 드문 가장 바쁜 때)
import {open,quant,mean} from '../r1700/lib.mjs';
const E=process.env,N=+(E.N||60),WARM=+(E.WARM||150),IDS=[3,16,29,42,55,68,81],K=['끔','빈손','일곱','가득'],ORDER=[0,1,2,3,3,2,1,0,1,0,3,2,2,3,0,1];
const wear=(A,k)=>A(([k,IDS])=>{const B=__STORYWORLD_BOSS_SKILLS_R3420__,P=B.pure,W=__STORYWORLD_BOSS_SKILL_WINDOW_R3422__,test=window.__STORYWORLD_CHEAT777__.active()===true,on=k>1;B.set({on:k>0});W.set({head:k>0});
 if(!test){const S=P.blank();for(const i of IDS){P.add(S,B.data.rows[i].id,2);if(on)P.equip(S,B.uid(S.items.at(-1)));}P.award(S);localStorage.setItem('storyworld.r3420.bossSkills',JSON.stringify(P.pack(S)));const e=new Event('storage');e.key='storyworld.r3420.bossSkills';dispatchEvent(e);}
 else{for(const u of B.store().eq.slice())if(u)B.unequip(u);if(on)for(const i of IDS){const id=B.data.rows[i].id;let it=B.store().items.find(q=>q.id===id);if(!it){B.gain(id,2);it=B.store().items.at(-1);}B.equip(B.uid(it));}}return B.equipped().filter(Boolean).length;},[k,IDS]);
const block=(A,n,k)=>A(async([n,k])=>{const L=[],F=__STORYWORLD_BOSS_SKILL_FIGHT_R3421__,f0=F.inspect();let en=0,live=0;for(let i=0;i<n;i+=6){try{keys.add('attack');player.hp=maxHP();if(k===3)for(let j=0;j<7&&F.casts().length<5;j++)F.cast(j);}catch(_){}await __vt.run(6,null,L,1);en+=(room?.enemies||[]).filter(e=>e.hp>0).length;live+=F.casts().length;}const f1=F.inspect();return {ms:L.map(e=>e[0]+e[1]+e[2]),en:en/(n/6),live:live/(n/6),casts:f1.casts-f0.casts+f1.towerCasts-f0.towerCasts,draws:f1.draws-f0.draws,err:f1.lastError};},[n,k]);
const report=(scn,out,info)=>{const b=mean(out[1].flat());console.log(`## ${scn} ${E.VIEW||'1280x720'} 적 ${info.en.toFixed(0)} | `+K.map((n,k)=>out[k].length?`${n} 평균 ${mean(out[k].flat())} 가운데 ${quant(out[k].flat(),.5)} 95% ${quant(out[k].flat(),.95)}`:'').filter(Boolean).join(' | ')+` ms | 발동 일곱 ${info.casts[2]} 가득 ${info.casts[3]}번, 조각/장면 ${(info.draws[2]/Math.max(1,out[2].flat().length)).toFixed(1)} · ${(info.draws[3]/Math.max(1,out[3].flat().length)).toFixed(1)}${info.err?' | 오류 '+info.err:''}`);
 // 묶음마다 옆 묶음과 견준 차이의 평균과 흔들림
 const m=k=>out[k].map(mean),d=(a,c)=>{const x=m(a),y=m(c),n=Math.min(x.length,y.length),v=x.slice(0,n).map((q,i)=>q-y[i]),av=v.reduce((p,q)=>p+q,0)/n,sd=Math.sqrt(v.reduce((p,q)=>p+(q-av)**2,0)/Math.max(1,n-1));return av.toFixed(2)+'±'+(sd/Math.sqrt(n)).toFixed(2);};if(out[2].length&&out[1].length)console.log(`   차이(ms) 일곱−빈손 ${d(2,1)}${out[3].length?' · 가득−빈손 '+d(3,1):''}${out[0].length?' · 빈손−끔 '+d(1,0):''}`);};
for(const scn of E.SCN.split(',')){const three=/^tower3d/.test(scn),out=[[],[],[],[]],info={casts:[0,0,0,0],draws:[0,0,0,0],en:0,err:null};
 for(const pass of three?[1,2,2,1]:[1]){const S=await open(three?{QUERY:'?tower3d87=1',LS:JSON.stringify({'storyworld.r1487.towerView':'full3d'})}:{}),{A}=S;if(!/^survival/.test(scn))await S.boot();if(three)await wear(A,pass);await S.go(scn);await S.pilot();
  if(three)await A(async()=>{const T=window.__STORYWORLD_TOWER_FULL3D_R1487__;for(let i=0;i<60&&!T.state().active;i++){try{T.enter3d();}catch(_){}await __vt.run(20);}for(const f of [['preset','kb'],['heroInvuln',true],['freezeBoss',true],['heroAt',0,2.2],['bossAt',0,0],['look',0,-.2]])try{T.qa[f[0]](...f.slice(1));}catch(_){}
   /* 늘 뽑히게 해서 가장 바쁜 때를 본다 */Math.random=()=>.01;dispatchEvent(new KeyboardEvent('keydown',{key:'a',code:'KeyA',bubbles:true}));});
  await A(async n=>{await __vt.run(n,null,[],1);},WARM);const plan=three?[pass,pass,pass]:ORDER;
  for(const k of plan){if(!three){await wear(A,k);await A(async()=>{await __vt.run(18,null,[],1);});}const r=await block(A,N,k);out[k].push(r.ms);info.casts[k]+=r.casts;info.draws[k]+=r.draws;info.en+=r.en/(plan.length*(three?4:1));info.err||=r.err;}
  const errs=await S.errs();if(errs.length)console.log('오류',errs.slice(0,3));await S.b.close();}
 report(scn,out,info);}

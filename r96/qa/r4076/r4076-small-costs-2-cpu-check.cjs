#!/usr/bin/env node
'use strict';
// R4076 싸움 중 되풀이 덜기 둘째 묶음 — 답은 옛 방식과 같아야 한다(파일에서 그 부분을 꺼내 옛 식과 견준다).
//  ① 길찾기 상태 열쇠: 없는 상태의 .phase 를 읽어 예외를 던지고 삼키던 것(셈마다 두 번, 하나에 약 .1ms)
//  ② 다른 곳에서 가끔 던지고 삼키던 예외 넷  ③ 시야 밖 풀 덤불을 가지에서 떼어 두기  ④ 방 자료 찾기
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),src=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}},J=v=>JSON.stringify(v),part=(name,f)=>{try{f();}catch(e){ok(false,name+' '+String(e.message||e).slice(0,200));}};
let seed=11;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
const line=(t,re)=>{const m=re.exec(t);if(!m)throw Error('줄 없음 '+re);return m[0];};

part('① 길찾기 상태',()=>{for(const [f,name,g] of [['terrain-nav-r3300.js','G',"(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){caught++;return d;}}"],['path-reuse-r1729.js','get',"(f,d)=>{try{const v=f();return v??d;}catch(_){caught++;return d;}}"]]){
 const make=code=>{const w={},c=vm.createContext({window:w});const api=vm.runInContext('(()=>{let caught=0;const '+name+'='+g+';'+code+'return{stateOf,caught:()=>caught};})()',c);return{w,api};};
 const now=make(line(src(f),/^const stateOf=.*$/m)),was=make("const stateOf=r=>["+name+"(()=>window.__STORYWORLD_WORLD_R74__.generation(),0),"+name+"(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(r).phase,''),"+name+"(()=>window.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state.phase,''),r.engaged?1:0].join(':');");
 const S=[null,{phase:'route'},{phase:undefined},{phase:null},{phase:'boss'},{}];
 for(const a of S)for(const b of S)for(const e of [true,false,undefined]){for(const k of[now,was]){k.w.__STORYWORLD_WORLD_R74__={generation:()=>7};k.w.__STORYWORLD_WORLD_COMBAT_R78__={state:()=>a};k.w.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__={inspect:()=>({state:b})};}
  const x=now.api.stateOf({engaged:e}),y=was.api.stateOf({engaged:e});ok(x===y,'① '+f+' 열쇠가 옛 답과 같다 '+J([a,b,e,x,y]));}
 ok(now.api.caught()===0,'① '+f+' 상태가 없어도 예외를 던지지 않는다 '+now.api.caught()+'번');ok(was.api.caught()>0,'① 옛 식은 던졌다(검사가 뜻이 있는지)');
 for(const k of[now,was])for(const q of Object.keys(k.w))delete k.w[q];ok(now.api.stateOf({})===was.api.stateOf({})&&now.api.stateOf({})==='0:::0','① '+f+' 창구가 없어도 옛 답과 같다');}});

part('② 가끔 던지던 곳',()=>{
 const G="const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){caught++;return d;}};let caught=0;";
 // 첫 안내(R2069) 단계
 {const t=line(src('first-hud-r2069.js'),/ const ph=\(r\.id==='ep1a08'[^\n]*?null\);/),run=(h,w,id)=>vm.runInNewContext('(()=>{'+G+t+'return [ph,caught];})()',{W:{__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__:{inspect:()=>({state:h})},__STORYWORLD_WORLD_COMBAT_R78__:{state:()=>w}},r:{id}});
  for(const id of ['ep1a08','dist00'])for(const h of [null,{phase:'route'}])for(const w of [null,{phase:'boss'}]){const [ph,c]=run(h,w,id),want=(id==='ep1a08'&&h?h.phase:null)||(w?w.phase:null);ok((ph??null)===want,'② 첫 안내 단계 '+J([id,h,w,ph]));ok(c===0,'② 첫 안내: 예외 없음');}}
 // 무한생존 제목(R1430)
 {const t=line(src('survival-wings-r1430.js'),/^const titleNow=.*$/m),run=(st,reg)=>vm.runInNewContext('(()=>{'+G+t+'return [titleNow(),caught];})()',{X:{S:{ids:['z1'],i:0}},window:{__STORYWORLD_SURVIVAL_SAMONG_R1006__:{stage:()=>st}},regionById:reg?{z1:reg}:{}});
  for(const st of [null,undefined,{title:'가'},{}])for(const reg of [null,{title:'나'},{}]){const [v,c]=run(st,reg),want=String(st?.title||reg?.title||'');ok(v===want,'② 제목 '+J([st,reg,v]));ok(c===0,'② 제목: 예외 없음');}}
 // 다시 하기(R3958) 쫓기는 중
 {const t=line(src('death-retry-r3958.js'),/^const chasing=.*$/m),run=(m,s)=>vm.runInNewContext('(()=>{'+G+t+'return [chasing({}),caught];})()',{window:{__STORYWORLD_MOB_RULES_R2680__:{mode:()=>m},__STORYWORLD_PRESS_R1672__:{squadOf:()=>s}}});
  for(const m of [null,'chase','idle'])for(const s of [null,undefined,{awake:true},{awake:false},{}]){const [v,c]=run(m,s);ok(v===(m==='chase'||s?.awake===true),'② 쫓기는 중 '+J([m,s,v]));ok(c===0,'② 쫓기는 중: 예외 없음');}}
 // 조각 줄이기(R1560): lowFx 라는 이름은 온 게임에 없다 → 설정만 본다
 {const t=line(src('hit-juice-r1560.js'),/^const lean=.*$/m),run=(red,low)=>vm.runInNewContext('(()=>{'+G+t+'return [lean(),caught];})()',{reduced:()=>red,settings:{lowFx:low}});
  for(const red of [true,false])for(const low of [true,false,undefined]){const [v,c]=run(red,low);ok(v===(red||!!low),'② 조각 줄이기 '+J([red,low,v]));ok(c===0,'② 조각 줄이기: 예외 없음');}}});

part('③ 시야 밖 풀 덤불',()=>{const t=line(src('cave-r204.js'),/^let sightTick=0;function spriteSight[\s\S]*?\}catch\(e\)\{fail\(e\);\}\}$/m);
 const mk=()=>{const mkG=(name,k)=>{const g={name,children:[]};for(let i=0;i<k;i++)g.children.push({id:i,parent:g,position:{x:rnd()*30,y:0,z:rnd()*30},layers:{mask:4}});return g;};const st={group:{children:[mkG('r204-trees',9),mkG('r212-tufts',60),mkG('r204-floor',3)]}};
  const S={enabled:true,cx:15,cy:15,pointVisible(x,y){return Math.hypot(x-this.cx,y-this.cy)<6;}},errs=[];const f=vm.runInNewContext('(()=>{'+t+';return spriteSight;})()',{window:{__STORYWORLD_SIGHT24__:S},fail:e=>errs.push(e)});return{st,S,f,errs};};
 const k=mk(),[trees,tufts,floor]=k.st.group.children,all=tufts.children.slice(),drawn=()=>tufts.children.filter(s=>s.layers.mask&4).map(s=>s.id),want=()=>all.filter(s=>!k.S.enabled||k.S.pointVisible(s.position.x,s.position.z)).map(s=>s.id),steps=c=>{for(let i=0;i<c;i++)k.f(k.st);};
 steps(12);ok(J(drawn())===J(want()),'③ 그려지는 덤불이 옛 답과 같다(차례까지)');ok(tufts.children.length===want().length&&want().length<all.length,'③ 안 보이는 덤불은 가지에서 떨어져 훑지 않는다 '+tufts.children.length+'/'+all.length);
 for(let j=0;j<40;j++){k.S.cx=rnd()*30;k.S.cy=rnd()*30;steps(12);if(J(drawn())!==J(want())){ok(false,'③ 걸어 다녀도 옛 답과 같다');break;}}ok(J(drawn())===J(want()),'③ 걸어 다닌 뒤에도 옛 답과 같다');
 ok(trees.children.length===9,'③ 나무는 떼지 않는다(숲 R481 이 모든 나무를 본다)');ok(floor.children.length===3,'③ 다른 가지는 그대로');
 ok(all.every(s=>s.parent===tufts),'③ 떨어진 덤불도 제 부모를 안다');k.S.enabled=false;steps(1);ok(J(tufts.children.map(s=>s.id))===J(all.map(s=>s.id))&&drawn().length===all.length,'③ 시야를 끄면 모두 돌아온다');
 k.S.enabled=true;k.S.cx=k.S.cy=500;steps(12);ok(tufts.children.length===0&&drawn().length===0,'③ 하나도 안 보이는 곳');k.S.cx=k.S.cy=15;steps(12);ok(J(drawn())===J(want()),'③ 되돌아오면 다시 보인다');
 const extra={id:99,parent:tufts,position:{x:15,y:0,z:15},layers:{mask:4}};tufts.children.push(extra);all.push(extra);steps(12);ok(drawn().includes(99)&&J(drawn())===J(want()),'③ 나중에 더한 덤불도 잃지 않는다');
 const k2=mk();for(let i=0;i<30;i++)k2.f(k2.st);ok(k2.errs.length===0&&k.errs.length===0,'③ 오류 없음');k.f(null);k.f({});ok(k.errs.length===0,'③ 가지가 없어도 탈 없음');});

part('④ 방 자료 찾기',()=>{const t=src('story-set-r1740.js'),a=line(t,/^const samong=.*$/m)+line(t,/^const zoneOf=.*$/m)+line(t,/^const keyOf=.*$/m)+line(t,/^const specOf=.*$/m);
 const D={zone:{z1:{id:1},dist00:{id:2},dist01:{id:3,any:true},ep:{id:4}}},prefs={on:true};let asks=0;const ctx={D,prefs};const now=vm.runInNewContext('(()=>{'+a+';return specOf;})()',ctx);
 const samong=r=>!!(r?.exploration?.samongR103||r?.samongR103||r?.samongR115||r?.exploration?.type==='r103-samong'),zoneOf=r=>r?.exploration?.samongR115?.zone||r?.samongR115?.zone||r?.exploration?.samongR103?.zone||r?.samongR103?.zone||null,keyOf=r=>samong(r)?zoneOf(r):(r?.id||null);
 const was=r=>{if(!prefs.on||!r?.exploration)return null;const k=keyOf(r),z=k?D.zone[k]:null;if(!z)return null;if(samong(r)||r.exploration.planR1740===k)return z;return z.any&&r.layer==='STORY'?z:null;};
 const ids=['z1','dist00','dist01','ep','no',null,undefined],pick=L=>L[Math.floor(rnd()*L.length)];let same=true,hit=0;
 for(let i=0;i<6000;i++){const z=()=>rnd()<.25?{zone:pick(ids)}:undefined,r=rnd()<.02?null:{id:pick(ids),layer:pick(['STORY','DREAM']),samongR103:z(),samongR115:z(),exploration:rnd()<.05?null:{samongR103:z(),samongR115:z(),type:rnd()<.1?'r103-samong':'x',planR1740:pick(ids)}};prefs.on=rnd()>.03;const w=was(r);if(w)hit++;if(now(r)!==w)same=false;}
 ok(same&&hit>500,'④ 방 6000 개: 옛 답과 같다 (자료가 있는 방 '+hit+')');prefs.on=true;const r={id:'dist00',layer:'STORY',exploration:{planR1740:'dist00',get type(){asks++;return'x';}}};now(r);ok(asks===1,'④ 사몽인지는 한 번만 묻는다 '+asks);});

console.log((bad?'R4076 실패 ':'R4076 통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);

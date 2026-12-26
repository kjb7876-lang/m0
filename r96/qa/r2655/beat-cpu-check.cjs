// R2655 모든 새 3D 보스의 공격 박자(Node, GPU 없음). 사용자 2026-12-26 "보스모션은 조금더개선해야할듯", "모션정밀도 허우적거리는느낌".
//  ① 박자표가 성하다(모델·동작이 있고, 때가 차례대로이며, 닿는 때를 넘지 않는다)
//  ② 게임이 부르는 그대로 공격을 틀어 화면에 서는 손·무기의 자리를 잰다: 치기 직전 .13초 동안 멈추고, .1초 안에 치고, 닿는 때의 자세는 박자표가 없을 때와 같다
//  ③ 준비 시간이 아주 짧거나 길어도, 공격이 끊겨도 자세가 튀지 않는다. 표가 없거나 망가져도 예전 박자로 돈다
'use strict';
const fs=require('fs'),path=require('path');const {stage}=require('../r1590/stage.cjs');
const RT=path.resolve(__dirname,'../../runtime-text');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const dt=1/60,r2=v=>+v.toFixed(3),ON={'storyworld.r1396.mob3d':'on'};
const glb=f=>{const b=fs.readFileSync(f),L=b.readUInt32LE(12);return JSON.parse(b.slice(20,20+L).toString('utf8'));};
const PICK=[['lucifer','루시퍼 · 가면 벗은 초천사','ep1a11'],['balrog','발록 · 지옥의 문지기','dist06'],['swamplord','늪의 뿔악마 군주','dist02'],['violetangel','보라검천사','dist01'],['rootkeeper','뿌리의 문지기','dist00']];
const TAB=process.env.KIDS?process.env.KIDS.split(','):['ruincore','beelzebub','seoyun','ledgerWatcher','wrathEar','rooftopcustodian','signaldevourer','messenger','upper59','gate06','patroller','michaela','personaSeoha','personaMichaela','personaNeon','personaHunter','coreroot'];
(async()=>{
 const base=await stage({kid:'lucifer',room:{id:'ep1a11',layer:'STORY',enemies:[]},storage:ON}),BEAT=base.W.__STORYWORLD_BOSS3D_BEAT_R2655__,KIND=base.api.kinds;ok(!!BEAT,'박자표가 실림');
 // ①
 let rows=0;const used=new Set(Object.values(KIND).map(g=>path.basename(g,'.glb')));
 for(const m in BEAT||{}){const f=path.join(RT,'assets/r1590',m+'.glb');if(!fs.existsSync(f)||!used.has(m)){ok(false,m+': 모델이 있음');continue;}const j=glb(f),X=Object.assign({},...[...(j.scenes||[]),...(j.nodes||[])].map(o=>o.extras?.clips||{})),A=new Set((j.animations||[]).map(a=>a.name));
  for(const c in BEAT[m]){rows++;const b=BEAT[m][c],q=X[c];const fine=A.has(c)&&q?.hit>0&&Array.isArray(b)&&b.length===7&&b.every((v,i)=>Number.isInteger(v)&&v>0&&(i===0||v>=b[i-1]))&&b[6]<=q.hit*1000;if(!fine)ok(false,`${m}.${c}: 박자표`,[b,q?.hit]);}}
 ok(rows>400,'박자표 줄 수',rows);
 // ② ③
 const rowsOf=()=>{const o={};for(const [k,nm,z] of PICK)o[k]=[nm,z];const src=fs.readdirSync(path.join(RT)).filter(f=>/^boss3d-kinds-[a-e]\.js$/.test(f)).map(f=>fs.readFileSync(path.join(RT,f),'utf8')).join('\n');for(const k of TAB){const m=new RegExp("\\b"+k+":\\{name:'([^']+)',(?:[a-z]+:[^,\\[{]+,)*?zone:(\\[[^\\]]*\\]|'[^']+')").exec(src);ok(!!m,k+': 부별 표에 있음');if(m)o[k]=[m[1],/'([^']+)'/.exec(m[2])[1]];}return o;};
 const LIST=rowsOf(),DREAM=/^(patroller|michaela|persona|coreroot)/,HERO={personaSeoha:'seoha',personaMichaela:'michaela',personaNeon:'neon',personaHunter:'hunter'};
 for(const kid in LIST){const [name,zone]=LIST[kid],S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[],...(DREAM.test(kid)?{samongR103:{}}:{})},storage:ON}),P=S.W.player;P.hero=HERO[kid]||'hwando';const e=S.boss({name});P.x=e.x+2;P.y=e.y;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return;}};S.run(40);const L=S.live();if(!L?.A){ok(false,kid+': 뜸');continue;}
  const V=S.T.Vector3,names=Object.keys(L.A.bones).filter(b=>/hand|wpn|weapon|blade|jaw|claw|fist|tip|arm\d|^w[RL]|sword|^M\d/i.test(b)&&!/^(b|s)?rt/.test(b));const snapAt=()=>names.map(b=>{const v=new V().setFromMatrixPosition(L.A.bones[b].matrixWorld);v.x-=L.x;v.z-=L.y;return v;});
  const D=(a,b)=>Math.sqrt(a.reduce((s,v,i)=>s+v.distanceToSquared(b[i]),0)/a.length);
  const swing=(W,num,beat,cut)=>{S.W.__STORYWORLD_BOSS3D_BEAT_R2655__=beat;P.x=e.x+1.3*Math.cos(-Math.PI/4);P.y=e.y+1.3*Math.sin(-Math.PI/4);S.run(110);L.alt=num;const a=e.attack={angle:-Math.PI/4,elapsed:0,windup:W,duration:W+1,castWindup150:W};const o=[];S.run(Math.round((W+.7)/dt),()=>{if(e.attack===a||cut)o.push({t:a.elapsed-W,p:snapAt(),c:L.A.cur?.name,at:L.A.t,act:!!L.act});a.elapsed+=dt;if(cut&&a.elapsed>=cut&&e.attack)e.attack=null;});e.attack=null;S.run(90);return o;};
  const near=(o,t)=>o.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a),way=(o,a,b)=>{let s=0,p=null;for(const q of o)if(q.t>=a&&q.t<=b){if(p)s+=D(p.p,q.p);p=q;}return s;};
  const B0=S.W.__STORYWORLD_BOSS3D_BEAT_R2655__,M=path.basename(KIND[kid],'.glb');
  for(const num of [0,1]){const o=swing(.8,num,B0),old=swing(.8,num,undefined),c=near(o,-.1).c,has=!!B0?.[M]?.[c];if(!has)continue;const tag=`${kid} ${c}`,u=near(o,-.11),h=near(o,0),g=D(u.p,h.p);
   ok(way(o,-.24,-.105)<=Math.max(.22,g*.12),tag+': 치기 직전에 멈춤(m)',[r2(way(o,-.24,-.105)),'예전',r2(way(old,-.24,-.105)),'당긴 거리',r2(g)]);
   {const tot=way(o,-.13,.01);let s=0,a=null,b=null,p=null;for(const q of o)if(q.t>=-.13&&q.t<=.012){if(p){s+=D(p.p,q.p);if(a===null&&s>tot*.1)a=p.t;if(b===null&&s>=tot*.9)b=q.t;}p=q;}ok(b-a<=.101,tag+': .1초 안에 침',r2(b-a));}
   const oh=near(old,0);ok(oh.c!==h.c||Math.abs(oh.at-h.at)<.004&&D(oh.p,h.p)<.06,tag+': 닿는 때의 자세는 그대로',[r2(h.at),r2(oh.at),r2(D(oh.p,h.p))]);
   ok(o.every((q,i)=>!i||!q.act||!o[i-1].act||q.c!==o[i-1].c||q.at>=o[i-1].at-1e-6),tag+': 동작이 거꾸로 가지 않음');}
  for(const W of [.18,.4,2.4]){const o=swing(W,0,B0);ok(o.length>10&&o.every(q=>q.p.every(v=>Number.isFinite(v.x+v.y+v.z)))&&near(o,.02).at>=(L.A.clips.atk1||{m:{hit:0}}).m.hit-.02,`${kid} 준비 ${W}초: 닿는 때에 닿는 자세`,r2(near(o,.02).at));}
  {const o=swing(1,0,B0,.6);let mj=0;for(let i=1;i<o.length;i++)if(o[i].t>-.42)mj=Math.max(mj,D(o[i].p,o[i-1].p));const od=swing(1,0,undefined,.6);let mo=0;for(let i=1;i<od.length;i++)if(od[i].t>-.42)mo=Math.max(mo,D(od[i].p,od[i-1].p));ok(mj<Math.max(.4,mo*1.15),kid+': 준비하다 끊겨도 예전보다 튀지 않음(m/장면)',[r2(mj),r2(mo)]);}
  if(kid==='lucifer')for(const bad of [{},{[M]:{}},{[M]:{atk1S:[1,2]}},{[M]:{atk1S:null}},{[M]:{atk1S:[NaN,2,3,4,5,6,7]}}]){const o=swing(.8,0,bad);ok(o.length>10&&near(o,0).at>.8&&!S.api.inspect().lastError,'망가진 표에서도 예전 박자로 돔',[Object.keys(bad).length,S.api.inspect().lastError]);}
  ok(!S.api.inspect().lastError,kid+': 오류 없음',S.api.inspect().lastError);}
 console.log(`\nR2655 공격 박자: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});

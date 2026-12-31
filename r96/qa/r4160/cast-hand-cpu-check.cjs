// R4176: 보스가 멀리서 힘을 쏠 때(R1210) 몸도 시전 동작을 하고, 힘은 실제로 내민 손에서 맺히는지 잰다(Node, GPU 없음).
//  사용자 2026-12-31 05:22Z "보스랑 몹들 공격할때 집중하는손이랑 다른손으로 공격하는 그런 사소한 부자연스러운 버그는 꼭개선해줘"
//  ① 예고가 시작되면 곧바로 시전 동작으로 들어가고(가만히 서 있지 않고) 터지는 순간이 동작의 닿는 때와 맞는다
//  ② 힘이 맺히는 자리는 그 동작에서 가장 크게 움직인 손(그 손에 무기가 있으면 무기 끝)이고, 화면에서 그 뼈가 그려지는 곳과 같다
//  ③ 예고가 아닐 때, 끊겼을 때, 보스가 아닌 기록에는 예전 그대로다
//  node cast-hand-cpu-check.cjs     ONLY=이름표,…(all = 모두, 약 10분)     LIST=1 이면 보스마다 고른 자리를 적는다
'use strict';
const {stage,modules}=require('../r1590/stage.cjs'),{K}=require('./hands-cpu-check.cjs'),src=require('node:fs').readFileSync(require('../r1590/stage.cjs').SRC,'utf8');
const ZONE=id=>K[id].zone||src.match(new RegExp(`(?:^| |\\{)${id}:\\{name:.*?zone:(\\[[^\\]]*\\]|'[^']*')`,'m'))[1].match(/[\w-]+/)[0];
const SOME=['violetangel','swamplord','bloodhunter','fallencomrade','messenger','balrog','lucifer','beelzebub'],ids=process.env.ONLY==='all'?Object.keys(K):process.env.ONLY?.split(',')||SOME;
/* 꿈속 방에만 나오는 보스는 그 방, 페르소나는 그 영웅일 때 */const fs=require('node:fs'),path=require('node:path'),{ROOT}=require('../r1590/stage.cjs'),SN=Object.fromEntries(['thoughtform-r1462.js','thoughtform-tower-r1463.js'].flatMap(f=>[...fs.readFileSync(path.join(ROOT,'r96/client-source',f),'utf8').matchAll(/\{sn:'[A-Z]+-\d+',zone:'([^']+)'[\s\S]*?name:'([^']+)',dir:/g)].map(m=>[m[2],m[1]])));
const ROOM=id=>{const r=String(K[id].room||'');return {id:[].concat(ZONE(id))[0],layer:'STORY',enemies:[],...(/samongR103/.test(r)?{samongR103:/zone==null|rf\(/.test(r)?{id:'q'}:{id:'q',zone:SN[K[id].name]}}:{})};},HERO=id=>/player\.hero==='(\w+)'/.exec(String(K[id].room||''))?.[1];
let n=0,bad=0;const ok=(v,t,x)=>{n++;if(!v){bad++;console.log('✗',t,x??'');}};
(async()=>{const {T}=await modules();
for(const id of ids){const k=K[id];if(!k){ok(false,id+' 이 보스 표에 없음');continue;}
 for(const [dir,fx,fy] of [['옆',4,-4],['앞',4,4],['등',-4,-4]]){
  const S=await stage({kid:id,room:ROOM(id)}),W=S.W,P=S.r.projection,cam=S.r.camera;let give=null;W.__STORYWORLD_STRIKE_HAND_R4200__={provide:f=>{give=f;}};
  P.width=1200;P.worldToScreen=(x,y)=>{const v=new T.Vector3(x,0,y).project(cam);return{x:(v.x+1)*600,y:(1-v.y)*360};};
  if(HERO(id))W.player.hero=HERO(id);W.player.x=fx;W.player.y=fy;const e=S.boss({name:k.name}),t=`${k.name} ${dir}`;if(!await S.ready(e)){ok(false,t+': 모델이 준비되지 않음');continue;}
  for(let i=0;i<50;i++)S.draw(1/60,e);ok(typeof give==='function',t+': 손 자리를 잇지 않음');if(!give)continue;ok(give(e.id)===null,t+': 서 있을 때는 예전 자리');
  const A=S.live().A;e.r1210={boss:true,kinds:['fire'],mode:'windup',t0:W.time,windup:.9,aim:{x:fx,y:fy,a:Math.atan2(fy,fx)}};const t0=W.time;let early=0,hands=[],hitAt=NaN,far=0,smear=0;const inArm=q=>{const B=S.live().X?.blade?.b;for(let b=A.bones[B];b;b=b.parent)if(b.name===q)return true;return false;};
  for(let i=0;i<72;i++){if(W.time-t0>=.9&&e.r1210.mode==='windup')e.r1210={...e.r1210,mode:W.time-t0<1.15?'fire':null};S.draw(1/60,e);const c=A.cur,el=W.time-t0;if(el<.2&&c?.m.hit>0)early++;if(!(hitAt>0)&&c?.m.hit>0&&A.t>=c.m.hit-1e-3)hitAt=el;
   if(c?.base==='cast'&&S.live().sm?.mesh.visible&&A.gripOf(c).length&&!A.gripOf(c).some(g=>inArm(g.b)))smear++;if(el>.12&&el<.9){const g=give(e.id);hands.push(g);if(g){/* 카드가 놓인 자리에서 뼈를 다시 셈한 값과 견준다 */const L=S.live(),G=A.gripOf(c),q=G.map(z=>{const b=A.bones[z.b];b.updateWorldMatrix(true,false);const v=new T.Vector3(...z.p).applyMatrix4(b.matrixWorld).project(L.cam),u=new T.Vector3(v.x/2,v.y/2,0).applyMatrix4(L.quad.matrixWorld).project(cam);return[(u.x+1)*600,(1-u.y)*360];}),o=P.worldToScreen(e.x,e.y),m=q.reduce((s,p)=>[s[0]+p[0]/q.length,s[1]+p[1]/q.length],[0,0]);far=Math.max(far,Math.hypot(m[0]-o.x-g.x,m[1]-o.y-g.y));}}}
  ok(smear===0,t+': 빈손으로 던지는데 칼에 휘두른 자국',smear);ok(early>=8,t+': 예고가 시작됐는데 가만히 서 있음',early);ok(Math.abs(hitAt-.9)<.07,t+': 터지는 순간과 몸이 어긋남',hitAt);
  /* 손이 없는 몸(기둥·코어)은 예전 자리 그대로 */const any=Object.keys(A.bones).some(b=>/^(hand|hn|ha|hd)[A-Z]$|^(muz|orb|sword|wpn|sp)$/.test(b));ok(any?hands.length>40&&hands.every(g=>g&&Number.isFinite(g.x+g.y)):hands.every(g=>g===null),t+': 손 자리가 비어 있음',hands.filter(g=>!g).length+'/'+hands.length);ok(far<1.5,t+': 그려진 손과 다른 자리',far);
  /* 고른 손이 정말 가장 크게 움직인 손인가: 몸을 따로 움직여 다시 잰다 */
  const H=['handL','handR','handN'].filter(b=>A.bones[b]);
  if(H.length>1){const cl=Object.values(A.clips).filter(z=>z.grip9?.length);for(const z of cl){const at=u=>{A.cur=z;A.off=null;A.extra=null;A.t=u;A.play(z.name,{blend:0,t:u,restart:true});A.off=null;A.update(0,{t:u});const o=S.live().scene.getWorldPosition(new T.Vector3());return [...H,...z.grip9.map(q=>q.b)].map((b,i)=>(i<H.length?S.bone(b):new T.Vector3(...z.grip9[i-H.length].p).applyMatrix4(A.bones[b].matrixWorld)).sub(o));};const a=at(0),b=at(z.m.hit);if(A.cur!==z)continue;const D=a.map((v,i)=>v.distanceTo(b[i])),d=D.slice(0,H.length),top=H[d.indexOf(Math.max(...d))],g=z.grip9.map(q=>q.b),near=g.some((q,i)=>{if(q===top||/* 총구와 떠 있는 구슬은 늘 그 자리 */q==='muz'||q==='orb'||/* 두 손으로 쥐거나 떠 있는 무기: 무기 끝이 손보다 크게 움직임 */!/^hand/.test(q)&&D[H.length+i]>=Math.max(...d))return true;for(let w=A.bones[q];w;w=w.parent)if(w.name===top)return true;return S.bone(q).distanceTo(S.bone(top))<S.live().scale*.35;});ok(near,`${t} ${z.name}: 움직인 손(${top})이 아닌 곳에서 맺힘`,g.join()+' '+d.map(v=>v.toFixed(2)));if(process.env.LIST)console.log(id,z.name,g.join(),H.map((h,i)=>h+' '+d[i].toFixed(2)).join(' '));}}
  /* 되돌림: 끊기면 손 자리도 사라진다 */
  for(let i=0;i<150;i++)S.draw(1/60,e);ok(give(e.id)===null,t+': 끝난 뒤에도 손 자리가 남음');
  e.r1210={boss:false,mode:'windup',t0:W.time,windup:.9,aim:{a:0}};for(let i=0;i<12;i++)S.draw(1/60,e);ok(!(A.cur?.m.hit>0),t+': 보스의 것이 아닌 기록에 시전함');
  ok(W.__STORYWORLD_BOSS3D_R1590__.inspect?.().lastError==null,t+': 오류',W.__STORYWORLD_BOSS3D_R1590__.inspect?.().lastError);}}
console.log(`R4176 힘이 맺히는 손: ${n-bad}/${n}${bad?'':' 모두 통과'}`);process.exit(bad?1:0);})();

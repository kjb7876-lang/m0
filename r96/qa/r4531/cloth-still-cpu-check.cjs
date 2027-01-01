// R4531 때린 순간 시간이 멎어도(히트스톱) 옷자락이 몸을 따라간다(Node, GPU 없음).
//  덮치기에서 몸이 솟구쳤다가 내리꽂히는 장면을 dt 0 으로 그려, 그동안 옷자락 끝이 매달린 자리에서 본 방향을 바꾸지 않는지 잰다.
//  전에는 몸만 내려가고 옷자락 끝은 허공에 남아 앞치마가 위로 접히고 허리가 드러났다(심사 2027-01-01 집도의 1.56초).
//  node cloth-still-cpu-check.cjs   ONLY=이름표,이름표
'use strict';
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');let n=0,f=0;const ok=(c,m,x)=>{n++;if(!c)f++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+' '+x);};
const B={};for(const k of fs.readdirSync(path.join(__dirname,'../r1591/kinds')).filter(k=>k.endsWith('.cjs')).sort())Object.assign(B,require(path.join(__dirname,'../r1591/kinds',k)));
const main=fs.readFileSync(path.join(__dirname,'../r1591/r1591-cpu-check.cjs'),'utf8');Object.assign(B,Function('return ({'+main.slice(main.indexOf('const B={')+9,main.indexOf('\n};',main.indexOf('const B={')))+'});')());
const only=process.env.ONLY?.split(',');
(async()=>{for(const kid of Object.keys(B)){if(only&&!only.includes(kid))continue;const k=B[kid];if(k.dream)continue;const S=await stage({kid,tall:true,room:{id:k.zones[0],layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}});if(!S.W.BOSS_MOVES_R4165.has(kid))continue;
 const e=S.boss({name:k.name});await S.ready(e);const L=S.live(),T=S.T;if(!L?.A?.chains?.length)continue;const a=Math.PI/4,P=S.W.player;P.x=e.x+1.6;P.y=e.y+1.6;for(let i=0;i<50;i++)S.draw(1/60,e);
 const C=L.A.chains.filter(c=>c.seg.length>1&&!c.c.face),p=new T.Vector3(),q=new T.Vector3(),dirs=()=>{L.scene.updateMatrixWorld(true);return C.map(c=>{c.seg[0].b.getWorldPosition(p);c.seg[c.seg.length-1].b.getWorldPosition(q);return q.sub(p).normalize().clone();});};
 if(!C.length)continue;e.attack={id:'r4093:crush',elapsed:0,angle:a,castWindup150:1.57,shape154:{shape:'capsule',range:2,windup:1.57,active:.07,recovery:2},r4093:{move:'crush',windup:1.5,active:.14,recovery:2,again:0}};e.state='attack';
 let el=0;for(;el<1.53;el+=1/60){e.attack.elapsed=el;S.draw(1/60,e);}
 /* 닿는 순간: 시간은 멎고 몸만 내리꽂힌다 */const H=L.A.chains[0].hp,y0=C[0].hp.clone();let worst=0,who='',moved=0,was=null,set=null;
 for(const t of [1.57,1.6,1.64,1.70,1.70]){e.attack.elapsed=t;S.draw(0,e);const d=dirs();moved=Math.max(moved,C[0].hp.distanceTo(y0)/L.scale);if(was&&L.A.set===set)d.forEach((v,i)=>{const r=Math.acos(Math.max(-1,Math.min(1,v.dot(was[i]))))*180/Math.PI;if(r>worst){worst=r;who=C[i].seg[0].b.name+'@'+t;}});was=d;set=L.A.set;}
 ok(worst<=12,kid+': 시간이 멎은 채 몸이 '+moved.toFixed(2)+' m 옮겨 가도 옷자락의 방향이 그대로임(도, 한도 12)',worst.toFixed(1)+' '+who);
}
console.log(`R4531 멎은 순간의 옷자락: ${n-f}/${n}${f?' 실패 '+f:' 모두 통과'}`);process.exit(f?1:0);})();

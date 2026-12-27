// R3220~R3240 기믹을 풀면 보스가 무너진 것이 한눈에 보이고, R3241~R3249 체력 65% 와 30% 의 마지막 자세가 서로 다르다(Node, GPU 없음). 사용자 2026-12-26 00:46Z "보스모션은 조금더개선해야할듯".
//  게임이 부르는 그대로 빈틈 동작을 틀고, 버티는 동안의 몸을 선 자세와 견준다(옆에서 본 꼭짓점, 보스 키로 나눈 값).
//  ① 버티는 자세가 선 자세와 키의 .1 배 넘게 다르고 ② 키가 선 자세의 .8 배 아래로 내려앉고 ③ 다시 무너지는 두 번째 순간이 첫 번째보다 낮고 ④ 끝나면 선 자세로 돌아온다.
//  스토리텔러와 순찰자는 제 큰 동작 넷이 있어야 하고, 큰 동작끼리도 서로 달라야 한다. ONLY=이름표 로 골라 돌리고 PROBE=1 이면 값만 본다.
'use strict';
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V||process.env.PROBE)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const Q=path.join(__dirname,'../r1591'),B={},main=fs.readFileSync(path.join(Q,'r1591-cpu-check.cjs'),'utf8');
Object.assign(B,Function('return ({'+main.slice(main.indexOf('const B={')+9,main.indexOf('\n};',main.indexOf('const B={')))+'});')());
for(const f of fs.readdirSync(path.join(Q,'kinds')).filter(f=>f.endsWith('.cjs')).sort())Object.assign(B,require(path.join(Q,'kinds',f)));
const FALL=['storyteller','patroller','gate49','gate50','gate51','upper56','upper57','upper59','memcensor','kitchenOverseer','reversal','flameKnight','baekion','nightAuditor','wrongwaywitness',/* R3235~R3240 */'gate54','gateframe','blueexecutor','execcore','rian','corpseBodyguard'],FOUR=['storyteller','patroller'],
 /* R3241~R3249: 65% 와 30% 의 마지막 자세가 서로 달라야 하는 보스 */APART=['cmdentity','wrongwaywitness','netchoir','whiteguest','reversal','flameKnight','kangjaeheon','gate02','gate05'];
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),dt=1/60;
const near=(p,q)=>{let s=0;for(const a of p){let m=99;for(const b of q){const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(d<m)m=d;}s+=m;}return s/p.length;},gap=(p,q)=>(near(p,q)+near(q,p))/2;
(async()=>{for(const kid of [...new Set([...FALL,...APART])].filter(k=>!ONLY.length||ONLY.includes(k))){const k=B[kid];ok(!!k,kid+': 보스 표에 있음');if(!k)continue;
 const S=await stage({kid,room:{id:k.zones[0],layer:'STORY',enemies:[],...(k.dream?{samongR103:typeof k.dream==='string'?{zone:k.dream}:{}}:{})},storage:{'storyworld.r1396.mob3d':'on'}}),P=S.W.player;P.hero=k.hero||'hwando';const e=S.boss({name:k.name});P.x=e.x+1;P.y=e.y-1;
 const draw=()=>S.draw(dt,e,{path:k.art});draw();await S.ready(e);const run=c=>{for(let i=0;i<c;i++)draw();};run(40);const L=S.live();ok(!!L?.A,kid+': 3D 로 뜸');if(!L?.A)continue;
 let M=null;L.scene.traverse(o=>{if(o.isSkinnedMesh&&(!M||o.geometry.attributes.position.count>M.geometry.attributes.position.count))M=o;});const g=M.geometry.attributes,V=new S.T.Vector3(),step=Math.max(1,Math.floor(g.position.count/450));
 const body=()=>{M.updateMatrixWorld(true);M.skeleton.update();const o=[];for(let i=0;i<g.position.count;i+=step){if(g.uv1&&L.A.vis&&Math.abs(L.A.vis[Math.round(g.uv1.getX(i)*32)]||0)<=.01)continue;M.getVertexPosition(i,V).applyMatrix4(M.matrixWorld);const y=V.y/L.scale;if(y<-1)continue;o.push([(V.x-L.x)/L.scale,y,(V.z-L.y)/L.scale]);}return o;};
 const top=b=>{const z=b.map(p=>p[1]).sort((a,b)=>a-b);return z[z.length*.97|0];},I=body(),H=top(I);
 const r=FALL.includes(kid)&&S.api.act(e,'kneel',{hold:2});if(FALL.includes(kid))ok(r&&/^kneel/.test(L.big?.clip||''),kid+': 제 무너지는 동작이 있음',L.big?.clip);
 if(r&&FALL.includes(kid)){run(51);const one=top(body())/H;run(60);const held=[];for(let i=0;i<5;i++){held.push(body());run(12);}const d=Math.min(...held.map(b=>gap(I,b)/H)),h=Math.max(...held.map(b=>top(b)/H));
  ok(d>=.1,kid+': 버티는 자세가 선 자세와 뚜렷이 다름(키의 .1 배 넘게)',+d.toFixed(3));ok(h<=.8,kid+': 키가 선 자세의 .8 배 아래로 내려앉음',+h.toFixed(2));ok(h<=one-.04,kid+': 무릎이 꺾인 뒤 한 번 더 무너짐',[+one.toFixed(2),+h.toFixed(2)]);
  run(Math.ceil(Math.max(3,(r.dur||6)-2.5)*60)+90);const b=gap(I,body())/H;ok(!L.big,kid+': 빈틈이 끝나고 풀려남');ok(b<.05,kid+': 끝나면 선 자세로 돌아옴',+b.toFixed(3));}
 if(APART.includes(kid)){const end={};for(const nm of ['form1','form2']){run(150);const q=S.api.act(e,nm,{});ok(q&&(L.big?.clip||'').startsWith(nm),kid+': 제 '+nm+' 동작이 있음',L.big?.clip);if(!q)continue;const h=Math.max(...Object.values(q.marks||{}))/* 마지막 때 */,z=[];run(Math.round((h+.2)*60));for(let i=0;i<4;i++){z.push(body());run(8);}end[nm]=z;run(Math.ceil(Math.max(1,(q.dur||5)-h-.7)*60)+60);ok(!L.big,kid+': '+nm+' 이 끝나고 풀려남');}
  if(end.form1&&end.form2){const d=Math.min(...end.form1.map((a,i)=>gap(a,end.form2[i])/H));ok(d>=.075,kid+': 65% 와 30% 의 마지막에 버티는 자세가 서로 다름(키의 .075 배 넘게)',+d.toFixed(3));}}
 if(FOUR.includes(kid)){const pk={};for(const [nm,want] of [['greet','greet'],['form1','form1'],['form2','form2']]){run(150);const q=S.api.act(e,nm,{});ok(q&&(L.big?.clip||'').startsWith(want),kid+': 제 '+want+' 동작이 있음',L.big?.clip);if(!q)continue;let best=-1;for(let t=0;t<(q.dur||3);t+=.1){run(6);const b=body(),d=gap(I,b)/H;if(d>best){best=d;pk[nm]=b;}}ok(best>=.15,kid+': '+want+' 이 큰 동작임(키의 .15 배 넘게)',+best.toFixed(2));}
  for(const [a,b] of [['greet','form1'],['form1','form2'],['greet','form2']])if(pk[a]&&pk[b]){const d=gap(pk[a],pk[b])/H;ok(d>=.03,`${kid}: ${a}·${b} 의 가장 큰 순간이 다름`,+d.toFixed(3));}}
}
 console.log(`\nR3220 무너지는 자세: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail&&!process.env.PROBE?1:0);})();

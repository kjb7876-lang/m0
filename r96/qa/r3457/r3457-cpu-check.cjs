// R3457: 사몽 S-07 '페르소나 분신'(여덟 영웅의 얼굴)이 2D 로 나오던 것 → 저마다 제 얼굴의 새 3D(사용자 2026-12-30 "모든몹은 고품질 3d화해서 나와야해").
//  몸은 이미 심사를 통과한 페르소나 보스(r1590)를 몹 박자·삼각형 수로 줄인 것이라, 치마 늘어남만 그 보스의 값까지 받는다(stretch).
//  이름이 모두 같아 2D 그림 경로(persona-<영웅>)로 가른다. 쓰기: node r3457-cpu-check.cjs [영웅]
'use strict';const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),R=path.join(__dirname,'../..')+'/',lib=require('../mob3d/lib.cjs');
const WHO={hwando:'환도',michaela:'미카엘라',seoha:'윤서하',lauren:'라우렌',neon:'네온',hunter:'헌터',gunner:'기억사수',slayer:'슬레이어'},K=h=>'persona'+h[0].toUpperCase()+h.slice(1),N=()=>'페르소나 분신';// 게임에서는 여덟이 모두 이 이름
const FAR=['michaela','gunner'];// 몸을 던지지 않고 손짓·총으로 쏘는 둘은 뻗기 대신 당김과 반동만 본다
const spec=h=>({round:'R3457 '+h,kind:K(h),name:N(h),...(h==='hwando'?{}:{row:`페르소나 분신(${WHO[h]})`}),zone:'cult03',samong:'sz115-S07-1',glb:`assets/mob3d/r3457-persona-clone-${h}.glb`,art:'assets/r380/mobs/',artFile:`persona-${h}-w.webp`,...(h==='hwando'?{}:{twin:'personaHwando'}),H:[1.6,2.2],tri:[9000,17000],turn:0,eye:[8,16],flat:.85,stretch:[1.6,.051],low:.15,deathLow:.28})/* low·deathLow: 바닥에 잠기는 것은 보스와 똑같이 치맛단·외투 끝뿐이고, 발은 아래에서 따로 -.045 까지만 받는다 */;
module.exports=Object.keys(WHO).map(spec);
if(require.main===module){const h=process.argv[2];
 if(h){const S=spec(h);lib(S,async({M,rest,range,ok})=>{const H=Math.max(...rest.map(p=>p[1])),up=rest.map((p,i)=>i).filter(i=>rest[i][1]>H*.5),mid=P=>{const z=up.map(i=>P[i][2]).sort((a,b)=>a-b);return z[z.length>>1];},
   out=P=>{let m=-9;for(const p of P)if(p[1]>H*.25&&p[1]<H*1.05&&p[2]>m)m=p[2];return (m-mid(P))/H;},hit=Math.max(...[.48,.50,.52,.54].map(t=>out(M.pose('Attack',t)))),wind=out(M.pose('Attack',.38));
   if(!FAR.includes(h)){ok(hit>=.44,'닿는 순간 무기가 앞으로 '+hit.toFixed(2));ok(hit>=wind+.03,'당겼다가 뻗음 '+wind.toFixed(2)+'→'+hit.toFixed(2));}
   const d=(a,b)=>{const P=M.pose('Attack',a),Q=M.pose('Attack',b);let s=0;for(const i of up)s+=Math.hypot(P[i][0]-Q[i][0],P[i][1]-Q[i][1],P[i][2]-Q[i][2]);return s/up.length;};
   ok(d(0,.38)>.10,'당김이 보임 '+d(0,.38).toFixed(2));if(h!=='hunter')/* 활은 몸이 아니라 화살이 나간다(위 뻗기에서 봄) */ok(d(.40,.52)>.12,'치는 순간 빠르게 '+d(.40,.52).toFixed(2));
   {/* 보스 몸의 점 빛깔 넷째 값(보스 화면이 따로 쓰는 표시)이 남으면 몹 화면에서는 몸이 비쳐 먹선만 검게 보인다 */const b=fs.readFileSync(R+'runtime-text/'+S.glb),j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8'));for(const m of j.meshes)for(const p of m.primitives)ok(p.attributes.COLOR_0!=null&&j.accessors[p.attributes.COLOR_0].type==='VEC3','몸이 비치지 않음(점 빛깔에 투명도 없음) '+j.accessors[p.attributes.COLOR_0]?.type);}
   const foot=rest.map((p,i)=>i).filter(i=>rest[i][1]<.035);for(const c of ['Idle','Walk','Attack','Hit','Death']){const lo=Math.min(...range(c,P=>Math.min(...foot.map(i=>P[i][1]))));ok(lo>-.045,'발은 바닥을 뚫지 않음 '+c+' '+lo.toFixed(3));}
   const W=[0,.25,.5,.75].map(f=>{const q=rest.map(p=>p[0]*Math.cos(f*Math.PI)+p[2]*Math.sin(f*Math.PI)).sort((x,y)=>x-y);return q[Math.floor(q.length*.98)]-q[Math.floor(q.length*.02)];}),mx=Math.max(...W);W.forEach((w,i)=>ok(w/mx>=.34,'방향 '+i*45+'도에서 얇지 않음 '+(w/mx).toFixed(2)));
   const t=range('Death',P=>Math.max(...P.map(p=>p[1])));t.slice(1).forEach((v,i)=>ok(t[i]-v<t[0]*.42,'뚝 끊기지 않는 쓰러짐'));});}
 else{const L=Object.keys(WHO);let bad=0;const next=()=>{const x=L.shift();if(!x)return;const p=spawn(process.execPath,[__filename,x],{stdio:'inherit'});p.on('exit',c=>{if(c){bad++;process.exitCode=1;}next();if(!--left)console.log(bad?'R3457 FAIL '+bad:'R3457 PASS 8');});};let left=8;for(let i=0;i<4;i++)next();}}

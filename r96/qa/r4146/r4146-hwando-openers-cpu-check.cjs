'use strict';
// R4146 환도: 비켜선 뒤, 받아친 뒤, 막다가 벨 때 첫 칼이 그때 칼이 있는 자리에서 바로 나가는가. 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt): 언제나 '내려베기'부터라 낮게 쥔 칼·머리 위에 든 칼을 처음 자리로 되돌렸다가 벴다.
//  쓰기: node r96/qa/r4146/r4146-hwando-openers-cpu-check.cjs [묶음 글자]
process.env.HWANDO_BODY='r1583';const {film}=require('../r1585/eye.cjs'),only=process.argv[2]||'ABCD';
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r=x=>+x.toFixed(2),near=(a,b)=>Math.abs(a-b)<.0084;
const SIT={
 '점멸 뒤(.12초)':{at:.12,want:'rise',in:(t,i)=>({cast:i===0?'f':undefined})},'점멸 뒤(.30초)':{at:.30,want:'rise',in:(t,i)=>({cast:i===0?'f':undefined})},
 '받아친 뒤(.15초)':{at:.15,want:'chop',in:(t,i)=>({guard:t<.1,hurt:i===0?{x:1.6,y:0,damage:4,result:'parried'}:null})},'받아친 뒤(.40초)':{at:.40,want:'chop',in:(t,i)=>({guard:t<.1,hurt:i===0?{x:1.6,y:0,damage:4,result:'parried'}:null})},
 '막다가(.40초)':{at:.40,want:'backsweep',in:t=>({guard:t<.38})},'크게 막은 뒤(.30초)':{at:.30,want:'backsweep',in:(t,i)=>({guard:t<.28,hurt:i===0?{x:1.6,y:0,damage:14}:null})}};
const run=async(S,sec,{hz=60,more=[],spot=[1.6,0],move}={})=>{let got=[];const F=await film(sec,(t,i,W)=>{const c=W.W.__STORYWORLD_SWORD_COMBO_R1347__.current('hwando');if(c&&(!got.length||got[got.length-1][1]!==c.at))got.push([c.move,c.at]);return {foe:[spot[0]-W.player.x,spot[1]-W.player.y],...S.in(t,i),attack:Math.round(t*hz)===Math.round(S.at*hz)||more.some(m=>Math.round(t*hz)===Math.round(m*hz)),...(move&&t>=move[0]?{move:move[1]}:{})};},{hz,pre:.5});F.moves=got.map(g=>g[0]);return F;};
const tip=(F,a,b)=>{const L=F.filter(f=>f.u>=a-1e-6&&f.u<=b);let s=0;for(let i=1;i<L.length;i++){const p=L[i].J.tip,q=L[i-1].J.tip;s+=Math.hypot(p[0]-q[0]-(L[i].root[0]-L[i-1].root[0]),p[1]-q[1],p[2]-q[2]-(L[i].root[1]-L[i-1].root[1]));}return s;};
(async()=>{
 if(only.includes('A')){for(const k in SIT){const F=await run(SIT[k],SIT[k].at+.3);ok(F.moves[F.moves.length-1]===SIT[k].want,'A '+k+' 첫 칼',[F.moves,SIT[k].want]);}
  let F=await run({at:.1,in:()=>({})},.4);ok(F.moves[0]==='down','A 그냥 서서 베면 예전처럼 내려베기부터',F.moves);F=await run({at:1.3,in:SIT['점멸 뒤(.12초)'].in},1.6);ok(F.moves[0]==='down','A 점멸하고 1.3초 뒤면 내려베기부터',F.moves);
  F=await run(SIT['점멸 뒤(.12초)'],1.2,{more:[.55,.95]});ok(F.moves.join()==='rise,thrust,sweep','A 그다음 칼은 표의 차례대로 이어진다',F.moves);
  F=await run({at:.1,in:(t,i)=>({guard:t>.42&&t<.62,hurt:near(t,.5)?{x:1.6,y:0,damage:4,result:'parried'}:null})},1,{more:[.68]});ok(F.moves.join()==='down,chop','A 이어 베다가 받아쳐도 다음 칼은 내려치기',F.moves);}
 if(only.includes('B'))for(const k in SIT){const S=SIT[k],F=await run(S,S.at+.75),G=F.filter(f=>f.u>=S.at&&f.u<=S.at+.6),seq=['down','rise','thrust','sweep','chop','backsweep'],k0=seq.indexOf(S.want),/* 견줄 것: 서서 이어 벨 때 나오는 같은 칼 */j=await run({at:.1,in:()=>({})},.1+.4*k0+.6,{more:seq.slice(1,k0+1).map((_,i)=>.1+.4*(i+1))}),H=j.filter(f=>f.u>=.1+.4*k0&&f.u<=.7+.4*k0),d=(L,m)=>{let x=0;for(let i=1;i<L.length;i++)x=Math.max(x,Math.hypot(...[0,1,2].map(c=>L[i].J[m][c]-L[i-1].J[m][c]-(c===1?0:L[i].root[c/2]-L[i-1].root[c/2]))));return x;},b=Math.max(...G.map(f=>f.bend)),w=Math.max(...G.map(f=>f.twist));
   ok(b<=66&&w<=62,'B '+k+' 베는 동안 손목(굽힘 66, 비틀기 62도 안)',[r(b),r(w)]);ok(d(G,'Spine_Chest')<=d(H,'Spine_Chest')+.05&&d(G,'Weapon_SocketHand_L')<=d(H,'Weapon_SocketHand_L')+.12,'B '+k+' 서서 이어 벨 때의 같은 칼보다 크게 튀지 않는다(가슴·손, m)',[r(d(G,'Spine_Chest')),r(d(H,'Spine_Chest')),r(d(G,'Weapon_SocketHand_L')),r(d(H,'Weapon_SocketHand_L'))]);
   ok(Math.min(...G.map(f=>f.J.tip[1]))>=.03,'B '+k+' 칼끝이 땅에 안 묻힌다(m)',r(Math.min(...G.map(f=>f.J.tip[1]))));}
 if(only.includes('C'))for(const [nm,spot] of [['지나쳐 등 뒤에 남은 쪽',[1.6,0]],['앞',[5.6,0]],['옆',[4,1.6]]]){const S=SIT['점멸 뒤(.12초)'],F=await run(S,.6,{spot}),L=F.filter(f=>f.u>=S.at+.18&&f.u<=S.at+.25+1e-3)/* 올려베기는 닿는 때에 칼끝이 이미 머리 위라, 치는 .07초 가운데 칼끝이 몸에서 가장 멀리 나간 장면을 본다 */,far=f=>Math.hypot(f.J.tip[0]-f.root[0],f.J.tip[2]-f.root[1]),f=L.reduce((a,b)=>far(b)>far(a)?b:a),d=[f.J.tip[0]-f.root[0],f.J.tip[2]-f.root[1]],e=[spot[0]-f.root[0],spot[1]-f.root[1]],c=(d[0]*e[0]+d[1]*e[1])/Math.hypot(...d)/Math.hypot(...e);ok(c>=.5&&far(f)>=1&&f.J.tip[1]<=1.9,'C 점멸 뒤 '+nm+'의 적: 치는 동안 가장 멀리 뻗은 칼끝이 적 쪽이고, 1m 넘게 나가며, 머리 위(1.9m)가 아니다(cos, m, m)',[r(c),r(far(f)),r(f.J.tip[1])]);}
 if(only.includes('D')){for(const hz of [30,120]){const S=SIT['점멸 뒤(.12초)'],F=await run({...S,at:4/30},.6,{hz});ok(F.moves[0]==='rise','D 초당 '+hz+'장면에서도 같은 첫 칼',F.moves);}
  const S=SIT['점멸 뒤(.12초)'],F=await run(S,1.2,{move:[.2,[0,4.6]]});ok(F.moves[0]==='rise'&&F.every(f=>Number.isFinite(f.J.tip[0])),'D 점멸하고 달리며 베어도 같은 첫 칼',F.moves);}
 console.log((n-bad)+'/'+n);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});

// R4424: 둘이 싸울 때 옆이나 비스듬한 뒤로 스쳐 간 영웅 때문에 등 그림이 잠깐 번쩍이지 않는지(Node, GPU 없음)
//  웃는 가면과 집도의에서 영웅이 화면 왼쪽에 그대로 있는데 1/4초쯤 등 그림으로 바뀌었다 돌아왔다. 각은 카메라에서 잰 영웅의 방향(0 앞, 90 옆, 180 정말 뒤)
'use strict';
const {stage}=require('../r1590/stage.cjs'),{K}=require('./hands-cpu-check.cjs');
const ZONE={violetangel:'dist01',swamplord:'dist02',bloodhunter:'dist03',rootkeeper:'dist00'},WHO=process.env.KID?[process.env.KID]:'violetangel swamplord bloodhunter rootkeeper fallencomrade messenger stabilizer deepsurgeon syringewraith ruincore smilingmask lucifer gate72 slothShell'.split(' ');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
(async()=>{for(const kid of WHO){const q=K[kid]||{},S=await stage({kid,room:{id:ZONE[kid]||[].concat(q.zone||{lucifer:'ep1a11'}[kid])[0],layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:q.name||{lucifer:'루시퍼 · 가면 벗은 초천사'}[kid]});await S.ready(e);const L=()=>S.live(),nm=q.name||kid,P=S.W.player;if(!L().card){ok(false,nm+': 카드 인형이 아님');continue;}
 const put=d=>{const r=(45-d)*Math.PI/180;P.x=e.x+Math.cos(r)*1.3;P.y=e.y+Math.sin(r)*1.3;return r;},see=()=>L().A.cur.name.slice(-1),run=(d,t)=>{put(d);let s='';for(let i=0;i<t*60;i++){S.draw(1/60,e);const v=see();if(s.at(-1)!==v)s+=v;}return s;};
 for(const g of [1,-1]){const sd=g>0?'':'(반대쪽)';run(60*g,1.5);ok(run(130*g,1.5)==='S',nm+': 비스듬한 뒤(130도)의 영웅은 옆 그림으로 봄'+sd);
  run(90*g,1);const s=run(165*g,.13)+run(95*g,.6);ok(!s.includes('B'),nm+': 등 뒤를 잠깐(.13초) 스친 영웅에게는 돌아서지 않음'+sd,s);
  ok(run(175*g,1.5).at(-1)==='B',nm+': 정말 등 뒤에 머문 영웅은 뒤 그림으로 봄'+sd);const b=run(128*g,.13)+run(170*g,.6);ok(b==='B'||b==='BB',nm+': 뒤 그림으로 선 뒤에도 잠깐 흔들려서는 되돌아오지 않음'+sd,b);
  ok(run(80*g,1.2).at(-1)==='S',nm+': 옆으로 돌아온 영웅은 다시 옆 그림으로 봄'+sd);
  {e.moving=true;e.state='chase';const h=(45-136*g)*Math.PI/180;let v='';for(let i=0;i<30;i++){const dx=Math.cos(h)*.02,dy=Math.sin(h)*.02;e.x+=dx;e.y+=dy;e.moveDX=dx;e.moveDY=dy;put(136*g);S.draw(1/60,e);const c=see();if(v.at(-1)!==c)v+=c;}e.moving=false;e.state='idle';e.moveDX=e.moveDY=0;ok(v==='S',nm+': 비스듬한 뒤로 짧게(.5초) 내딛는 동안 등으로 돌아서지 않음'+sd,v);run(80*g,1.2);}
  const r=put(130*g),a=e.attack={angle:r,elapsed:0,windup:.7,castWindup150:.7,duration:1.5};let v='';for(let i=0;i<50;i++){a.elapsed=i/60;S.draw(1/60,e);v=see();}e.attack=null;ok(v==='S',nm+': 비스듬한 뒤의 영웅은 옆 그림으로 침'+sd,v);run(90*g,1.2);}}
 console.log(`R4424 등 그림 번쩍임: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);})().catch(x=>{console.log('FAIL',x.stack);process.exit(1);});

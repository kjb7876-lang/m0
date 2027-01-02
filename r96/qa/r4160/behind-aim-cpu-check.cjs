// R4644: 영웅이 보스의 바로 뒤(화면 위)에 섰을 때, 닿는 순간 치는 손·무기가 영웅의 몸 기둥에서 옆으로 얼마나 벗어나는지 잰다(Node, GPU 없음).
//  등 그림으로 모으다가 치는 순간 옆 그림을 빌려 화면 오른쪽을 치므로, 예전에는 손이 영웅에게서 한 칸 넘게 벗어났다.
//  node behind-aim-cpu-check.cjs     ONLY=이름표,이름표     PROBE=1 재기만     TABLE=1 비켜 디딤을 끈 채 재어 표(SIDE9)의 글을 적는다     PART=0/4 나누어 돌리기
'use strict';
const fs=require('node:fs'),path=require('node:path');const {stage}=require('../r1590/stage.cjs'),SP=require('../r4642/spirits.cjs');
/* 보스의 방과 이름은 real-reach 의 표를 그대로 쓴다 */
const WHO=new Function('return '+/const WHO=(\{[\s\S]*?\});?\s*(?:\/\*|\n)/.exec(fs.readFileSync(path.join(__dirname,'real-reach-cpu-check.cjs'),'utf8'))[1])();for(const k in SP)WHO[k]=SP[k].slice(0,2);
const dream=k=>SP[k]?.[2]?{samongR103:{zone:SP[k][2]}}:{},MOVES={chop:[.75,.14,1],sweep:[1.05,.18,1.25],twin:[.85,.14,1.35,.55],crush:[1.5,.14,2]},MAX=1,
 /* 첫 지휘자의 사슬은 영웅을 넘어 그 뒤까지 뻗는 긴 사슬이라 가운데가 더 멀다 */FAR={firstcmd:2.2},only=process.env.ONLY?.split(','),[pi,pn]=(process.env.PART||'0/1').split('/').map(Number),TABLE=!!process.env.TABLE;
(async()=>{let n=0,bad=0,seen=0;const row=[];
for(const [kid,[zone,name]] of Object.entries(WHO).filter(([k],i)=>only?only.includes(k):i%pn===pi)){
 const S=await stage({kid,tall:true,room:{id:zone,layer:'STORY',enemies:[],...dream(kid)},storage:{'storyworld.r1396.mob3d':'on',...(TABLE?{'storyworld.r4644.side':'off'}:{})}}),e=S.boss({name}),D=1.67/Math.SQRT2;S.W.player.x=e.x-D;S.W.player.y=e.y-D;await S.ready(e);
 const L=S.live(),A=L.A,o=new S.T.Vector3();for(let i=0;i<60;i++)S.draw(1/60,e);
 let M=null;L.scene.traverse(q=>{if(q.isSkinnedMesh&&(!M||q.geometry.attributes.position.count>M.geometry.attributes.position.count))M=q;});const g=M.geometry.attributes;
 /* 손과 무기 뼈에 매인 점만. 그런 뼈가 없는 몸은 가장 멀리 뻗은 끝을 본다 */const own=M.skeleton.bones.map(b=>{for(let q=b;q;q=q.parent)if(/^(hand|wpn|sword|h1|h2|hn|ln|w1|w2|t1|t2)/.test(q.name))return q.name;return 0;}),V=[];
 for(let i=0;i<g.position.count;i++){let b=0,w=0;for(let j=0;j<4;j++){const q=g.skinWeight.getComponent(i,j);if(q>w){w=q;b=g.skinIndex.getComponent(i,j);}}if(own[b])V.push([i,own[b]]);}
 const none=!V.length;if(none)for(let i=0;i<g.position.count;i++)V.push([i,'몸']);
 const side=()=>{L.scene.updateMatrixWorld(true);M.skeleton.update();const G={};for(const [i,nm] of V){const set=g.uv1?Math.round(g.uv1.getX(i)*32):0;if(set&&!(A.vis?.[set]>.01))continue;M.getVertexPosition(i,o).applyMatrix4(M.matrixWorld);(G[nm]??=[]).push(((o.x-e.x)-(o.z-e.y))/Math.SQRT2);}
  const mean=l=>l.reduce((s,q)=>s+q,0)/l.length;return Math.max(-9,...Object.values(G).map(l=>none?mean(l.sort((a,b)=>b-a).slice(0,Math.ceil(l.length*.12)))-.35:mean(l)));};
 const out={};let back=true;
 for(const [mv,[w,a,r,ag]] of Object.entries(MOVES)){const hits=ag?[w+a/2,w+a/2+ag]:[w+a/2];
  e.attack={id:'r4093:'+mv,elapsed:0,angle:-Math.PI*3/4,castWindup150:hits[0],shape154:{shape:'capsule',range:2,windup:hits[0],active:(ag||0)+a/2,recovery:r},r4093:{move:mv,windup:w,active:a,recovery:r,again:ag||0}};e.state='attack';
  for(let el=0,k=0;k<hits.length;el+=1/60){e.attack.elapsed=el;S.draw(1/60,e);if(el<hits[k]+.03)continue;out[mv+(ag?k+1:'')]=side();if(!/B$/.test(A.cur?.name||''))back=false;k++;}
  e.attack=null;e.state='idle';for(let i=0;i<50;i++)S.draw(1/60,e);}
 if(!back)continue;/* 정말로 돌아서는 입체 몸은 해당 없음 */seen++;
 if(TABLE){const q=['chop','sweep','twin1','crush'].map(m=>out[m]),top=Math.max(...q.filter(x=>x>-9)),v=q.map(x=>Math.max(0,Math.round((x>-9?x:top)/L.scale*100)/100));if(top>=.5)row.push(kid+':'+v.map(x=>String(x).replace(/^0\./,'.')).join(','));continue;}
 for(const [m,x] of Object.entries(out)){if(!(x>-9))continue;/* 그 순간 손 그림이 없는 몸 */const max=FAR[kid]??MAX,ok=x<=max;n++;if(!ok)bad++;if(process.env.PROBE||!ok)console.log((process.env.PROBE?'':'FAIL ')+`${name}(${kid}) ${m}: 닿는 순간 치는 쪽이 영웅에게서 옆으로 ${x.toFixed(2)}칸(${max} 안)`);}}
if(TABLE){console.log(row.join(' '));process.exit(0);}
if(!only&&pn===1&&seen<100){bad++;console.log('FAIL 등 그림으로 치는 보스를 백 넘게 잼',seen);}
console.log(`R4644 바로 뒤의 영웅: ${n-bad}/${n}${bad?' 실패 '+bad:' 모두 통과'} (보스 ${seen})`);process.exit(bad&&!process.env.PROBE?1:0);})().catch(e=>{console.error(e);process.exit(1);});

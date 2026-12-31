// R4070 쌍둥이 견주기: 같은 씨앗·같은 가상 시계로 같은 싸움을 두 번 돌려(가 = 옛 구조, 나 = 새 구조) 장면마다 견준다.
//  보는 것: 몹·보스의 자리·체력·공격 진행·죽은 시각, 영웅 자리·체력·경험치·쿨타임, 화살·장판·이펙트의 수와 자리, 난수를 부른 횟수, 그리고 정한 장면의 화면 픽셀.
//  쓰기: SW_URL=… A='식' B='식' [N=600 장면] [SHOT=60 몇 장면마다 화면을 찍어 견줄지, 0=안 찍음] [DIR=그림 폴더] [FORCE=1 싸움을 거칠게: 순간이동·큰 피해·확대] node twin.mjs <장면…>
//        A·B 는 싸움을 시작하기 전에 게임 안에서 부르는 식(스위치). SWAP_B=이름=경로 는 나 쪽만 파일을 바꿔 끼운다(lib.mjs 의 SWAP 과 같은 꼴).
//  끝낼 때 다른 장면이 있으면 종료 값 1. 처음 다른 장면의 두 값과 무엇이 다른지 적는다.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {open} from '../r1700/lib.mjs';
const E=process.env,N=+(E.N||600),SHOT=+(E.SHOT??60),DIR=E.DIR||'',HERE=path.dirname(fileURLToPath(import.meta.url)),W=+(E.W||320);
const side={'가':{expr:E.A||'0',url:E.URL_A,swap:E.SWAP_A},'나':{expr:E.B||'0',url:E.URL_B,swap:E.SWAP_B}};
async function run(scn,who,meet){const S=await open({MOB3D:E.MOB3D||'on',...(side[who].url?{SW_URL:side[who].url}:{}),...(side[who].swap?{SWAP:side[who].swap}:{})}),{A}=S;
 try{if(!scn.startsWith('survival'))await S.boot();await A(fs.readFileSync(path.join(HERE,'digest.js'),'utf8').replace(/^\/\/.*\n/gm,'').trim().replace(/;$/,''));
  await S.go(scn);await S.pilot();const start=await A(()=>__twin.start());if(meet&&!await meet(who,start))return null;await A(x=>{(0,eval)(x);},side[who].expr);
  const rows=[],shots=[],shotAt=[],bodies=[],draws=[];
  for(let k=0;k<N;k+=30){const r=await A(([n,k0,shot,W,force])=>__twin.go(n,k0,shot,W,force),[Math.min(30,N-k),k,SHOT,W,E.FORCE==='1']);rows.push(...r.rows);bodies.push(...r.bodies);draws.push(...r.draws);shots.push(...r.shots);shotAt.push(...r.at);}
  return {rows,bodies,draws,shots,shotAt,ev:await A(()=>__twin.ev),info:await A(x=>{try{return (0,eval)(x);}catch(e){return String(e);}},E.INFO||'0'),errs:await S.errs()};}finally{await S.b.close();}}
const px=(a,b)=>{const u=Buffer.from(a.d,'base64'),v=Buffer.from(b.d,'base64');let d=0,m=0,big=0;for(let i=0;i<u.length;i+=4){const q=Math.max(Math.abs(u[i]-v[i]),Math.abs(u[i+1]-v[i+1]),Math.abs(u[i+2]-v[i+2]));if(q){d++;if(q>8)big++;m=Math.max(m,q);}}return {다른점:+(d/(u.length/4)*100).toFixed(3),눈에띄게:+(big/(u.length/4)*100).toFixed(3),최대:m};};
let bad=0;
for(const scn of process.argv.slice(2)){let a,b;
 // 불러오는 동안은 진짜 시간이 끼어 출발점이 어긋날 수 있다 → 스위치를 누르기 전의 두 판이 똑같을 때만 견준다(다르면 처음부터, 네 번까지)
 for(let t=0;t<4&&!a;t++){const got={},wait=[];const meet=(who,v)=>new Promise(r=>{got[who]=v;wait.push(r);if(wait.length===2)for(const f of wait)f(got['가']===got['나']);});[a,b]=await Promise.all([run(scn,'가',meet),run(scn,'나',meet)]);if(!a)console.log(scn,'출발점이 달라 다시 시작');}
 if(!a||!b){console.log(scn,'출발점을 못 맞춤 → 견주지 못함');bad++;continue;}let at=-1;for(let i=0;i<N;i++)if(a.rows[i]!==b.rows[i]){at=i;break;}
 const P=a.shots.map((s,i)=>({장면:a.shotAt[i],...px(s,b.shots[i])})).filter((_,i)=>at<0||a.shotAt[i]<at);
 console.log(scn,at<0?'판정 같음 '+N+'장면':'판정 다름, 처음 '+at+'번째 장면','일어난 일',JSON.stringify(a.ev),'나',JSON.stringify(b.info),'오류',a.errs.length,b.errs.length,b.errs[0]||'');
 // 3D 몸의 동작·방향·크기(화면에 보이는 값)까지: 다르면 몇 장면에서 몇 마리가 얼마나
 const B={장면:0,몸:0,처음:null};for(let i=0;i<(at<0?N:at);i++){const x=a.bodies[i],y=b.bodies[i];if(x===y)continue;B.장면++;const u=x.split('|'),v=y.split('|');for(let j=0;j<Math.max(u.length,v.length);j++)if(u[j]!==v[j]){B.몸++;B.처음??=[i,u[j],v[j]];const p=(u[j]||'').split(','),q=(v[j]||'').split(',');if(p[2]!==q[2])B.동작=(B.동작||0)+1;if(p[3]!==q[3])B.보임=(B.보임||0)+1;const g=Math.abs(p[8]/q[8]-1),w=Math.abs(p[5]-q[5]);if(g>(B.크기||0))B.크기=+g.toFixed(5);if(Math.min(w,Math.PI*2-w)>(B.방향||0))B.방향=+Math.min(w,Math.PI*2-w).toFixed(4);}}
 console.log('  3D 몸:',B.장면?'다른 장면 '+B.장면+' 다른 몸 '+B.몸+' (동작이 다른 '+(B.동작||0)+', 보이고 안 보이고 '+(B.보임||0)+', 크기 최대 '+((B.크기||0)*100).toFixed(2)+'%, 방향 최대 '+(B.방향||0)+') 처음 '+JSON.stringify(B.처음):'모두 같음');
 // 화면에 나가는 명령: 있고 없고, 자리(화소), 투명도
 const D={};for(let i=0;i<(at<0?N:at);i++){if(a.draws[i]===b.draws[i])continue;const m=v=>new Map(v.split('\n').filter(Boolean).map(s=>{const q=s.split('\t');return [q[0],q];})),x=m(a.draws[i]),y=m(b.draws[i]);
  const put=(k,why,v,d)=>{const n=why+' '+k.replace(/\d+/g,'#').slice(0,50),o=D[n]??={번:0,최대:0,첫장면:i,보기:d};o.번++;if(v>o.최대){o.최대=v;o.보기=d;}};
  for(const [k,p] of x){const q=y.get(k);if(!q){put(k,'없어짐',1,p.join(' ').slice(0,120));continue;}if(p[2]!==q[2]||p[3]!==q[3])put(k,'그림 다름',1,[p[2],p[3],q[2],q[3]].join(' ').slice(0,160));const u=p[5].split(' ').map(Number),v=q[5].split(' ').map(Number);let e=0;for(let j=0;j<u.length;j++)e=Math.max(e,Math.abs(u[j]-v[j]));if(e>.15)put(k,'자리(화소)',+e.toFixed(1),'');const w=Math.abs(p[4]-q[4]);if(w>.004)put(k,'투명도',+w.toFixed(3),'');}
  for(const [k,q] of y)if(!x.has(k))put(k,'새로 생김',1,q.join(' ').slice(0,120));}
 console.log('  명령:',Object.keys(D).length?'':'모두 같음(자리 .15화소·투명도 .004 안)');for(const [k,o] of Object.entries(D).sort((p,q)=>q[1].번-p[1].번).slice(0,+(E.TOP||12)))console.log('     ',k,JSON.stringify(o));
 if(P.length)console.log('  화면(다른 점 %, 8단계 넘게 다른 점 %, 최대 차이):',P.map(p=>p.장면+':'+p.다른점+'/'+p.눈에띄게+'/'+p.최대).join('  '));
 if(DIR){fs.mkdirSync(DIR,{recursive:true});const n=scn.replace(/\W+/g,'-');for(const [w,r] of [['a',a],['b',b]])r.shots.forEach((s,i)=>fs.writeFileSync(path.join(DIR,n+'-'+r.shotAt[i]+'-'+w+'.json'),JSON.stringify(s)));}
 if(at>=0){bad++;const x=a.rows[at].split('|'),y=b.rows[at].split('|');let n=0;for(let i=0;i<Math.max(x.length,y.length)&&n<6;i++)if(x[i]!==y[i]){n++;console.log('   가',x[i],'\n   나',y[i]);}}}
process.exitCode=bad?1:0;

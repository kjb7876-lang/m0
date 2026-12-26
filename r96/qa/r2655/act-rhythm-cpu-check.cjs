// R2655 보스 큰 동작(인사·65%·30%·무릎)의 박자(Node, GPU 없음). 사용자 2026-12-26 "모션정밀도 허우적거리는느낌".
//  게임이 부르는 그대로 큰 동작을 틀고, 화면에 서는 머리·손·무기 가운데 가장 빠른 것의 빠르기를 잰다.
//  어중간한 빠르기(.35~1.6 m/s, 모델 자)로 떠도는 시간의 몫이 크면 허우적거려 보인다: 단숨에 움직이고 큰 자세에서 버텨야 한다.
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const dt=1/60,ON={'storyworld.r1396.mob3d':'on'},ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
const SET={rootkeeper:['뿌리의 문지기','dist00'],violetangel:['보라검천사','dist01'],swamplord:['늪의 뿔악마 군주','dist02'],bloodhunter:['핏빛 수호로 추격자','dist03'],fallencomrade:['첫 동료의 악마잔영','dist04'],messenger:['숨이 끊긴 전령의 그림자','dist05'],balrog:['발록 · 지옥의 문지기','dist06'],blackpillar:['소환진 검은기둥','dist06'],syringewraith:['중독을 부르는 주사기 환영체','ep1a09'],lucifer:['루시퍼 · 가면 벗은 초천사','ep1a11'],fallenKnight:['타락천사 기사','last301']};
(async()=>{const all=[];
 for(const kid in SET){if(ONLY.length&&!ONLY.includes(kid))continue;const [name,zone]=SET[kid],S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:ON}),e=S.boss({name}),P=S.W.player;P.x=e.x+1.4;P.y=e.y-1.4;await S.ready(e);const run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return;}};run(60);const L=S.live(),V=S.T.Vector3;if(!L?.A){ok(false,kid+': 뜸');continue;}
  const B9=Object.keys(L.A.bones).filter(b=>/hand|wpn|weapon|blade|jaw|claw|fist|tip|arm\d|^w[RL]|sword|head$|^M\d/i.test(b)&&!/^(b|s)?rt/.test(b)),B=B9.length?B9:Object.keys(L.A.bones).filter(b=>!/^(b|s)?rt|gnd/.test(b)),at=()=>B.map(b=>{const v=new V().setFromMatrixPosition(L.A.bones[b].matrixWorld);v.x-=L.x;v.z-=L.y;return v.multiplyScalar(1/L.scale);});
  for(const act of [kid==='rootkeeper'?'intro':'greet','form1','form2','kneel']){run(150);const r=S.api.act(e,act);if(!r||!L.A.clips[act]&&!L.A.clips[act+'S']){ok(false,`${kid}.${act}: 제 동작`,!!r);continue;}const sp=[];let p=null;run(480,()=>{if(!L.big)return false;const q=at();if(p)sp.push(Math.max(...q.map((v,i)=>v.distanceTo(p[i])/dt)));p=q;});
   const w=sp.map((_,i)=>{const c=sp.slice(Math.max(0,i-1),i+2);return c.reduce((a,b)=>a+b,0)/c.length;}),drift=w.filter(v=>v>.35&&v<1.6).length/w.length,rest=w.filter(v=>v<=.35).length/w.length,top=Math.max(...w);all.push(drift);
   ok(w.length>60&&drift<=.40,`${kid}.${act}: 어중간하게 떠도는 시간이 열에 넷을 넘지 않음`,[+drift.toFixed(2),'버팀',+rest.toFixed(2),'가장 빠름',+top.toFixed(1)]);ok(top>2.2,`${kid}.${act}: 힘이 실리는 순간이 있음(m/s)`,+top.toFixed(1));}}
 const m=all.reduce((a,b)=>a+b,0)/all.length;ok(m<=.27,'모두 합쳐 떠도는 시간의 몫',+m.toFixed(3));
 console.log(`R2655 큰 동작의 박자: ${n-fail}/${n} ${fail?'실패 '+fail:'모두 통과'}`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});

// 화면 밖 쉬기(R3690)를 켠 싸움과 끈 싸움을 같은 가상 시계·같은 씨앗으로 끝까지 돌려, 모든 몹의 체력·자리·공격 진행·죽은 시각이 장면마다 같은지 본다.  N=장면 수 node timing.mjs <장면…>
import {open} from '../r1700/lib.mjs';
const N=+(process.env.N||900);
async function one(z,on){const S=await open({MOB3D:'on'}),{A}=S;try{await S.boot();await S.go(z);await S.pilot();
 return await A(async([N,on,force])=>{const X=window.__STORYWORLD_MOB3D_R1410__;X.rest(on);/* three 의 이름표(generateUUID)는 게임과 같은 Math.random 을 쓴다 → 그리는 물건 수가 달라지면 운이 밀리므로 따로 뗀다 */{const m=Math.random;let u=1;Error.stackTraceLimit=3;Math.random=function(){return (new Error().stack||'').includes('generateUUID')?(u=u*16807%2147483647)/2147483647:m();};}const out=[],ev={공격:0,밖에서공격중인장면:0},was={},TH=__STORYWORLD_PHASE1__.controller.state.three,s0=X.inspect().stats.resting;
  const far=e=>{const P=TH.projection,q=P?.worldToScreen?.(e.x,e.y,0);return q&&(q.x<-200||q.x>P.width+200||q.y<-90||q.y>P.height+220);};let home=null;
  for(let k=0;k<N;k++){if(force){/* 화면 밖 공격·죽음을 일부러 만든다: 몹이 치기 시작하면 영웅을 멀리 옮겼다가 0.4초 뒤 되돌리고, 90장면마다 화면 밖 몹 하나를 죽인다 */
     if(home&&k>=home[2]){player.x=home[0];player.y=home[1];home=null;}else if(!home&&k%50===0){const e=room.enemies.find(e=>e.hp>0&&!far(e))||room.enemies.find(e=>e.hp>0);if(e){player.x=e.x+1;player.y=e.y+1;}}
     else if(!home&&room.enemies.some(e=>e.attack&&e.hp>0&&!far(e))){home=[player.x,player.y,k+24];const f=room.enemies.filter(e=>e.hp>0&&far(e))[0];if(f){player.x=f.x;player.y=f.y;}}
     if(k%90===60){const e=room.enemies.find(e=>e.hp>0&&!e.boss&&far(e));if(e){hitEnemy(e,1e9);ev.밖에서죽음=(ev.밖에서죽음||0)+1;}}}
   await __vt.run(1);const row=[];for(const e of room.enemies){const a=e.attack,w=was[e.id]||{},off=far(e);
    if(a&&!w.a){ev.공격++;}if(a&&off)ev.밖에서공격중인장면++;was[e.id]={a:!!a,hp:e.hp};row.push([e.id,+e.x.toFixed(4),+e.y.toFixed(4),+Number(e.hp).toFixed(2),a?+Number(a.elapsed||0).toFixed(4):-1,e.deadAt==null?-1:+Number(e.deadAt).toFixed(4)].join(','));}out.push(row.join('|')+'#'+player.x.toFixed(4)+','+player.y.toFixed(4));}
  return {out,ev,rest:X.inspect().stats.resting-s0,err:X.inspect().stats.errors};},[N,on,process.env.FORCE==='1']);}finally{await S.b.close();}}
for(const z of process.argv.slice(2)){const [a,b]=await Promise.all([one(z,false),one(z,process.env.CTRL!=="1")]);let d=-1;for(let i=0;i<N;i++)if(a.out[i]!==b.out[i]){d=i;break;}
 console.log(z,d<0?'같음 '+N+'장면':'다름 첫 장면 '+d,'끔',JSON.stringify(a.ev),a.rest,'켬',JSON.stringify(b.ev),'쉰 횟수',b.rest,'오류',b.err);if(d>=0){process.exitCode=1;console.log(a.out[d].slice(0,300),'\n',b.out[d].slice(0,300));}}

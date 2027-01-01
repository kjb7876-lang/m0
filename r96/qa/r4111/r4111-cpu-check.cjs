/* R4111 둘만의 싸움에서 바짝 붙은 보스가 한 발 물러설 때 영웅에게 등을 돌리지 않고, 영웅을 본 채 뒷걸음질한다(12-31 발록 촬영 1018~1025장: .25초쯤 뒷모습).
 * 진짜 boss3d-atelier-r1590 과 뼈대·동작을 Node 에서 돌린다(먼저 build-r96). 그려진 화면은 아니다. */
'use strict';
const {stage}=require('../r1590/stage.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);},dt=1/60,ON={'storyworld.r1396.mob3d':'on'},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const B=[['rootkeeper','dist00','뿌리의 문지기'],['violetangel','dist01','보라검천사'],['swamplord','dist02','늪의 뿔악마 군주'],['balrog','dist06','발록 · 지옥의 문지기']];
(async()=>{for(const [kid,zone,name] of B){
 const open=async own=>{const S=await stage({kid,storage:ON,room:{id:zone,layer:'STORY',enemies:[]}}),e=S.boss({name,id:'b1'});S.W.player.x=1.3;S.W.player.y=1.3;if(own!==null)S.W.__STORYWORLD_BOSS_DUEL_R4093__={owns:own};if(!await S.ready(e))throw Error(name+' 준비 안 됨');return{S,e};};
 /** 영웅을 기준으로 deg 쪽에 from 칸 떨어져 서서 v 칸/초로 멀어지거나(+) 다가온다(-) */
 const go=(S,e,deg,v,from=1.2,n=42)=>{const a=deg*Math.PI/180,p=S.W.player;e.x=p.x+Math.cos(a)*from;e.y=p.y+Math.sin(a)*from;e.moving=false;e.state='idle';e.moveDX=e.moveDY=0;for(let i=0;i<110;i++)S.draw(dt,e);let worst=0,back=0,fwd=0,walked=0,t=S.live().A.t;for(let i=0;i<n;i++){e.moveDX=Math.cos(a)*v*dt;e.moveDY=Math.sin(a)*v*dt;e.x+=e.moveDX;e.y+=e.moveDY;e.moving=true;e.state='move';S.draw(dt,e);const L=S.live(),off=Math.abs(wrap(L.yaw-Math.atan2(p.x-e.x,p.y-e.y)));if(L.pose==='walk'){walked++;let d=L.A.t-t;const D=L.A.cur.dur;if(d>D/2)d-=D;if(d<-D/2)d+=D;if(walked>2)d<0?back++:d>0?fwd++:0;}t=L.A.t;worst=Math.max(worst,off);}e.moving=false;e.state='idle';e.moveDX=e.moveDY=0;return{worst,back,fwd,walked};};
 const D=[0,45,90,135,180,225,270,315];
 {const {S,e}=await open(()=>true),r=D.map(d=>go(S,e,d,.9));T(Math.max(...r.map(q=>q.worst))<.5,name+': 여덟 방향 어디로 물러서도 영웅을 봄(가장 많이 돌아간 각 '+(Math.max(...r.map(q=>q.worst))*57.3).toFixed(0)+'도)');
  T(r.every(q=>q.walked>20&&q.back>q.walked*.8&&q.fwd<=2),name+': 걸음을 거꾸로 디딤 '+r.map(q=>q.back+'/'+q.walked).join(' '));
  const f=D.map(d=>go(S,e,d,-.9,2.5));T(f.every(q=>q.fwd>q.walked*.8&&q.back<=2&&q.worst<.5),name+': 다가올 때는 전처럼 앞으로 걸음');
  T(S.finite()&&!S.api.inspect().lastError,name+': 뼈와 오류 정상 '+S.api.inspect().lastError);}
 {const {S,e}=await open(()=>false),r=D.map(d=>go(S,e,d,.9));T(r.every(q=>q.worst>2&&q.back<=2),name+': 이 싸움이 아니면 전과 같음(가는 쪽을 봄)');}
 {const {S,e}=await open(()=>{throw Error('x');}),r=go(S,e,0,.9);T(r.worst>2&&S.finite(),name+': 싸움 쪽이 고장 나도 전처럼 움직임');}
}
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});

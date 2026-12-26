// R1698 CPU 검사: 꿈 무리가 자리에 설 때 이미 선 몹과 몸이 겹치면 곁의 빈자리로 비켜 선다. 순수 함수 aside 만 본다. 실제 엔진에서 돌려 보는 것은 r1698-play-check 이다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'..','..','client-source','dream-press-r1677.js'),'utf8');
let bad=0,n=0;const ok=(name,c,d='')=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===''?'':' :: '+JSON.stringify(d).slice(0,300)));};
const w={},sb={window:w,localStorage:{getItem:()=>null,setItem(){}},console};vm.createContext(sb);vm.runInContext(src,sb);
const f=w.__STORYWORLD_DREAM_PRESS_R1677__.pure.aside;ok('비켜 서는 함수가 있다',typeof f==='function');
if(typeof f==='function'){
 const P={x:10,y:0},hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),free=()=>true,h={x:0,y:0},base={hero:h,lo:8,hi:14.5,apart:1.2,free};
 const go=o=>f(P,{...base,standing:[],kept:[],...o});
 ok('아무도 없으면 그 자리 그대로다',go({})===P);
 ok('정확히 1.2칸 떨어진 몹은 겹친 것이 아니다',go({standing:[{x:11.2,y:0}]})===P);
 const one=go({standing:[{x:11.19,y:0}]});ok('1.2칸보다 가까우면 비켜 선다',one!==P&&hyp(one,{x:11.19,y:0})>=1.2,one);
 ok('가장 가까운 빈자리라 한 걸음 안이다',hyp(one,P)<=1,one);
 const l=[{x:10,y:0},{x:11,y:1},{x:9,y:-1},{x:10.5,y:-1.4},{x:9.4,y:1.5}],q=go({standing:l});ok('여럿 사이에서도 모두와 떨어진다',l.every(e=>hyp(e,q)>=1.2),q);
 const kept=[{x:10,y:1.3},{x:10,y:-1.3},{x:9,y:.7}],k=go({standing:[P],kept});ok('아직 안 온 이웃의 자리도 비워 둔다',kept.every(e=>hyp(e,k)>=.85)&&hyp(k,P)>=1.2,k);
 const edge={x:8,y:0},e=f(edge,{...base,standing:[edge],kept:[]});ok('영웅에게 정해 둔 거리보다 바짝 다가서지 않는다',hyp(e,h)>=8-1e-6&&hyp(e,edge)>=1.2,e);
 const far={x:14.5,y:0},g=f(far,{...base,standing:[far],kept:[]});ok('정해 둔 거리보다 멀어지지도 않는다',hyp(g,h)<=14.5+1e-6&&hyp(g,far)>=1.2,g);
 const near={x:5,y:0},m=f(near,{...base,standing:[near],kept:[]});ok('처음부터 가까이 있던 몹은 더 다가서지 않게만 한다',hyp(m,h)>=5-1e-6&&hyp(m,near)>=1.2,m);
 ok('벽 쪽으로는 비키지 않는다',go({standing:[P],free:x=>x<10}).x<10);
 ok('빈자리가 없으면 그 자리 그대로다',go({standing:[P],free:()=>false})===P);
 let calls=0;go({free:()=>{calls++;return true;}});ok('겹치지 않으면 벽을 묻지 않는다(값싸다)',calls===0,calls);
 ok('같은 물음에는 같은 답이다',JSON.stringify(go({standing:l}))===JSON.stringify(q));
}
console.log(`R1698 ${n-bad}/${n}`);process.exit(bad?1:0);

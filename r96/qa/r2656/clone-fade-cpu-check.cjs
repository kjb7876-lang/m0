// R2656 본체가 기믹에 풀려 무릎 꿇은 동안 분신은 비켜 준다(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  분신은 본체와 똑같이 생겼고 본체 곁에 선다. 본체가 무릎 꿇고 버티는 장면(때릴 수 있는 빈틈)에서 분신이 앞을 가려, 어느 쪽이 무너진 본체인지 읽히지 않았다(심사 권고: 서윤·맘몬·베엘제붑·사이보그·레비아탄).
//  → 빈틈이 열려 있는 동안 분신의 그림만 옅어진다. 자리·판정·체력은 그대로다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,K='fallenKnight',tick=()=>new Promise(r=>setImmediate(r));
const clone=(S,o={})=>S.boss({id:'c1',name:'타락천사 기사',boss:false,r61Clone:true,r61Summon:{kind:'clone',owner:'b1'},r61CloneSource:'x',hp:60,maxHp:60,x:2,y:1,...o});
const draw=(S,list)=>{S.W.time+=dt;S.pump();const c=list.flatMap(e=>S.cmds(e).filter(q=>String(q.key).includes(':'+e.id)||String(q.key)==='body:'+e.id));S.r.render({time:S.W.time,commands:c});S.frame++;return S.r.commands.drawn.map(q=>String(q.key)).filter(k=>k.startsWith('body:'));};
const run=async(S,list,m,every)=>{for(let i=0;i<m;i++){const l=draw(S,list);every?.(i,l);await tick();}};
const seat=(S,id)=>[K,K+'~1',K+'~2'].map(k=>S.api.live(k)).find(L=>L?.eid===id&&L.state==='ready'&&L.quad?.visible),A=(S,id)=>{const L=seat(S,id);return L?L.quad.material.uniforms.uA.value:NaN;};
const start=async(k=1)=>{const S=await stage({kid:K,room:{id:'last301',layer:'STORY',enemies:[]},storage:ON}),e=S.boss();await S.ready(e);const cs=Array.from({length:k},(_,i)=>clone(S,{id:'c'+(i+1),x:2-i*4}));await run(S,[...cs,e],60);return [S,e,cs];};
(async()=>{
 // ① 평소에는 본체도 분신도 또렷하다
 const [S,e,[c]]=await start();ok(A(S,'b1')>.99&&A(S,'c1')>.99,'평소에는 둘 다 또렷함',[A(S,'b1'),A(S,'c1')]);
 // ② 빈틈이 열리면 .4초 안에 분신만 옅어지고, 도중에 튀지 않는다
 const pos=[c.x,c.y,c.hp];let step=0,last=A(S,'c1'),body=1;const watch=()=>{const a=A(S,'c1');step=Math.max(step,Math.abs(a-last));last=a;body=Math.min(body,A(S,'b1'));};
 e.r1640Open=S.W.time+3;await run(S,[c,e],24,watch);ok(A(S,'c1')<=.3,'.4초 뒤 분신은 옅음',+A(S,'c1').toFixed(3));ok(A(S,'c1')>=.12,'아주 사라지지는 않음(어디 있는지는 보임)',+A(S,'c1').toFixed(3));ok(body>.99,'본체는 내내 또렷함',body);
 await run(S,[c,e],140,watch);ok(A(S,'c1')<=.3,'빈틈 내내 옅음',+A(S,'c1').toFixed(3));
 ok(seat(S,'c1')?.x===c.x&&seat(S,'c1')?.y===c.y&&pos.join()===[c.x,c.y,c.hp].join(),'자리와 체력은 그대로',[c.x,c.y,c.hp]);
 // ③ 빈틈이 닫히면 .5초 안에 돌아온다
 await run(S,[c,e],20,watch);await run(S,[c,e],30,watch);ok(A(S,'c1')>.99,'닫히면 다시 또렷함',+A(S,'c1').toFixed(3));ok(step<.09,'한 장면에 튀지 않음',+step.toFixed(3));
 // ④ 경계: 이미 지난 빈틈·깨진 값·0 은 아무 일도 아니다
 for(const v of [0,S.W.time-.01,NaN,undefined,null]){e.r1640Open=v;await run(S,[c,e],20);ok(A(S,'c1')>.99,'빈틈이 아니면 그대로 '+v,A(S,'c1'));}
 // ⑤ 빈틈 도중에 갓 나온 분신은 처음부터 옅다(짙게 번쩍이지 않음)
 {S.W.room.enemies=S.W.room.enemies.filter(q=>q!==c);await run(S,[e],10);e.r1640Open=S.W.time+3;await run(S,[e],30);const d=clone(S,{id:'n1',x:1});let top=0;await run(S,[d,e],40,()=>{const a=A(S,'n1');if(a>top)top=a;});ok(top>0&&top<=.32,'빈틈 도중에 나온 분신도 옅게 나옴',+top.toFixed(3));}
 // ⑥ 분신 둘 다, 그리고 본체가 쓰러지면 남은 분신은 다시 또렷하다
 {const [S,e,[a,b]]=await start(2);e.r1640Open=S.W.time+9;await run(S,[a,b,e],40);ok(A(S,'c1')<=.3&&A(S,'c2')<=.3,'분신 둘 다 옅음',[A(S,'c1'),A(S,'c2')]);S.kill(e);await run(S,[a,b],50);ok(A(S,'c1')>.99&&A(S,'c2')>.99,'본체가 쓰러지면 남은 분신은 또렷함',[A(S,'c1'),A(S,'c2')]);ok(S.finite()&&!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);}
 // ⑦ 주인이 적혀 있지 않은 분신은 이름이 같은 본체를 따른다
 {const S=await stage({kid:K,room:{id:'last301',layer:'STORY',enemies:[]},storage:ON}),e=S.boss();await S.ready(e);const c=clone(S,{r61Summon:null});await run(S,[c,e],60);e.r1640Open=S.W.time+3;await run(S,[c,e],30);ok(A(S,'c1')<=.3,'주인 표시가 없어도 옅어짐',+A(S,'c1').toFixed(3));}
 // ⑧ 영웅이 부른 손님(R2860)이 같은 모델을 쓰면 옅어지지 않는다: 손님은 분신이 아니라 우리 편이다
 {const [S,e]=await start(0),g={id:'g1',guest:true,name:'손님',x:-1,y:1,hp:1,maxHp:1,state:'idle',flash:0},o={zone:'last301',name:'타락천사 기사'},go=async m=>{for(let i=0;i<m;i++){S.W.time+=dt;S.pump();S.api.invite(g,o);const c=[e,g].flatMap(q=>S.cmds(q).filter(r=>String(r.key).includes(':'+q.id)));S.r.render({time:S.W.time,commands:c});S.frame++;await tick();}},G=()=>S.api.live(K+'~g');
  await go(60);const before=G()?.quad?.visible?G().quad.material.uniforms.uA.value:NaN;ok(before>.99,'손님이 새 3D 로 섬',before);e.r1640Open=S.W.time+3;await go(40);const v=G()?.quad?.material.uniforms.uA.value;ok(v>.99,'본체의 빈틈에도 손님은 또렷함',v);ok(!S.api.inspect().lastError,'손님과 함께 있어도 오류 없음',S.api.inspect().lastError);}
 console.log(fail?`FAIL ${fail}/${n}`:`ALL PASS ${n}`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});

'use strict';
/* R2604 새 3D 보스와 다른 몹의 앞뒤는 한 가지다: 영웅 둘레 네모의 안과 밖에서 앞뒤가 뒤집혀 몹이 반듯하게 잘려 보이지 않는다.
 * 전: 영웅이 보스 앞에 서면 영웅 둘레 네모 안에서만 보스를 '영웅 바로 뒤' 깊이로 재고 밖은 늘 맨 위에 그렸다. 그래서 깊이를 적는 다른 몹(엔진의 2D 몸·새 3D 몹)이나 뒤쪽 벽은
 *     네모 안에서는 보스 앞에, 밖에서는 보스 뒤에 보였다(백이온이 부른 'ID 잔류 점액체'의 머리카락이 가로로 잘림).
 * 후: ① 보스보다 앞에 선 2D 몸은 어디서나 보스 앞 ② 보스보다 뒤에 선 2D 몸·3D 몹·벽은 어디서나 보스 뒤 ③ 영웅은 전처럼 온전히 보스 앞
 *     ④ 다른 몹이 없으면 전과 값이 같다 ⑤ 몹이 들고 날 때 튀지 않는다 ⑥ 자리 값이 깨져도 전처럼 그린다 */
const {stage}=require('../r1590/stage.cjs');
let n=0,bad=0;const ok=(m,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+m+(p&&d===undefined?'':' '+JSON.stringify(d)));};
const dt=1/60,S2=Math.SQRT1_2;
(async()=>{
 const S=await stage({kid:'rootkeeper',room:{id:'dist00',layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:'뿌리의 문지기'}),T=S.T,W=S.W,P=W.player;e.x=6;e.y=6;
 // 자리: 앞(보는 쪽)으로 a, 화면 오른쪽으로 b (보스에서 잰 칸)
 const at=(a,b)=>({x:6+(a+b)*S2,y:6+(a-b)*S2}),hero=(a,b)=>Object.assign(P,at(a,b),{hp:100,visible:true});
 let extra=[];const cmds=S.cmds;S.cmds=(q,x)=>{const c=cmds(q,x);c.splice(c.length-1,1);c.push(...extra);return c;};
 hero(3,0);await S.ready(e);const run=k=>{for(let i=0;i<k;i++)S.draw(dt,e);};run(30);
 const cam=S.r.camera,H=S.r.projection.height,Wd=H*(cam.right-cam.left)/(cam.top-cam.bottom),ndc=(x,h,y)=>{const v=new T.Vector3(x,h,y).project(cam);return [v.x,v.y,v.z*.5+.5];},px=q=>[(q[0]+1)/2*Wd,(1-q[1])/2*H];
 const card=()=>S.r.scene.getObjectByName('r1590-boss3d-card'),L=()=>S.live();
 // 셰이더(CFS 끝의 gl_FragDepth)를 그대로 옮긴 것: 네모마다 깊이를 내고 가장 먼 것을 쓴다
 const one=(b,d,q)=>!b||!d?0:q[0]>b.x&&q[0]<b.z&&q[1]>b.y&&q[1]<b.w?Math.min(1,Math.max(0,d.x+Math.min(0,(q[1]-d.y)*d.z)-Math.max(0,q[1]-d.y)*(d.w||0))):0;
 const deep=q=>{const u=card().material.uniforms;return Math.max(one(u.uHb.value,u.uHz.value,q),...(u.uMb?u.uMb.value.map((b,i)=>one(b,u.uMz.value[i],q)):[]));};
 const front=q=>card().material.depthTest===true&&q[2]<deep(q),inBox=q=>{const b=card().material.uniforms.uHb.value;return card().material.depthTest&&q[0]>b.x&&q[0]<b.z&&q[1]>b.y&&q[1]<b.w;};
 // 엔진의 2D 몸: 발 자리를 지나 카메라를 똑바로 보는 판(깊이는 어디서나 발 자리의 깊이)
 const flat=(id,p,o={})=>{const f=ndc(p.x,0,p.y),[x,y]=px(f),w=o.w||200,h=o.h||150,Q=[[x-w/2,y-h],[x+w/2,y-h],[x+w/2,y],[x-w/2,y]];return {c:{kind:'image',key:'body:'+id,sourcePath:'assets/x/'+id+'.webp',points:Q,order:9,style:{globalAlpha:o.alpha??1},spatialRole:'body',owner:{kind:o.kind||'enemy',id:(o.kind||'enemy')+':'+id,x:p.x,y:p.y,renderHeight:0,alive:true}},
  pts:(()=>{const o=[];for(let i=1;i<16;i++)for(let j=1;j<12;j++)o.push([(x-w/2+w*i/16)/Wd*2-1,1-(y-h+h*j/12)/H*2,f[2]]);return o;})()};};
 // 새 3D 몹: 발 자리에 똑바로 선 몸(높이 0~2.2, 두께 ±.3), 다른 덧씌우기처럼 장면에 모둠으로 있다
 const solid=(id,p)=>{const g=new T.Group();g.name='r1410-mob3d:'+id;g.visible=true;S.r.scene.add(g);const m={id,name:'다른 몹 '+id,x:p.x,y:p.y,hp:50};W.room.enemies.push(m);const o=[];for(let h=.1;h<=2.2;h+=.15)for(let b=-.6;b<=.6;b+=.2)for(const a of [-.3,0,.3])o.push(ndc(p.x+(a+b)*S2,h,p.y+(a-b)*S2));return {pts:o,off(){g.removeFromParent();W.room.enemies=W.room.enemies.filter(q=>q!==m);},m,g};};
 const heroPts=()=>{const o=[];for(let h=.05;h<1.75;h+=.1)for(const [a,b] of [[0,0],[.1,.25],[.1,-.25],[-.1,0]])o.push(ndc(P.x+(a+b)*S2,h,P.y+(a-b)*S2));return o;},all=(A,f)=>A.every(f),part=(A,f)=>A.filter(f).length+'/'+A.length;
 // ── 다른 몹이 없으면 전과 같다
 hero(1.2,0);run(30);const base={d:card().material.uniforms.uHz.value.toArray(),b:card().material.uniforms.uHb.value.toArray()};
 {const z=ndc(P.x-.55*S2,.02,P.y-.55*S2);ok('몹이 없으면 영웅 .55칸 뒤를 같은 깊이로 잰다(전과 같음)',Math.abs(base.d[0]-z[2])<1e-5&&!(base.d[3]>0),base.d);ok('영웅이 온전히 보임',all(heroPts(),front));}
 // ── ① 앞에 선 2D 몸
 for(const [t,ha,hb,ma,mb] of [['영웅 옆 왼쪽',1.0,.6,.7,-.5],['영웅 옆 오른쪽',.6,-.5,.45,.7],['보스 바로 앞',.4,.9,.25,-.2],['영웅보다 앞',.5,.2,1.4,-.4]]){hero(ha,hb);const m=flat('m1',at(ma,mb));extra=[m.c];run(24);const I=m.pts.filter(inBox),O=m.pts.filter(q=>!inBox(q));
  ok('앞에 선 2D 몸은 네모 안팎 모두 보스 앞: '+t,all(m.pts,front)&&I.length>0&&O.length>0,[part(I,front),part(O,front)]);ok('　영웅도 온전히 보임: '+t,all(heroPts(),front),part(heroPts(),front));}
 // 영웅이 보스 뒤에 있어도(네모가 없어도) 앞의 몹은 앞
 {hero(-1.5,.3);const m=flat('m1',at(.8,.1));extra=[m.c];run(24);ok('영웅이 뒤에 있을 때도 앞에 선 2D 몸은 보스 앞',all(m.pts,front),part(m.pts,front));ok('　뒤에 선 영웅은 전처럼 보스 뒤',!heroPts().filter(q=>!m.c.points||q[0]<m.pts[0][0]||q[0]>m.pts[m.pts.length-1][0]).some(front));}
 // 두 마리까지 함께
 {hero(1,0);const a=flat('m1',at(.6,-1.1),{w:90}),b=flat('m2',at(.8,1.1),{w:90});extra=[a.c,b.c];run(24);ok('앞에 선 2D 몸 둘',all(a.pts,front)&&all(b.pts,front),[part(a.pts,front),part(b.pts,front)]);}
 // ── ② 뒤에 선 것
 for(const [t,ha,hb,ma,mb] of [['영웅이 나란히',.15,.5,-.3,-.1],['영웅이 조금 앞',.35,-.4,-.1,.3],['영웅이 멀리 앞',2,0,-.3,.2]]){hero(ha,hb);const m=flat('m1',at(ma,mb));extra=[m.c];run(40);ok('뒤에 선 2D 몸은 네모 안팎 모두 보스 뒤: '+t,!m.pts.some(front),part(m.pts,front));ok('　영웅은 온전히 보임: '+t,all(heroPts(),front),part(heroPts(),front));}
 extra=[];
 for(const [t,ha,hb,ma,mb] of [['바로 뒤',.6,.3,-.45,-.2],['한 칸 뒤',.5,-.3,-1,.2],['나란한 영웅',.1,.5,-.8,0],['멀리 앞선 영웅',1.4,0,-.5,.1]]){hero(ha,hb);const m=solid('t1',at(ma,mb));run(40);const I=m.pts.filter(inBox);ok('뒤에 선 3D 몹은 네모 안에서도 보스 뒤: '+t,I.length>0&&!I.some(front),part(I,front));ok('　영웅은 온전히 보임: '+t,all(heroPts(),front),part(heroPts(),front));
  m.g.visible=false;run(60);ok('　그 몹이 3D 로 그려지지 않으면 전과 같다: '+t,!(card().material.uniforms.uHz.value.w>1e-4),card().material.uniforms.uHz.value.w);m.off();}
 // 벽
 {const wall=-.7;W.explorationBlocked=(x,y)=>((x-6)+(y-6))*S2<wall;const pts=[];for(let h=.05;h<=1.9;h+=.15)for(let b=-1.2;b<=1.2;b+=.3)pts.push(ndc(6+(wall+b)*S2,h,6+(wall-b)*S2));
  for(const [t,a,b] of [['가까이',.45,.3],['두 칸 앞',1.1,0],['나란히',.1,.6]]){hero(a,b);run(60);const I=pts.filter(inBox);ok('보스 뒤 벽은 네모 안에서도 보스를 자르지 않음: '+t,!I.some(front),part(I,front));ok('　영웅은 온전히 보임: '+t,all(heroPts(),front),part(heroPts(),front));}delete W.explorationBlocked;}
 // 가구(2D 판)는 앞뒤 어디에 있든 보스를 자르지 않는다(전과 같은 약속)
 for(const [t,a] of [['영웅 바로 뒤',.45],['보스 뒤',-.2]]){hero(.7,0);const m=flat('table',at(a,.2),{kind:'prop',h:80});extra=[m.c];run(60);ok('가구는 보스를 자르지 않음: '+t,!m.pts.some(front),part(m.pts,front));}
 extra=[];
 // ── 무기: 다른 것이 없으면 영웅이 뒤로 뻗은 칼(보스 쪽 .5칸, 높이 1.2)이 전처럼 보인다
 {hero(1.4,0);run(60);ok('보스 쪽으로 뻗은 칼이 보임',front(ndc(P.x-.8*S2,1.2,P.y-.8*S2))&&front(ndc(P.x-.5*S2,.6,P.y-.5*S2)));}
 // ── ⑤ 튀지 않음
 {hero(.9,0);run(60);const u=()=>card().material.uniforms.uHz.value.toArray(),m=solid('t2',at(-.5,.1));let k=0,p=u();for(let i=0;i<40;i++){run(1);const q=u();k=Math.max(k,Math.abs(q[0]-p[0])*200);p=q;}ok('몹이 다가와도 깊이가 한 장면에 .12칸 넘게 튀지 않음',k<.12&&k>0,+k.toFixed(4));m.off();run(90);ok('떠나면 전으로 돌아옴',!(card().material.uniforms.uHz.value.w>1e-3));}
 // ── ⑥ 깨진 값
 {hero(1.2,0);run(60);const w=()=>card().material.uniforms.uHz.value.toArray().slice(0,3),a=w();const m=flat('m1',at(.6,.3));for(const [t,c] of [['자리가 NaN',{...m.c,owner:{...m.c.owner,x:NaN}}],['점이 없음',{...m.c,points:undefined}],['주인이 없음',{...m.c,owner:null}],['점이 깨짐',{...m.c,points:[[NaN,1],[2,3]]}]]){extra=c.owner===null?[{kind:'image',key:'z',spatialRole:'body',points:m.c.points,order:1,style:{},owner:{kind:'x',id:'x'}}]:[c];run(3);const b=w();ok('깨진 명령이어도 그대로: '+t,card().visible&&b.every((v,i)=>Math.abs(v-a[i])<1e-6)&&!(S.api.inspect().errors>0),b);}extra=[];
  const bad9={id:'q',name:'x',x:NaN,y:1,hp:3};W.room.enemies.push(bad9,null);W.explorationBlocked=()=>{throw Error('막힘');};run(3);ok('적 목록이나 벽 묻기가 깨져도 그대로',card().visible&&card().material.depthTest===true);delete W.explorationBlocked;W.room.enemies=[e];}
 // 옅은 몹(깊이를 적지 않음)은 세지 않는다
 {hero(-1.5,0);extra=[flat('m1',at(.8,0),{alpha:.5}).c];run(5);ok('반쯤 비치는 몹은 깊이를 적지 않으므로 전처럼',card().material.depthTest===false);extra=[];run(2);}
 // 겹쳐 그리는 옅은 무기 그림(over)은 앞의 몹 위에 덧그려지지 않는다
 {hero(.05,.9);const m=flat('m1',at(.7,-.6));extra=[m.c];run(10);const o=S.r.scene.getObjectByName('r1590-boss3d-over'),u=o.material.uniforms,D=q=>Math.max(one(u.uHb.value,u.uHz.value,q),...(u.uMb?u.uMb.value.map((b,i)=>one(b,u.uMz.value[i],q)):[]));const O=m.pts.filter(q=>!inBox(q));ok('나란할 때 덧그림은 앞의 몹 자리에 번지지 않음',o.visible&&O.length>0&&!O.some(q=>q[2]<D(q)),O.length);extra=[];}
 // ── 셈이 가볍다
 {hero(.6,0);for(let i=0;i<40;i++)W.room.enemies.push({id:'c'+i,name:'떼 '+i,x:6+Math.cos(i)*1.5,y:6+Math.sin(i)*1.5,hp:9});extra=Array.from({length:40},(_,i)=>flat('c'+i,{x:6+Math.cos(i)*1.5,y:6+Math.sin(i)*1.5}).c);W.explorationBlocked=()=>false;const crowd=[W.room.enemies,extra,W.explorationBlocked],lap=on=>{[W.room.enemies,extra,W.explorationBlocked]=on?crowd:[[e],[],undefined];run(20);const c=process.hrtime.bigint();run(200);return Number(process.hrtime.bigint()-c)/2e8;};/* 처음 몇백 장면은 엔진(V8)이 글을 풀이하느라 느리다: 데운 뒤 번갈아 네 번 재어 가장 빠른 것끼리 견준다 */lap(true);lap(false);lap(true);let full=9,bare=9;for(let i=0;i<4;i++){full=Math.min(full,lap(true));bare=Math.min(bare,lap(false));}W.room.enemies=[e];extra=[];delete W.explorationBlocked;ok('몹 40마리가 둘러싸도 한 장면에 .25ms 넘게 늘지 않음',full-bare<.25,[+full.toFixed(3),+bare.toFixed(3)]);}
 // ── 셰이더 글과 이 검사의 셈이 같은 식인지
 {const f=card().material.fragmentShader;ok('셰이더가 네모 셋 가운데 가장 먼 깊이를 쓴다',/float D9\(vec4 b,vec4 z\)/.test(f)&&f.includes('clamp(z.x+min(0.,(vN.y-z.y)*z.z)-max(0.,vN.y-z.y)*z.w,0.,1.)')&&f.includes('gl_FragDepth=max(D9(uHb,uHz),max(D9(uMb[0],uMz[0]),D9(uMb[1],uMz[1])));'));}
 console.log(`R2604 ${n-bad}/${n}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 멈춤 '+(e&&e.stack||e));process.exit(1);});

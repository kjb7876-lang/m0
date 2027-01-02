/* R4527 벗겨지는 막 — 사용자 2027-01-01 "응 너 추천대로 개선조화롭게적용"(몸을 감싼 막과 둘레의 부술 것: 어울리는 보스 한둘, 2페이즈로 바뀔 때 한 번만).
 * 둘레의 물건을 부숴야 보스가 약해지는 기믹은 이미 있다(R1640·R2510: 정본의 물건을 베면 빈다). 새 규칙을 하나 더 얹지 않고, 그 첫 번째(둘째 국면)에 몸을 감싼 막이 눈에 보이게 한다.
 *  한리안·백이온(cult03): 지키는 회로가 살아 있는 동안 황금 방벽의 판이 몸을 돌며 감싼다 · 중앙이주 코어(u206): 되감는 선이 남은 만큼 테이프가 몸을 친친 감는다.
 * 하나 벨 때마다 한 겹이 금빛으로 튀어 벗겨지고, 마지막 하나에 막이 통째로 터지며 길게 빈다(빈틈은 기믹의 것 그대로, 더하지 않는다). 피해 몫과 시간은 건드리지 않는다. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRIAL_C_R4527__)return;
const Z=window.__STORYWORLD_BOSS_TRIAL_R4523__;if(!Z?.add)return;const{T,G,stats,halt,gone,mix,near}=Z.kit,TAU=Math.PI*2;Object.assign(stats,{shells:0,peeled:0,burst:0,faded:0});
const RULE=Object.freeze({layers:3,r:.92,h:1.15,
 /* 금빛은 기회의 빛이라, 막혀 있는 동안은 붉은 신경 줄과 검붉은 판으로 감싸고 벗겨질 때만 금빛으로 튄다 */'c103-boss':Object.freeze({cell:'bit',plates:4,row:'nerve',tint:[1.35,.42,.36]}),'u206-mid':Object.freeze({cell:null,plates:0,row:'tape',tint:[1,1,1]})});
const spent=new WeakSet();/* 한 싸움에 한 번: 첫 국면으로 돌아오면 다시 */
const GIM=()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__;
const shell=id=>S=>{const P=RULE[id],v={on:false,act:null,left:0,need:0,layers:[],t0:0,hit:-9};
 const act=()=>{const a=G(()=>GIM().peek(),null);return a&&a.e===S.e&&a.phase==='live'&&a.spots?.length?a:null;},whole=a=>a.spots.filter(s=>s.broke==null).length;
 const wrap=Q=>{v.on=true;spent.add(S.e);v.t0=T();stats.shells++;const{C,K}=Q.S.D;v.layers=[];for(let l=0;l<RULE.layers;l++){const L=[];/* 한 겹 = 몸을 비스듬히 두르는 띠 둘과 그 위를 도는 판 */for(let j=0;j<2;j++){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(S.e.x,1,S.e.y)),row:K[P.row],w:.34,w1:.34,rep:.3,flow:1.2+.4*l,sway:0,grow:0,speed:3.5,a:.95,add:.18,front:j?1:0,kind:'r4527-band',i:l*2+j});if(s){s.l=l;s.j=j;L.push(s);}}
   if(P.cell&&!Q.low())for(let j=0;j<P.plates;j++){const q=Q.thing({x:S.e.x,y:S.e.y,h:1,cell:C[P.cell],s:.62,in:.35,out:.2,tint:[...P.tint],kind:'r4527-plate',i:l*10+j,move:(o,dt)=>{if(S.e.hp<=0&&v.on)drop();place(o,l,j,dt);}});if(q){q.tint=[...P.tint];L.push(q);}}v.layers.push(L);}
  Q.noise(.14,.7,500,1900,'bandpass');Q.clank(1);Q.chime(2,.7);};
 const turn=l=>(T()-v.t0)*(l%2?-1.5:1.3)+l*1.1,tilt=(l,a)=>.34*Math.sin(a-l*TAU/3),flash=()=>Math.max(0,1-(T()-v.hit)/.25);
 const place=(o,l,j,dt)=>{const a=turn(l)+j/P.plates*TAU,r=RULE.r+.12,k=near(dt,14);o.x=mix(o.x,S.e.x+Math.cos(a)*r,k);o.y=mix(o.y,S.e.y+Math.sin(a)*r,k);o.h=RULE.h+(l-1)*.42+tilt(l,a);o.rot=.16*Math.sin(a*2);o.front=Math.cos(a)+Math.sin(a)>0?1:0;const f=flash();for(let i=0;i<3;i++)o.tint[i]=P.tint[i]*(1+f);};
 const lay=()=>{const f=flash();v.layers.forEach((L,l)=>{for(const s of L){if(!s.p)continue;const b=turn(l)+s.j*Math.PI,d=Math.PI*.98,r=RULE.r,q=4/3*Math.tan(d/4)*r,y=a=>RULE.h+(l-1)*.42+tilt(l,a),p=s.p,c0=Math.cos(b),s0=Math.sin(b),c1=Math.cos(b+d),s1=Math.sin(b+d);p[0][0]=S.e.x+c0*r;p[0][1]=y(b);p[0][2]=S.e.y+s0*r;p[3][0]=S.e.x+c1*r;p[3][1]=y(b+d);p[3][2]=S.e.y+s1*r;p[1][0]=p[0][0]-s0*q;p[1][1]=y(b+d*.33);p[1][2]=p[0][2]+c0*q;p[2][0]=p[3][0]+s1*q;p[2][1]=y(b+d*.67);p[2][2]=p[3][2]-c1*q;s.add=.18+.6*f;}});};
 const scatter=(Q,L,hard)=>{for(const o of L){if(o.p){Q.pluck(o,.5);gone(o,.25);}else{const a=Math.atan2(o.y-S.e.y,o.x-S.e.x);o.move=null;o.tint=[2.3,1.85,.6];o.vx=Math.cos(a)*(hard?5:3.4);o.vy=Math.sin(a)*(hard?5:3.4);o.vh=2.6;o.g=7;o.spin=6;gone(o,.7);}}};
 const peel=Q=>{const L=v.layers.pop();if(!L)return;stats.peeled++;v.hit=T();scatter(Q,L,false);halt(35);Q.spray(S.e.x,1.4,S.e.y,Q.S.D.C.spark,Q.low()?4:8,4,{s:.24,add:.7,flat:.6,tint:[1.7,1.4,.6]});Q.clank(1.2);Q.chime(4+v.need-v.left,.9);Q.shake(.2);};
 const burst=Q=>{stats.burst++;for(const L of v.layers)scatter(Q,L,true);v.layers=[];v.on=false;halt(65);Q.shake(.6);Q.jolt(S.e.x,S.e.y,1.3);Q.thump(1.5);Q.clank(1.8);[7,9].forEach((n,k)=>Q.on1(Q.S.t+.02+k*.07,()=>Q.chime(n,1)));Q.spray(S.e.x,1.3,S.e.y,Q.S.D.C.spark,Q.low()?7:16,5.4,{s:.28,add:.7,flat:.6,tint:[1.7,1.4,.6]});};
 const drop=()=>{for(const L of v.layers)for(const o of L){o.move=null;gone(o,.35);}v.layers=[];v.on=false;};
 return{v,name:'shell',ready:()=>false,begin:()=>false,every(Q){if(!(S.stage>0))spent.delete(S.e);const a=act();if(!v.on){if(a&&!spent.has(S.e)&&S.stage>0&&Q.things.length<104&&Q.strands.length<66){v.act=a;v.need=v.left=whole(a);if(v.left)wrap(Q);}return;}
   if(S.e.hp<=0){drop();return;}const left=whole(v.act);if(left<v.left){const want=Math.ceil(left/v.need*RULE.layers);v.left=left;if(left===0){burst(Q);return;}while(v.layers.length>want)peel(Q);}
   /* 다 못 베고 때가 지나면 조용히 가라앉는다 */if(G(()=>GIM().peek(),null)!==v.act||v.act.phase!=='live'){if(whole(v.act)===0)burst(Q);else{stats.faded++;drop();}return;}lay();},
  holds:()=>false,lazy:()=>false,hollow:()=>false,busy:()=>false,deep:()=>0,hit(){},end(){drop();v.act=null;},look:()=>({on:false,shell:v.on,layers:v.layers.length,left:v.left,need:v.need,done:spent.has(S.e)})};};
for(const id of['c103-boss','u206-mid'])Z.add(id,shell(id));
window.__STORYWORLD_BOSS_TRIAL_C_R4527__=Object.freeze({revision:'R4527',pure:Object.freeze({RULE})});
})();

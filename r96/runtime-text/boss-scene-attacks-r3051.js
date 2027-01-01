/* R3051 1부 보스 열의 연출을 이용한 공격. 틀(차례·피해 상한·끄기)은 R3050 것을 그대로 쓰고, 장면에 서 있던 것마다 때리는 방법만 더한다.
 *  거미동굴: 거미줄이 머리 위에서 엇갈려 조이고, 매달린 고치가 떨어진다 · 늪: 물밑의 손이 발목을 잡고, 얼굴들이 물결을 타고 밀려온다
 *  무너진 성: 끊어진 사슬이 방을 쓸고, 일곱 그림자가 둘러서서 좁혀 온다 · 되살아난 밤: 동료의 칼이 뽑혀 하나씩 날아들고, 무덤의 손이 붙잡는다
 *  일곱 기둥: 불이 기둥에서 뛰어내리고, 사슬이 엇갈려 조인다 · 추락: 불이 땅을 가르며 달려오고, 바위가 떨어진다
 *  병원: 매달린 등이 떨어지고, 두 얼굴의 커튼이 양옆에서 닫힌다 · 주사실: 금빛 줄이 파고들고, 약병이 쏟아진다
 *  중독의 도시: 스스로를 속이던 말이 띠가 되어 후려치고, 유리 조각이 날아든다 · 천사의 가면: '수천 개의 얼굴'(R1239)에 장면의 얼굴들이 함께 달려들어 조인다
 * 바닥 예고는 없다. 맞기 .9초 넘게 앞서 그것이 들리고, 휘고, 떠는 모습이 예고다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__;if(!F?.kit||!U||!N?.kit||window.__STORYWORLD_SCENE_ATTACKS_R3051__)return;
const Q=F.kit,{row}=U,{V,clamp,mix,ease,rnd,TAU,strands,things,pluck,cut,thing,spray,of,chime,clank,thump,noise,rumble,whoosh,low}=Q,{now,as,claim,hits,touch,impact,own,lay,blend,near,cube,span,side,deep,K,C,P}=N.kit;
/* veil = 끝을 흐린다(2 면 밑동까지). 장면 틀의 strand 는 이 값을 받지 않아 만든 뒤에 적는다 */const strand=o=>{const s=Q.strand(o);if(s&&o.veil)s.veil=o.veil;return s;};
const SX=Math.SQRT1_2,HIT=1.1,BLOW=.35,few=(n,m=1)=>low()?Math.max(m,Math.ceil(n/2)):n,tone=(v,t=[1,1,1])=>Array.isArray(v)?v:t;
const boss=()=>now().e,dirTo=(x,y)=>{const e=boss(),a=x-e.x,b=y-e.y,l=Math.hypot(a,b)||1;return[a/l,b/l];};
/* 영웅을 좇다가 lock 에 멈추는 겨냥. lead 초만큼 앞질러 읽는다 */
const aimer=(lock,lead=0)=>{const p=P(),m={x:p.x,y:p.y,tick(dt){const A=now();if(A.t>=lock)return;const h=P(),w=near(dt,8);m.x+=(h.x+A.v[0]*lead-m.x)*w;m.y+=(h.y+A.v[1]*lead-m.y)*w;}};return m;};
/* 장면의 물건을 빌려 온다. 끝나면 처음 자리로. 그 사이 장면이 스스로 그 물건을 움직이기 시작했으면(국면 전환) 그대로 둔다 */
/* lit = 어두운 방에서 움직이는 동안만 밝게 */const borrow=(q,f,lit)=>{const A=now();claim(q,A);const was={move:q.move,x:q.x,y:q.y,h:q.h,s:q.s,rot:q.rot,a:q.a,base:q.base,front:q.front,hang:q.hang,spin:q.spin,rise:q.rise,riseTo:q.riseTo,flip:q.flip,tint:q.tint},rope=q.hang?q.hang.p.map(v=>[...v]):null,mine=(v,dt)=>as(A,f,v,dt,was);if(q.base)was.mid=q.h+q.s*.42;else was.mid=q.h;const thick=was.hw=q.hang?[q.hang.w,q.hang.w1,q.hang.add]:null;q.hang=null;q.spin=0;q.move=mine;if(lit)q.tint=q.tint.map((v,i)=>v*lit[i]);
 A.back.push(()=>{if(q.move!==mine)return;const{mid,...w}=was;Object.assign(q,w);if(rope&&was.hang)was.hang.p.forEach((v,i)=>v.splice(0,3,...rope[i]));if(thick&&was.hang)[was.hang.w,was.hang.w1,was.hang.add]=thick;});return was;};
/* 화면에서 (dx,dy,dh) 쪽을 가리키는 각도(라디안, 오른쪽 0, 위 +) */
const face=(dx,dy,dh)=>Math.atan2(1.1*dh-.5*deep(dx,dy),side(dx,dy));
/* 부딪힌 자리: 장면의 조각이 튄다 */
const crash=(x,y,o={})=>{Q.jolt(x,y,o.v??1);for(const[c,n,v,s,leaf]of o.bits||[]){if(C()[c]!==undefined)spray(x,o.h??.2,y,C()[c],few(n),v,{s,leaf:!!leaf});}if(C().spark!==undefined)spray(x,o.h??.3,y,C().spark,few(o.fire??5),4.6,{s:.2,add:.6,flat:.6});/* ring = 맞은 자리 둘레로 튀어 오르는 띠. 영웅 몸 위는 비워 두는 규칙이 있어, 닿은 순간은 몸 바깥에서 보여야 한다 */if(o.ring)for(let i=0,n=low()?4:7;i<n;i++){const a=(i+rnd(.3))/n*TAU,c=Math.cos(a),q=Math.sin(a),h=rnd(1.7,1.1);own(strand({p:[V(x+c*.5,-.05,y+q*.5),V(x+c*.95,h*.75,y+q*.95),V(x+c*1.5,h,y+q*1.5),V(x+c*2.15,.2,y+q*2.15)],row:K()[o.ring],w:.62,w1:.16,speed:8,life:.5,sway:0,rep:.3,a:.95,add:o.ringAdd??0,kind:'r3051-ring',i}));}thump(o.v??1);impact(o.shake??.38);o.sound?.();};
const HIT_R=(m,r)=>h=>Math.hypot(h.x-m.x,h.y-m.y)<r;

// ── 때리는 방법 ──
/* 끄기(옛날처럼 머리 위에서): */let limbs=(()=>{try{return localStorage.getItem('storyworld.r4522.limb')!=='off';}catch{return true;}})();
// ── 촉수(R4522, 사용자 2027-01-01 "장식이 영웅 머리위에 떠다니는게 아니라 연출장식과이어져서 마치 촉수처럼") ──
/* 뿌리: 공격 전부터 무대에 서 있던 줄의 한 점이나 물건의 몸통. 그것이 흔들리면 함께 흔들린다. 영웅 위가 아니라 둘레에서, 서로 벌어진 자리를 고른다 */
const bend3=(p,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[0,1,2].map(j=>a*p[0][j]+b*p[1][j]+c*p[2][j]+d*p[3][j]);};
const planted=q=>q.life===Infinity&&!q.lent&&!(q.a<.15)&&!/^r\d/.test(q.kind||'');
/* 나르는 길: 높이 들린 것은 영웅 둘레 z 칸 안으로 들어오지 않고 옆으로 돌아간다 */
const aside=(g,z,sg=1)=>{const h=P(),a=g[0]-h.x,b=g[2]-h.y,w=Math.hypot(a,b);z*=span(g[1],.5,1.1);if(w<z){const k=ease(1-w/z),ux=mix(w>.01?a/w:0,sg*SX,k),uy=mix(w>.01?b/w:0,-sg*SX,k),q=Math.hypot(ux,uy)||1;g[0]=h.x+ux/q*z;g[2]=h.y+uy/q*z;}return g;};
/* 쥘 물건은 영웅 머리 위나 발치가 아니라 세 칸쯤 떨어진 곳에서 고른다 */const spare=L=>{const h=P(),f=q=>{const d=Math.hypot(q.x-h.x,q.y-h.y);return Math.abs(d-3)+(d<2?6-d*2:0);};return L.sort((a,b)=>f(a)-f(b));};
/* 줄이 영웅을 넘어 지나가지 않게: 뿌리에서 to 까지의 길이 영웅 곁을 스치는가 */const cross=(p,to)=>{if(!to)return 0;const h=P(),a=to[0]-p[0],b=to[1]-p[2],l=a*a+b*b||1,k=clamp(((h.x-p[0])*a+(h.y-p[2])*b)/l);return Math.max(0,1.5-Math.hypot(p[0]+a*k-h.x,p[2]+b*k-h.y))*5;};
function holds(n,want,skip,to){const h=P(),e=boss(),L=[],got=[];for(const s of strands)if(planted(s)&&s.grow>.9)for(const t of[0,.25,.5,.75,1])L.push({at:()=>bend3(s.p,t),pen:want===undefined||s.row===want?0:2.4});for(const q of things)if(planted(q)&&!skip?.includes(q)&&q.s>.7&&(q.base?q.rise>.5:!q.hang))L.push({at:()=>[q.x,q.base?q.s*.42:q.h,q.y],pen:3});
 for(const r of L){const p=r.p=r.at(),d=Math.hypot(p[0]-h.x,p[2]-h.y);r.v=r.pen+(Math.hypot(p[0]-e.x,p[2]-e.y)<1.3?3:0)/* 그의 몸에 붙은 줄보다 방에 박힌 줄 */+Math.abs(d-4)*.5+(d<(p[1]>2.6?2.8:1.9)?6:0)/* 높이 박힌 뿌리가 가까우면 줄이 머리 곁을 스친다 → 더 떨어진 것 */+Math.abs(p[1]-2.2)*.35;}
 while(got.length<n){let best=null,bv=1e9;for(const r of L){let v=r.v;const z=to?.[got.length];if(z)v+=cross(r.p,z)+Math.hypot(r.p[0]-z[0],r.p[2]-z[1])*.45+(to.end?cross(r.p,to.end):0);for(const g of got)v+=Math.max(0,2.6-Math.hypot(g.p[0]-r.p[0],g.p[2]-r.p[2]))*1.4;if(v<bv){bv=v;best=r;}}
  if(!best){/* 무대에 잡을 것이 없으면 보스 뒤 바닥에서 솟는다 */const a=-Math.PI*.75+(got.length-(n-1)/2)*.7,x=e.x+Math.cos(a)*2.6,y=e.y+Math.sin(a)*2.6;best={at:()=>[x,.05,y],p:[x,.05,y]};}/* 무대의 줄이 크게 흔들려도 뿌리는 조금만 따라간다 */const at=best.at,p=[...best.p];got.push({...best,at:()=>{const q=at(),d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),k=d>.22?.22/d:1;return p.map((v,j)=>v+(q[j]-v)*k);}});}return got;}
/* 줄 하나(굵은 것에 가는 것이 감긴다). lay3 = 뿌리에서 끝까지, 높이 솟아 굽이치며 휜다 */
const armRow=o=>{const k=K(),v=k[o.arm??o.row];return v===undefined?Object.values(k)[0]:v;};/* 적지 않으면 그 무대의 첫 줄(거미줄·사슬·전선·창자…) */
const arm=(o,i)=>{const z=()=>[0,0,0,0].map(()=>V(0,-9,0)),L=[own(strand({p:z(),row:armRow(o),w:o.aw??1.2,w1:o.aw1??.46,grow:1,rep:o.arep??.22,flow:0,sway:.02,a:0,add:o.add??0,veil:0,kind:'r3051-arm',i}))];if(o.over&&K()[o.over]!==undefined){/* over = 먹처럼 검은 줄 위에 같은 길로 얹는 결(휘갈긴 글씨): 어두운 바닥에서도 줄이 보인다 */const s=own(strand({p:z(),row:K()[o.over],w:(o.aw??1.2)*1.1,w1:(o.aw1??.46)*1.3,grow:1,rep:o.orep??o.arep??.22,flow:o.flow??0,sway:.02,a:0,veil:0,kind:'r3051-arm',i}));if(s)s.dim=1;L.push(s);}
 else if(!low())L.push(own(strand({p:z(),row:armRow(o),w:(o.aw??1.2)*.5,w1:(o.aw1??.46)*.7,grow:1,rep:(o.arep??.22)*1.3,flow:0,sway:.02,a:0,add:Math.max(o.add??0,o.sheen??.5)/* 감긴 줄에는 윤기가 돌아 어두운 벽 앞에서도 보인다 */,kind:'r3051-arm',i:i+.5})));return L;};
function around(L,r,tip,mid,clear,side_){const t=Q.S.t;if(clear>0){const h=P(),ex=tip[0]-r[0],ey=tip[2]-r[2],l=ex*ex+ey*ey||1,z=clamp(((h.x-r[0])*ex+(h.y-r[2])*ey)/l),n=Math.sqrt(l),nx=-ey/n,ny=ex/n,o=(r[0]+ex*z-h.x)*nx+(r[2]+ey*z-h.y)*ny,near=z>.02&&z<.98;let k=0;if(near&&Math.abs(o)<1.6){L.way||=Math.abs(o)>.15?Math.sign(o):side_;k=L.way*Math.min(4.6,(1.9-o*L.way)/Math.max(.45,3*z*(1-z)))*clear;}else L.way=0;/* 휨은 한순간에 바뀌지 않는다 */L.sh=L.at4===undefined?k:L.sh+(k-L.sh)*(1-Math.exp(-24*Math.max(0,t-L.at4)));/* 반대편으로 넘어가는 동안에는 머리 위가 아니라 낮게 훑고 지나간다. 한가운데를 넘는 순간에 튀어 오르지 않게 서서히 돌아온다 */const dip=L.dip=Math.max(span(Math.abs(k-L.sh),.4,1.6),(L.dip||0)-Math.max(0,t-(L.at4??t))*5);L.at4=t;for(const q of mid){q[0]+=nx*L.sh;q[2]+=ny*L.sh;q[1]=mix(q[1],Math.min(q[1],1.1),dip);}/* 굽이도 줄이 지나는 쪽으로만 비킨다(반대편으로 튀면 줄이 머리 위를 가로지른다) */const sg=L.way||Math.sign(o)||side_;for(const q of mid){const a=q[0]-h.x,b=q[2]-h.y,al=Math.abs(a*ex+b*ey)/n,c=(a*nx+b*ny)*sg,z=1.5*clear*span(q[1],.5,1.1)*(1-span(al,.8,1.9));if(c<z){q[0]+=nx*sg*(z-c);q[2]+=ny*sg*(z-c);}}}}
function reach(L,r,tip,lift,wave,a,side_=1,clear=1){const d=[tip[0]-r[0],tip[2]-r[2]],l=Math.hypot(...d)||1,u=[-d[1]/l,d[0]/l],t=Q.S.t,top=Math.max(r[1],tip[1]);wave*=1+Math.min(1.6,l*.22)/* 길게 뻗을수록 크게 꿈틀거린다 */;L.forEach((s,j)=>{if(!s)return;const g=j&&!s.dim?-.8:1,w1=Math.sin(t*4.3+s.i*2.1)*wave*g+side_*wave*.9*g,w2=Math.sin(t*5.7+s.i*2.1+1.3)*wave*-g;const mid=[V(r[0]+d[0]*.3+u[0]*w1,mix(r[1],top,.6)+lift,r[2]+d[1]*.3+u[1]*w1),V(r[0]+d[0]*.72+u[0]*w2,tip[1]+lift*1.05,r[2]+d[1]*.72+u[1]*w2)];/* 줄이 영웅 위를 넘지 않게 통째로 한쪽으로 휜다(어느 쪽인지는 처음 한 번만 정한다) */around(L,r,tip,mid,clear,side_);lay(s,[r,...mid,tip]);s.a=a*(s.dim||1);});}
/* 휘두르기: 무대의 줄이 제 곁의 물건을 휘감아 쥐고, 옆으로 치켜들었다가 영웅이 선 자리에 내리친 다음 도로 끌고 간다. 천장에 매달린 것은 매단 줄이 그대로 팔이 된다 */
function swing(o,list){const A=now(),n=o.n??2,gap=o.gap??.42,T=[],end=[],lent=list?list.slice(0,n):[],used=[0,0],h0=P(),/* 물건이 놓인 쪽에서 친다. 무대에서 새로 꺼내는 것은 왼쪽과 오른쪽을 번갈아 */SG=Array.from({length:n},(_,i)=>{const d=lent[i]?side(lent[i].x-h0.x,lent[i].y-h0.y):0;return Math.abs(d)>.5?Math.sign(d):(i+A.n)%2?1:-1;}),R=holds(n,armRow(o),lent,SG.map((g,i)=>lent[i]?[lent[i].x,lent[i].y]:[h0.x+g*SX*3,h0.y-g*SX*3]));
 for(let i=0;i<n;i++){const at=HIT+i*gap,m=aimer(at-.29,i===1?.3:0),S=o.s??1.6,land=S*(o.sink??.36),s0=i*gap*.4,off=i?rnd(.35,-.35):0,r=R[i];let q,was=null,top=null,done=false,grip=null,L=null;end.push(at);T.push(m);
  const sg=SG[i];const rank=used[sg>0?1:0]++;/* 같은 쪽의 둘째는 더 바깥, 더 높이 */
  const fly=(v,dt)=>{const t=A.t,R0=top||r.at(),home=was?[was.x,was.mid,was.y]:R0,S0=was?was.s:S*.5,hold=ease(span(t,s0+.28,s0+.84)),rear=ease(span(t,at-.4,at-.18)),dn=cube(span(t,at-.2,at)),back=top?1-cube(1-span(t,at+.26,at+.96)):ease(span(t,at+.32,at+.96))/* 매달린 것은 그네처럼 바로 튕겨 돌아간다 */,X=m.x+off-(o.behind??0),Y=m.y-off-(o.behind??0)/* behind = 맞은 이의 바로 뒤에 꽂힌다: 넓은 물건이 영웅 앞에서 흐려지지 않는다 */;
   /* 치켜든 자리: 영웅의 옆이고 뿌리 쪽. 머리 위가 아니다 */const dx=R0[0]-X,dy=R0[2]-Y,l=Math.hypot(dx,dy)||1,c=[X+dx/l*(.7+.45*rear)+sg*SX*(2+.5*rear+.7*rank),(o.lift??2.1)+.45*rear+.55*rank+Math.sin(t*5+i*2)*.07,Y+dy/l*(.7+.45*rear)-sg*SX*(2+.5*rear+.7*rank)],shiver=Math.sin(t*52+i)*.04*(ease(span(t,s0+.14,s0+.26))*(1-hold)+rear*(1-dn));
   const go=[mix(home[0],c[0],hold),mix(home[1],c[1],hold)+Math.sin(Math.PI*hold)*.5,mix(home[2],c[2],hold)],hit=[X,land,Y];aside(go,1.9*ease(span(t,s0+.28,s0+.5)),sg);v.x=mix(mix(go[0],hit[0],dn),home[0],back)+shiver;v.y=mix(mix(go[2],hit[2],dn),home[2],back)-shiver;v.h=mix(mix(go[1],hit[1],dn)+Math.sin(Math.PI*dn)*.55,home[1],back*back)+Math.sin(Math.PI*back)*.2;if(back>0){const g=aside([v.x,v.h,v.y],1.9*ease(span(back,.01,.16))*(1-ease(span(back,.72,1))),sg);v.x=g[0];v.y=g[2];}v.s=mix(mix(S0,S,hold),S0,back);v.base=false;
   const r0=was?.rot||0,lean=(o.rot??0)*hold+sg*(.34*hold+.3*rear)*(1-dn)-sg*.22*dn;v.rot=(r0+lean+(o.turn?o.turn*.25*Math.sin(t*3)*hold*(1-dn):0))*(1-back)+r0*back+shiver*2;v.front=o.behind?null:dn>.1&&back<.5?1:null;if(!was)v.a=ease(span(t,s0,s0+.2))*(1-ease(span(t,at+.62,at+.95)));
   /* 끝은 물건 앞으로 돌아 내려와 감긴다 */grip=[v.x+.3,v.h+v.s*(o.grip??-.06)+.36,v.y+.3];rope(v);};
  if(list){q=lent[i];was=borrow(q,fly,o.lit);if(was.hang){const p=was.hang.p;top=[...(p[0][1]>p[3][1]?p[0]:p[3])];}}else{const p=r.at();q=own(thing({x:p[0],y:p[2],h:p[1],cell:C()[Array.isArray(o.cell)?o.cell[i%o.cell.length]:o.cell],s:S*.5,out:.12,a:0,tint:tone(o.tint),kind:'r3051-drop',i,move:(v,dt)=>as(A,fly,v,dt)}));}
  if(!top)L=arm(o,i);
  const rope=v=>{const t=A.t;if(top){const s=was?.hang;if(!s)return;/* 실처럼 가는 줄은 휘두르는 동안 팔뚝처럼 굵어진다(떠 있는 것으로 보이지 않게) */{const z=ease(span(t,s0+.05,s0+.45))*(1-ease(span(t,at+.7,at+.96))),h=was.hw;s.w=mix(h[0],Math.max(h[0],.5),z);s.w1=mix(h[1],Math.max(h[1],.34),z);s.add=mix(h[2]||0,Math.max(h[2]||0,.45),z);}const d=[grip[0]-top[0],grip[2]-top[2]],k=ease(span(t,at-.2,at))*(1-ease(span(t,at+.2,at+.32))),g=v.h+v.s*.34;const mid=[V(top[0]+d[0]*.12,mix(top[1],g,.34),top[2]+d[1]*.12),V(top[0]+d[0]*mix(.55,.85,k),mix(top[1],g,.7),top[2]+d[1]*mix(.55,.85,k))];{const z=m.way||={};around(z,top,[v.x,g,v.y],mid,Math.max(1-ease(span(t,at-.34,at-.2)),ease(span(t,at+.2,at+.34))),sg);}lay(s,[top,...mid,V(v.x,g,v.y)]);}
    else if(L){const r0=r.at(),out=ease(span(t,s0,s0+.28)),inn=ease(span(t,at+.98,at+1.16)),k=out*(1-inn),strike=span(t,at-.2,at)*(1-span(t,at+.3,at+.5));reach(L,r0,[mix(r0[0],grip[0],k),mix(r0[1],grip[1],k),mix(r0[2],grip[2],k)],mix(.62,.35,strike)*(.35+.65*k),mix(.5,.12,strike)*k,ease(span(t,s0,s0+.12))*(1-span(t,at+1.02,at+1.16)),-sg,1-span(t,at-.3,at-.15)*(1-span(t,at+.4,at+.7)));}};
  m.done=()=>{const t=A.t;if(o.ember&&q&&t<at&&t>.3&&rnd(1)<(low()?.12:.3))spray(q.x,q.h,q.y,C().spark,1,1.6,{s:.2,add:.6,flat:.6});if(done||t<at)return;done=true;crash(m.x+off,m.y-off,o.hit);for(const s of L||[])pluck(s,.2);if(was?.hang)pluck(was.hang,.2);};
  hits(at,BLOW,h=>Math.hypot(h.x-m.x-off,h.y-m.y+off)<(o.r??.88));}
 return{len:Math.max(...end)+1.18,sound:[[0,()=>o.pull?.()],[.26,()=>noise(.06,.2,900,300)],[.8,()=>whoosh(.9)]],tick(dt){for(const m of T){m.tick(dt);m.done();}}};}
/* 날아드는 것(포탄): 공중에 떠서 기다리지 않는다. 먼 하늘에서 꼬리를 끌며 비스듬히 날아온다 */
function incoming(o){const A=now(),n=o.n??3,gap=o.gap??.3,T=[],end=[],S=o.s??1.4,land=S*(o.sink??.3),sg=A.n%2?1:-1,FLY=.95;
 for(let i=0;i<n;i++){const at=HIT+i*gap,m=aimer(at-.29,i===1?.3:0),sd=i%2?-sg:sg,off=i?rnd(.3,-.3):0,pos=t=>{const k=1-span(t,at-FLY,at);return[m.x+off+sd*SX*8.5*k-1.2*k,land+7.4*k,m.y-off-sd*SX*8.5*k-1.2*k];};let done=false;end.push(at);T.push(m);
  const q=own(thing({x:m.x,y:m.y,h:-9,cell:C()[o.cell],s:S,a:0,out:.12,tint:tone(o.tint),kind:'r3051-shell',i,move:(v,dt)=>as(A,v=>{const t=A.t,p=pos(t),b=pos(t-.05);v.x=p[0];v.h=p[1];v.y=p[2];v.a=t<at-FLY?0:1;if(t<at)v.rot=face(p[0]-b[0],p[2]-b[2],p[1]-b[1])-(o.axis??Math.PI/2);v.front=t>at-.12?1:null;},v,dt)})),TL=(o.tail||[]).map((w,j)=>own(strand({p:[0,1,2,3].map(()=>V(0,-9,0)),row:K()[w],w:j?.95:.5,w1:j?.5:.16,grow:1,rep:.3,flow:-1.6,sway:.03,a:0,add:j?0:.75,front:1,kind:'r3051-tail',i:i*2+j})));
  m.done=()=>{const t=A.t,on=t>at-FLY?1-ease(span(t,at+.05,at+.45)):0;TL.forEach((s,j)=>{if(!s)return;const u=Math.min(t,at),k=j?.26:.15;lay(s,[0,1,2,3].map(z=>pos(u-k*z/3)));s.a=on*(j?.62:.95);});if(done||t<at)return;done=true;crash(m.x+off,m.y-off,o.hit);if(q){q.life=q.age+.13;q.out=.12;}};hits(at,BLOW,h=>Math.hypot(h.x-m.x-off,h.y-m.y+off)<(o.r??.88));}
 return{len:Math.max(...end)+.45,sound:[[0,()=>o.pull?.()],[.8,()=>whoosh(.9)]],tick(dt){for(const m of T){m.tick(dt);m.done();}}};}
/* 휘감기: 무대에 박힌 줄들이 땅을 타고 뻗어 나와 영웅의 좌우에서 뱀처럼 고개를 들었다가, 한순간에 허리를 휘감아 조인다 */
function coil(o){const A=now(),n=o.n??3,m=aimer(.8),h0=P(),SG=Array.from({length:n},(_,i)=>(i+A.n)%2?1:-1),R=holds(n,K()[o.row],null,SG.map(g=>[h0.x+g*SX*3,h0.y-g*SX*3])),L=[];let shut=false;
 for(let i=0;i<n;i++)L.push(arm({...o,aw:o.aw??(o.w??.3)*1.5,aw1:o.aw1??Math.max(.07,(o.w??.3)*.24),arep:o.rep??.24},i));hits(HIT,BLOW,HIT_R(m,.92));
 return{len:HIT+.72,sound:[[0,()=>o.pull?.()],[.12,()=>o.pull?.()],[.24,()=>o.pull?.()],[.85,()=>whoosh(.7)]],tick(dt){m.tick(dt);const t=A.t,k=cube(span(t,.92,HIT)),off=ease(span(t,HIT+.36,HIT+.68));L.forEach((g,i)=>{const r=R[i].at(),s0=i*.07,out=ease(span(t,s0,s0+.62)),sg=SG[i],ph=Math.sin(t*6.5+i*2.1),rear=ease(span(t,.62,.9))*(1-k),lo=.95+.34*i%.9,
    /* 고개: 영웅의 옆 1.9칸, 허리 높이 */sx=sg*SX*(1.75+.35*rear+.12*ph),dp=(.55-.5*(i>>1))*(1-k),hx=m.x+sx+dp,hy=m.y-sx+dp,hh=lo+.75*rear+.16*ph,tip0=[mix(r[0],hx,out),mix(mix(r[1],.5,Math.sin(Math.PI*out)*.6),hh,out),mix(r[2],hy,out)],
    /* 조인 자리: 허리를 지나 반대편으로 */tip1=[m.x-sg*SX*.62,.55+i*.22,m.y+sg*SX*.62],tip=tip0.map((v,j)=>mix(v,tip1[j],k)),d=[tip0[0]-r[0],tip0[2]-r[2]];
   g.forEach((s,j)=>{if(!s)return;const q=j&&!s.dim?-.7:1,w=Math.sin(t*4.6+i*2+(s.dim?0:j))*(.4+Math.min(.9,Math.hypot(d[0],d[1])*.11))*q*(1-k*.6)*out;/* 굽이: 뿌리에서 낮게 나와 옆에서 솟구친다 */const p1=V(r[0]+d[0]*.38+w,mix(r[1],.7,.55)+.35*q,r[2]+d[1]*.38-w),p2=[mix(tip0[0]+sg*SX*.9-w*.5,m.x+sg*SX*1.35,k),mix(.3+.15*q,.75+i*.2,k)/* 목은 낮게, 고개는 위로: 뱀이 고개를 든 꼴 */,mix(tip0[2]-sg*SX*.9+w*.5,m.y-sg*SX*1.35,k)],pt=p2.map((v,z)=>mix(r[z]+(tip[z]-r[z])*.75,v,out));if(k===0)aside(p1,1.4,sg);lay(s,[r,p1,pt,tip].map(v=>v.map((c,z)=>mix(c,r[z],off))));s.a=ease(span(t,s0,s0+.15))*(1-span(t,HIT+.5,HIT+.7))*(s.dim||1);});});
  if(!shut&&t>=HIT){shut=true;for(const g of L)for(const s of g)pluck(s,.26);crash(m.x,m.y,{h:.9,...o.hit});}}};}
/* 조이기: 줄 여럿이 머리 위로 느슨하게 엇갈렸다가 한순간에 팽팽해진다 */
function snare(o){if(limbs)return coil(o);const A=now(),n=o.n??3,m=aimer(.8),b=rnd(.4,-.4),L=[];let shut=false;
 for(let i=0;i<n;i++){const a=-Math.PI*.75+b+(i-(n-1)/2)*(o.fan??.8),c=Math.cos(a),s=Math.sin(a);L.push([own(strand({p:[0,0,0,0].map(()=>V(m.x,6,m.y)),row:K()[o.row],w:o.w??.3,w1:o.w1??o.w??.3,speed:3.2,wait:i*.12,rep:o.rep??.24,sway:.03,add:o.add??0,flow:o.flow??0,kind:'r3051-snare',i})),c,s,i]);}
 hits(HIT,BLOW,HIT_R(m,.92));
 return{len:HIT+.62,sound:[[0,()=>o.pull?.()],[.12,()=>o.pull?.()],[.24,()=>o.pull?.()],[.85,()=>whoosh(.7)]],tick(dt){m.tick(dt);const t=A.t,up=ease(span(t,.1,.85)),k=cube(span(t,.92,HIT)),r=mix(3.7,3.1,k);for(const[s,c,d,i]of L){if(!s)continue;/* 짝의 차례를 기다리는 동안에도 꿈틀거린다 */const wob=Math.sin(Q.S.t*21+i*2)*.15*ease(span(t,.05,.35))*(1-k),hi=(o.high??4.4)+wob*1.3,mid=mix(3.1+i*.25+.5*up,.72+i*.12,k)+wob;
   const B=(o.bend??0)*(i%2?-1:1)*(1-.45*k);/* bend = 처음부터 옆으로 휘어 온다 */lay(s,[V(m.x+c*r,mix(hi,hi*.7,k),m.y+d*r),V(m.x+c*r*.36-d*B,mid+(hi-mid)*.1*(1-k),m.y+d*r*.36+c*B),V(m.x-c*r*.36+d*B*.6,mid,m.y-d*r*.36-c*B*.6),V(m.x-c*r,.08,m.y-d*r)]);if(t>HIT+.3&&!shut.off)s.a=1-span(t,HIT+.34,HIT+.6);}
  if(!shut&&t>=HIT){shut=true;for(const[s]of L)pluck(s,.3);crash(m.x,m.y,{h:.9,...o.hit});}}};}
/* 떨어뜨리기: 매달려 있던 것이 머리 위로 미끄러져 와 떤 다음 떨어진다. lend 가 없으면 하늘에서 새로 온다 */
function plunge(o){const A=now(),n=o.n??2,gap=o.gap??.42,list=o.lend?of(things,o.lend).filter(q=>!o.only||o.only.some(c=>q.cell===C()[c])):null;if(list&&list.length<n)return null;if(list){const p=P();list.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));}if(limbs)return o.sky?incoming(o):swing(o,list&&spare(list));
 const T=[],end=[],TL=[];/* tail = 떨어지는 길에 남는 꼬리(띠 이름). 배경에 같은 물건이 있어도 떨어지는 것이 먼저 보인다 */if(o.tail)for(let i=0;i<n;i++)TL.push(o.tail.map((row_,j)=>own(strand({p:[0,1,2,3].map(()=>V(0,-9,0)),row:K()[row_],w:j?.95:.5,w1:j?.5:.16,grow:1,rep:.3,flow:-1.6,sway:.03,a:0,add:j?0:.75,front:1,kind:'r3051-tail',i:i*2+j}))));for(let i=0;i<n;i++){const at=HIT+i*gap,m=aimer(at-.29,i===1?.3:0),S=o.s??1.6,hi=o.high??4.6,land=S*(o.sink??.36);let done=false,was=null,q,off=i?rnd(.35,-.35):0;end.push(at);T.push(m);
  const fly=(v,dt)=>{const t=A.t,go=was?ease(span(t,i*gap*.4,i*gap*.4+.62)):1,dn=cube(span(t,at-.2,at)),shiver=Math.sin(t*52+i)*.045*ease(span(t,at-.62,at-.24))*(1-dn),/* behind = 맞은 이의 바로 뒤에 꽂힌다: 넓은 물건이 영웅 곁에서 흐려지지 않는다 */X=m.x+off-(o.behind??0),Y=m.y-off-(o.behind??0),high=hi+.3*Math.sin(Math.PI*span(t,at-.34,at-.12)),gone=was?ease(span(t,at+.4,at+.95)):0;
   v.x=mix(was?was.x:X,X,go)+shiver;v.y=mix(was?was.y:Y,Y,go)-shiver;v.h=mix(mix(was?was.mid:hi+1.4*(1-ease(span(t,i*gap*.4,i*gap*.4+.5))),high,go),land,dn);v.s=mix(was?was.s:S,S,go);v.base=false;v.rot=(was?mix(was.rot,o.rot??0,go):(o.rot??0)+(o.turn??0)*(at-t)*(1-dn))+shiver*2;v.front=o.behind?null:dn>.1&&gone<.5?1:null;if(TL[i]){const on=ease(span(t,at-.62,at-.4))*(1-ease(span(t,at+.05,at+.45))),up=mix(.9,2.6,dn);TL[i].forEach((s,j)=>{if(!s)return;const h=v.h+S*.3,k=j?1.25:1;lay(s,[V(v.x,h,v.y),V(v.x+.05,h+up*.33*k,v.y),V(v.x-.06,h+up*.67*k,v.y),V(v.x+.04,h+up*k,v.y)]);s.a=on*(j?.62:.95);});}
   if(gone){v.x=mix(v.x,was.x,gone);v.y=mix(v.y,was.y,gone);v.h=mix(v.h,was.mid,gone);v.s=mix(v.s,was.s,gone);v.rot=mix(v.rot,was.rot,gone);}
   if(was?.hang){const s=was.hang;lay(s,[V(v.x,9.4,v.y),V(v.x,mix(9.4,v.h,.33),v.y),V(v.x,mix(9.4,v.h,.67),v.y),V(v.x,v.h+v.s*.34,v.y)]);}};
  if(list){q=list[i];was=borrow(q,fly,o.lit);}else{q=own(thing({x:m.x,y:m.y,h:hi,cell:C()[Array.isArray(o.cell)?o.cell[i%o.cell.length]:o.cell],s:S,in:.28,out:.12,tint:tone(o.tint),kind:'r3051-drop',i,move:(v,dt)=>as(A,fly,v,dt)}));if(q&&i)q.wait=i*gap*.4;}
  m.done=()=>{if(o.ember&&q&&A.t<at&&A.t>.3&&rnd(1)<(low()?.12:.3))spray(q.x,q.h,q.y,C().spark,1,1.6,{s:.2,add:.6,flat:.6});if(done||A.t<at)return;done=true;crash(m.x+off,m.y-off,o.hit);if(!list&&q&&!o.stay){q.life=q.age+.13;q.out=.12;}};hits(at,BLOW,h=>Math.hypot(h.x-m.x-off,h.y-m.y+off)<(o.r??.88));}
 return{len:Math.max(...end)+(list?1:.45),sound:[[0,()=>o.pull?.()],[.8,()=>whoosh(.9)]],tick(dt){for(const m of T){m.tick(dt);m.done();}}};}
/* 붙잡기: 발밑이 끓더니 손들이 둘러 솟아 가운데로 움켜쥔다 */
function grab(o){const A=now(),n=o.n??4,m=aimer(.8),L=[],b=rnd(TAU);let shut=false,foam=0;
 for(let i=0;i<n;i++)L.push(own(thing({x:m.x,y:m.y,cell:C()[o.cells[i%o.cells.length]],s:o.s??1.5,base:true,rise:0,riseTo:0,speed:0,flip:i%2,tint:tone(o.tint),kind:'r3051-grab',i})));if(!L[0])return null;
 hits(HIT,BLOW,HIT_R(m,.92));
 return{len:HIT+.95,sound:[[0,()=>o.pull?.()],[.45,()=>o.pull?.()]],tick(dt){m.tick(dt);const t=A.t,k=cube(span(t,.9,HIT)),off=ease(span(t,HIT+.42,HIT+.9)),w=A.u||t,peek=(.3+(A.mate?.12+.1*Math.sin(w*5):0))*ease(span(t,.12,.6))+Math.sin(w*19)*.03;L.forEach((q,i)=>{if(!q)return;const a=b+i/n*TAU+(A.mate?w*1.1:t*.5)*(1-k),r=mix(1.35,.5,k);q.x=m.x+Math.cos(a)*r;q.y=m.y+Math.sin(a)*r;q.rise=q.riseTo=mix(peek,1,k)*(1-off);q.flip=side(q.x-m.x,q.y-m.y)>0?-1:1;q.rot=(k>0?Math.sin(t*44+i)*.03*(1-off):0);});
  if(t<HIT){foam-=dt;if(foam<=0){foam=low()?.2:.1;const a=rnd(TAU);spray(m.x+Math.cos(a)*1.1,.1,m.y+Math.sin(a)*1.1,C()[o.foam],2,2.6,{s:.15,flat:o.wet?1:.7});}}
  if(!shut&&t>=HIT){shut=true;crash(m.x,m.y,o.hit);}}};}
/* 밀려오기: 보스 뒤에서 솟은 마루가 곧게 달려와 지나간다. 옆으로 비키면 된다 */
function wave(o){
 const A=now(),e=boss(),m=aimer(.86),W=o.w??1.7,edge=.82*W,GO=.96,v=o.speed??8.4,far=9.4;
 const until=GO+(far+.9)/v,L=[],R=[],Z=[],small=low(),rows=o.rows??3;
 const paper=o.material==='page',stone=o.material==='stone',boots=o.material==='boot';
 let dir=dirTo(m.x,m.y),mist=0;
 // 선두 한 줄은 항상 남긴다. 조각이 가득 찼다면 판정만 진행하지 않고 기존 기술로 돌린다.
 for(let i=0;i<(small?Math.min(rows,2):rows);i++){
  const line=own(strand({p:[0,0,0,0].map(()=>V(e.x,0,e.y)),row:K()[i%2&&o.crest?o.crest:o.row],
   w:(o.thick??1)*(1-i*.16),grow:1,rep:.22,flow:(i%2?-1:1)*(o.flow??1.4),
   sway:stone?0:.05,add:o.add??0,a:0,kind:'r3051-wave',i}));
  if(!line){if(!i&&!(limbs&&o.arm))return null;break;}
  L.push(line);
 }
 const riders=small&&o.lightRiders?o.lightRiders:o.riders||[];
 riders.forEach((c,i,l)=>{
  const q=own(thing({x:e.x,y:e.y,cell:C()[c],s:o.s??1.3,base:true,rise:0,riseTo:0,speed:0,
   tint:tone(o.tint),kind:'r3051-rider',i:i-(l.length-1)/2}));
  if(q)R.push(q);
 });
 if((o.material||!L.length)&&!R.length)return null;
 /* R4522 촉수: 밀려오는 짐은 저절로 구르지 않는다. 무대에서 뻗은 줄이 하나씩 쥐고 끈다(arm 을 적은 물결만) */const HR=limbs&&o.arm&&R.length?holds(R.length,armRow(o)):null,AR=HR&&R.map((q,i)=>arm({...o,aw:.8,aw1:.32},i));
 // 물마루 끝의 거품과, 발구름·돌·책장의 가는 가장자리. 추가 화면 패스 없이 같은 그물에 얹는다.
 const lip=o.lip||(o.material?['beam']:[]);
 lip.forEach((c,i)=>{
  const w=o.lipW?.[i]??(o.material?.16:i?.26:1.15);
  const line=own(strand({p:[0,0,0,0].map(()=>V(e.x,0,e.y)),row:K()[c],w,w1:w,grow:1,rep:.16,
   flow:i?-1.9:1.2,sway:stone?0:.05,a:0,add:o.material?.24:i?.3:0,front:o.lipFront??null,kind:'r3051-lip',i}));
  if(line)Z.push(line);
 });
 const front=t=>-.9+Math.max(0,t-GO)*v;
 touch(GO+.05,until,BLOW,h=>{
  const x=h.x-e.x,y=h.y-e.y,u=x*dir[0]+y*dir[1],w=y*dir[0]-x*dir[1];
  return u>.2&&Math.abs(u-front(A.t))<.62&&Math.abs(w)<edge;
 });
 // 매 프레임 베지어 제어점과 변환 벡터를 새로 만들지 않는다.
 function at(p,u,w,h){p[0]=e.x+dir[0]*u-dir[1]*w;p[1]=h;p[2]=e.y+dir[1]*u+dir[0]*w;}
 function ridge(s,r,w,h){
  const p=s.p;
  at(p[0],r-.36,-w,.08);at(p[1],r+.25,-w*.42,h);
  at(p[2],r+.25,w*.42,h);at(p[3],r-.36,w,.08);
 }
 const phase=Math.min(A.S.stage,2),speed=boots?15:stone?5:8;
 return{len:until+.16,sound:[[0,()=>o.pull?.()],[.8,()=>{whoosh(1.4);rumble(.8,1);}]],tick(dt){
  m.tick(dt);const t=A.t;
  if(t<.86)dir=dirTo(m.x,m.y);
  // 닿는 마지막 순간까지 실루엣을 유지하고, 판정이 끝난 뒤에만 걷어낸다.
  const r=front(Math.min(t,until)),up=ease(span(t,.05,.85)),end=1-ease(span(t,until,until+.16)),
   H=(o.h??1.5)*up*end,sideW=side(-dir[1],dir[0])<0?-edge:edge,
   brace=ease(span(t,.56,.86)),snap=brace*(1-ease(span(t,GO,GO+.22)));
  for(let i=0;i<L.length;i++){
   const s=L[i],h=H*(1-i*.22)+(stone?0:Math.sin(t*11+i*2)*.08);
   ridge(s,r-i*.38,sideW,h*1.25);
   s.a=(i?.42/i:o.material?.58:.91)*end*ease(span(t,0,.25));
  }
  for(let i=0;i<R.length;i++){
   const q=R[i],j=i%3,x=2*q.i/Math.max(1,riders.length-1);
   let u=r+.16,w=edge*x*.87,h=H*.3+Math.sin(t*9+i*2)*.08;
   q.rise=q.riseTo=up*end;q.flip=side(dir[0],dir[1])<0?-1:1;q.a=end;
   if(o.lip){
    u=r-.12;w=edge*x*.8+(j-1)*.1;q.s=o.s*[1.18,.86,1.02][j];h=H*.16+[.16,-.1,.04][j]+Math.sin(t*(7+j)+i*2)*.1;
    q.rot=[-.2,.16,.05][j]+Math.sin(t*4+i*2)*.07;
   }else if(paper){
    // 낡은 책 등은 중심을 잡고 찢긴 낱장은 두 옆으로 가볍게 뒤집힌다.
    const tome=q.cell===C().tome,flutter=Math.sin(t*speed+i*2.1);
    u=r+(j-1)*.55;w=edge*x*.86+flutter*.12;
    q.s=o.s*(tome?1.08:.84+.12*flutter);
    h=H*(j===0?.1:j===1?.64:.34)+.13*flutter;
    q.rot=(i%2?1:-1)*(t*(tome?1.1:3.4)+i);q.a=end*(tome?.98:.75);
   }else if(stone){
    // 무너지는 성벽은 양끝부터 좌우로 쪼개지고 중앙의 두 돌이 마지막에 밀려난다.
    const crush=ease(span(t,.55+.16*(1-Math.abs(x)),GO)),bump=Math.sin(Math.PI*crush);
    u=r+.15-.28*Math.abs(x);h=.04+.38*bump+.09*(1-Math.abs(x));
    q.rot=x*(.24*(1-up)+.1*crush);q.s=o.s*(1-.12*Math.abs(x));
   }else if(boots){
    // 짝발을 서로 다른 위상에 놓는다. 진흙에 닿는 쪽의 발은 뜨지 않는다.
    const beat=Math.sin(Math.max(0,t-.3)*speed+i*Math.PI),lift=Math.max(0,beat);
    h=lift*.19;u=r+.18*beat;q.rot=.045*beat;
   }
   q.x=e.x+dir[0]*u-dir[1]*w;q.y=e.y+dir[1]*u+dir[0]*w;q.h=h;
   if(AR){q.h=Math.max(0,h-H*.3);const r0=HR[i].at(),k=ease(span(t,0,.16)),g=[q.x+.3,q.h+q.s*.5+.36,q.y+.3];reach(AR[i],r0,g.map((v,z)=>mix(r0[z],v,k)),.5*(.4+.6*k),.34*k,end*ease(span(t,0,.1)),i%2?1:-1,1);}
  }
  for(let i=0;i<Z.length;i++){
   const s=Z[i];ridge(s,r+.45,sideW,H*(o.material?.38:i?.74:.44));
   s.a=(o.material?.44+(.24+.05*phase)*snap:i?.63:.86)*end*ease(span(t,.05,.3));
  }
  if(t>GO&&t<until){
   mist-=dt;
   if(mist<=0){
    mist=small?.16:boots?.13:.09;
    const w=rnd(edge,-edge);
    spray(e.x+dir[0]*(r+.36)-dir[1]*w,.25,e.y+dir[1]*(r+.36)+dir[0]*w,
     C()[o.foam],small||paper?1:2,stone?2.7:3.6,{s:paper?.27:.18,leaf:paper});
   }
  }
 }};
}
/* 후려치기: 등 뒤로 감아 올린 띠가 방을 반 바퀴 쓸고 간다. 닿지 않는 거리로 물러나면 된다 */
/* edge = 어두운 바닥에서도 보이도록 날을 따라 박는 빛의 심지(굵기 비). 치켜들 때부터 보인다
   sickle = 뻗은 줄이 아니라 호를 따라 휜 낫날로 쓴다. dust = 뒤따르는 잔상이 빛이 아니라 흩어지는 가루다 */function sweep(o){const A=now(),e=boss(),R=o.r??4.3,m=aimer(.9),SW=.96,ED=1.42,sg=A.n%4<2?1:-1,L=[];let th=null,prev=null,grit=0,thud=false;
 for(let i=0;i<(low()?2:3);i++)L.push(own(strand({p:[0,0,0,0].map(()=>V(e.x,1,e.y)),row:K()[i&&o.dust||i===1&&o.trail?o.trail:o.row],w:(o.w??.5)*(i===1&&o.edge||1-i*.12),w1:(o.w1??o.w??.5)*(i===1&&o.edge||1-i*.12),grow:1,rep:o.rep??.4,sway:0,flow:o.flow??0,add:i===1&&o.trail&&!o.dust?.5:o.add??0,a:i?.32-.12*(i-1):1,speed:5,veil:o.veil??!!o.light,kind:'r3051-sweep',i})));/* light = 끝이 흐려지는 빛줄기. 짧게 접힌 순간에는 화면 길이만큼만 굵다 */const wide=L.map(s=>s&&[s.w,s.w1]);
 /* back = 어두운 날의 윤곽을 살리는 뒤쪽 빛 */const aura=o.back?own(strand({p:[0,0,0,0].map(()=>V(e.x,1,e.y)),row:K()[o.back],w:(o.w??.5)*(o.backW??1.7),w1:(o.w1??o.w??.5)*(o.backW??1.9),grow:1,rep:.3,sway:0,add:.5,a:0,veil:2,speed:5,front:0,kind:'r3051-aura'})):null;
 const tip=o.tip?own(thing({x:e.x,y:e.y,h:2,cell:C()[o.tip],s:o.tipS??1.3,in:.2,front:null,kind:'r3051-tip'})):null;/* 날 끝에 붙는 것 */
 const back=(t)=>Math.atan2(m.y-e.y,m.x-e.x)-sg*(1.75+.25*ease(span(t,.55,.94)));
 const swing=t=>sg*3.7*(()=>{const k=span(t,SW,ED);return k*k*(3-2*k);})();
 touch(SW,ED,BLOW,h=>{const a=Math.atan2(h.y-e.y,h.x-e.x),d=Math.hypot(h.x-e.x,h.y-e.y),g=x=>Math.atan2(Math.sin(x-a),Math.cos(x-a)),n0=prev===null?null:g(prev),n1=g(th);return d<R&&(Math.abs(n1)<.14||n0!==null&&n0*n1<=0&&Math.abs(n0-n1)<1.6);});
 return{len:2.05,sound:[[.05,()=>o.pull?.()],[.9,()=>whoosh(1.5)]],tick(dt){m.tick(dt);const t=A.t,up=ease(span(t,0,.7)),b=back(t),k=span(t,SW,ED),off=ease(span(t,ED+.12,2.02));prev=th;th=t<SW?null:b+swing(t);
  L.forEach((s,i)=>{if(!s)return;const a=b+swing(t-(i===1&&o.edge?0:i*.035)),lag=sg*.62*Math.sin(k*Math.PI),X=(r,h,w)=>V(e.x+Math.cos(a-w)*r,h,e.y+Math.sin(a-w)*r),raise=[X(.2,1.2,0),X(1,2.6,0),X(1.9,3.5+Math.sin(t*8)*.1,sg*.2),X(2.7,2.7+.35*up,sg*.42)],low_=o.sickle?/* 가루 덩이는 위로 서고, 빛나는 날(edge)은 그 아랫단을 긋는다 */[X(R*.42,1.75,sg*1.15),X(R*.78,1.55,sg*.86),X(R*.98,1.2,sg*.42),X(R*.96,.7,0)].map((v,j)=>i===1?[v[0],v[1]-[.42,.5,.46,.3][j],v[2]]:v):[X(.2,1.15,0),X(R*.36,1.05,lag*.25),X(R*.72,.7,lag*.7),X(R,.38,lag)],rest=[X(.2,1.1,0),X(.5,1,0),X(.8,.5,0),X(1.1,.08,0)];
   const dn=ease(span(t,SW-.1,SW+.08));lay(s,blend(blend(blend(rest,raise,up),low_,dn),rest,off));if(o.light){let len=0;for(let j=1;j<4;j++){const u=s.p[j],v=s.p[j-1],x=u[0]-v[0],y=u[1]-v[1],z=u[2]-v[2];len+=Math.hypot((x-z)*.71,y*.82+(x+z)*.41);}const thin=Math.min(1,len/(wide[i][1]*2));s.w=wide[i][0]*thin;s.w1=wide[i][1]*thin;}s.a=(i===1&&o.edge?.85:i?(o.dust?.86-.2*i:i===1&&o.trail?.8:.34-.12*(i-1))*Math.sin(Math.PI*k):1)*(1-ease(span(t,1.72,2.02)))*ease(span(t,0,.2));if(o.back)s.front=t>SW-.05?0:null;});if(aura&&L[0]){lay(aura,L[0].p);aura.a=L[0].a*(.35+.55*Math.sin(Math.PI*k));}
  if(tip&&L[0]){const s=L[0],a=s.p[2],z=s.p[3];tip.x=z[0];tip.h=z[1];tip.y=z[2];tip.rot=face(z[0]-a[0],z[2]-a[2],z[1]-a[1])-Math.PI/2;tip.a=s.a;}
  if(k>0&&k<1){grit-=dt;if(grit<=0){grit=low()?.06:.03;const a=b+swing(t)-(o.dust||o.sickle?sg*rnd(1.2):0),r=R*rnd(1,.6);spray(e.x+Math.cos(a)*r,.15,e.y+Math.sin(a)*r,C()[o.bit],1,3.4,{s:.22,leaf:!!o.leaf});if(C().spark!==undefined)spray(e.x+Math.cos(a)*r,.3,e.y+Math.sin(a)*r,C().spark,1,3.6,{s:.18,add:.6,flat:.6});}}if(!thud&&k>.45){thud=true;impact(.42);thump(.9);o.crack?.();}}};}
/* 날아들기: 서 있던 것들이 떠올라 끝을 영웅에게 돌리고, 하나씩 날아와 박힌다. draw = 서 있던 것은 두고 거기서 뽑아 낸 것만 날린다 */
function volley(o){const A=now(),e=boss(),n=o.n??3,gap=o.gap??.26,list=row(things,o.lend);if(list.length<n)return null;const p=P();list.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));if(limbs)spare(list);const T=[],R=limbs&&o.arm!==false?holds(n,armRow(o),list.slice(0,n),Object.assign(list.slice(0,n).map(q=>[q.x,q.y]),{end:[e.x,e.y]})):null;
 for(let i=0;i<n;i++){const q=o.draw?own(thing({x:list[i].x,y:list[i].y,h:.75,cell:C()[o.draw],s:.95,rot:list[i].flip<0?-.16:.16,tint:tone([.8,.86,1]),in:.2,out:.15,kind:'r3051-draw',i})):list[i],at=HIT+.02+i*gap,go=at-.18,m=aimer(go-.05,i===1?.24:0),S=o.s??1.6,L=R?arm({aw:.46,aw1:.16,...o},i):null;let from=null,done=false,rot0=0;T.push(m);
  let last=null;const hold=q=>{if(!L)return;const t=A.t,r0=R[i].at(),s0=i*.05,k=ease(span(t,s0,s0+.22))*(1-ease(span(t,at+.62,at+.8))),h=q.base?q.h+q.s*.42:q.h,g=last=t<at+.62?[q.x,h,q.y]:last||[q.x,h,q.y],fly=span(t,go,at);reach(L,r0,g.map((v,j)=>mix(r0[j],v,k)),mix(.8,.2,fly)*(.3+.7*k),mix(.4,.08,fly)*k,ease(span(t,s0,s0+.12))*(1-span(t,at+.66,at+.8)),i%2?1:-1,1-span(t,go-.1,go));};
  const was=borrow(q,(v,dt,w)=>{const t=A.t,d=dirTo(m.x,m.y),l=o.spread?(i%2?1:-1)*o.spread*(i<2?1:.7):(i-(n-1)/2)*1.05,hx=e.x-d[0]*.7-d[1]*l,hy=e.y-d[1]*.7+d[0]*l,hh=(o.high??3)+Math.abs(l)*.12+Math.sin(t*5+i*2)*.08,up=L?ease(span(t,i*.05+.2,.74+i*.05)):ease(span(t,i*.05,.62+i*.05)),k=cube(span(t,go,at)),pull=.45*ease(span(t,go-.22,go))*(1-k),off=span(t,at+.42,at+.62),home=t>at+.62;
   if(t<go)from=[mix(w.x,hx,up)-d[0]*pull,mix(w.y,hy,up)-d[1]*pull,mix(w.mid,hh,up)+pull*.3];if(t<go&&L){const g=aside([from[0],from[2],from[1]],1.8*ease(span(t,i*.05+.2,i*.05+.26)),i%2?1:-1);from[0]=g[0];from[1]=g[2];}if(home)hold(v);if(home&&o.draw){v.a=0;return;}if(home){Object.assign(v,{x:w.x,y:w.y,h:w.h,s:w.s,rot:w.rot,base:w.base,front:null});v.a=w.a*span(t,at+.66,at+1);v.tint=w.tint;return;}
   /* beside = 가는 것(창)은 영웅 몸 바로 뒤에 서면 가려진다 → 화면의 좌우로 번갈아 비껴 꽂힌다. spread = 보스 몸 바깥까지 벌려 떠 있다가 떠 있던 쪽에서 기울어 꽂힌다(보스와 영웅이 한 줄에 서도 자루가 드러난다) */const sd=o.beside?(o.spread&&from?(side(from[0]-m.x,from[1]-m.y)<0?-1:1):i%2?-1:1)*o.beside*SX:0,to=[m.x+(o.stick??0)+sd,m.y+(o.stick??0)-sd,o.stick?1.02:S*.24],aim=face(to[0]-from[0],to[1]-from[1],to[2]-from[2])-(o.axis??-Math.PI/2);if(k===0)rot0=mix(w.rot,Math.atan2(Math.sin(aim),Math.cos(aim)),up);v.base=false;v.x=mix(from[0],to[0],k);v.y=mix(from[1],to[1],k);v.h=mix(from[2],to[2],k);v.s=mix(w.s,S,up);v.rot=rot0+(t>at?Math.sin((t-at)*52)*.09*Math.exp(-(t-at)*9):0);v.front=o.spread?1:k>.6&&o.under?0:k>0?1:null;/* under = 꽂힌 것이 영웅 몸 뒤에 또렷이 서 있다(앞에 두면 몸을 가리지 않으려고 흐려진다) */v.a=w.a*(1-off);hold(v);},o.lit);void was;
  hits(at,BLOW,HIT_R(m,o.r??.72));m.done=()=>{if(!done&&A.t>=at){done=true;crash(m.x,m.y,{v:.6,shake:.24,...o.hit});}if(A.t>=go&&!m.hiss){m.hiss=true;whoosh(.9);}};}
 return{len:HIT+(n-1)*gap+1.05,sound:[[0,()=>o.pull?.()]],tick(dt){for(const m of T){m.tick(dt);m.done();}}};}
/* 좁혀 오기: 둘러선 것들이 돌면서 보스 쪽으로 모여든다. 사이로 빠져나가면 된다 */
function wheel(o){const A=now(),e=boss(),c=[e.x,e.y],n=o.n??7,R0=o.R??5.3,GO=.95,ED=2.05,L=[],sg=A.n%4<2?1:-1,p=P(),k0=clamp((R0-Math.hypot(p.x-e.x,p.y-e.y))/(R0-.7)),b=Math.atan2(p.y-e.y,p.x-e.x)-sg*(.25+2*k0)/* 하나는 영웅이 서 있던 자리를 지난다: 머물면 맞고, 움직이면 사이로 빠진다 */;let grit=0,tick0=false;const twin=!!o.lend&&limbs&&o.arm!==false;
 const spot=(i,t)=>{const k=ease(span(t,GO,ED)),r=mix(R0,.7,k)+(twin&&i===n-1?4.2*k*(1-k):0)/* R4607 바로 뒤따르는 하나는 조금 늦게 조여 둘째로 스친다 */,a=b+i/n*TAU+sg*(.25*ease(span(t,.2,GO))+2*k);return[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,k];};
 if(o.lend){const list=row(things,o.lend).slice(0,n);if(list.length<n)return null;/* R4590 도는 것들은 저 혼자 떠다니지 않는다: 무대에서 뻗은 줄이 하나씩 쥐고 돌린다 */const LM=limbs&&o.arm!==false,mid=(GO+ED)/2,R=LM?holds(n,armRow(o),list,list.map((_,i)=>{const[x,y]=spot(i,mid),l=Math.hypot(x-c[0],y-c[1])||1;return[c[0]+(x-c[0])/l*(R0+.6),c[1]+(y-c[1])/l*(R0+.6)];})):null;list.forEach((q,i)=>{const H=LM?arm({aw:.44,aw1:.18,...o},i):null;borrow(q,(v,dt,w)=>{const t=A.t,[x,y,k]=spot(i,t),in_=ease(span(t,i*.03+(H?.17:0),(H?.74:.7)+i*.03)),off=ease(span(t,ED+.12,ED+.75)),g=in_*(1-off);v.base=false;v.x=mix(w.x,x,g);v.y=mix(w.y,y,g);v.h=mix(w.mid,(H?Math.min(.95,o.h??.95):o.h??1.25)+Math.sin(t*6+i)*.1,g);if(H){/* 오가는 길에도 영웅 위를 넘지 않는다 */const z=1.75*span(v.h,1.05,1.2)/* 몸 높이로 오는 것은 비키지 않는다 */*Math.max(ease(span(t,i*.03+.17,i*.03+.27))*(1-span(t,GO-.15,GO)),ease(span(t,ED+.06,ED+.17))*(1-span(t,ED+.7,ED+.79)));if(z>0){const q=aside([v.x,v.h,v.y],z,sg);v.x=q[0];v.y=q[2];}}v.s=mix(w.s,o.s??1.5,g);v.rot=mix(w.rot,Math.sin(t*(4+k*14)+i)*.14,g);if(H){const r0=R[i].at(),s0=i*.03,u=ease(span(t,s0,s0+.17))*(1-ease(span(t,ED+.69,ED+.83)));reach(H,r0,[v.x,v.h,v.y].map((z,j)=>mix(r0[j],z,u)),Math.min(.3,1.9-r0[1])*u/* 높이 박힌 뿌리에서는 아래로 늘어져 영웅 위를 넘지 않는다 */,.22*u,ease(span(t,s0,s0+.12))*(1-span(t,ED+.73,ED+.84)),sg);}});});}
 else for(let i=0;i<n;i++){/* halo = 어두운 기둥의 윤곽을 살리는 뒤쪽 빛 */if(o.halo)L.push(own(strand({p:[0,0,0,0].map(()=>V(c[0],0,c[1])),row:K()[o.halo],w:(o.w??.9)*1.55,w1:o.w1?o.w1*1.5:.5,front:o.under===true?0:null,speed:2.6,wait:i*.05,rep:.3,flow:1.2,sway:.06,add:.5,a:.8,veil:o.veil?2:0,kind:'r3051-wheel',i})));L.push(own(strand({p:[0,0,0,0].map(()=>V(c[0],0,c[1])),row:K()[o.row],w:o.w??.9,w1:o.w1??.16,front:o.under===true?0:null,speed:2.6,wait:i*.05,rep:o.rep??.3/* 굵을수록 작게: 결이 눌려 줄무늬가 되지 않는 값은 1/(16×굵기) 언저리 */,flow:1.2,sway:.06,add:o.add??0,veil:o.veil?1:0,kind:'r3051-wheel',i})));if(typeof o.under==='string')L.push(own(strand({p:[0,0,0,0].map(()=>V(c[0],0,c[1])),row:K()[o.under],w:.55,w1:.1,speed:4,wait:.1+i*.05,rep:.35,flow:2.2,sway:.05,add:.35,kind:'r3051-wheel',i})));}
 touch(GO+.05,ED,BLOW,h=>{for(let i=0;i<n;i++){const[x,y]=spot(i,A.t);if(Math.hypot(h.x-x,h.y-y)<(o.r_??.66))return true;}return false;});
 return{len:ED+(o.lend?.85:.4),sound:[[0,()=>o.pull?.()],[GO-.1,()=>whoosh(1.2)]],tick(dt){const t=A.t,off=1-span(t,ED+.02,ED+.34);for(const s of L){if(!s)continue;const[x,y,k]=spot(s.i,t),u=s.w<.6?.5:1,H=(o.tall??2.3)*(.75+.25*k)*u,j=Math.sin(t*7+s.i)*.14,lean=sg*.35*Math.sin(k*Math.PI),dx=-(y-c[1]),dy=x-c[0],l=Math.hypot(dx,dy)||1;lay(s,[V(x,-.05,y),V(x+j*.4,H*.34,y),V(x-dx/l*lean*.5-j*.4,H*.7,y-dy/l*lean*.5),V(x-dx/l*lean+j,H,y-dy/l*lean)]);s.a=off;}
  if(t>GO&&t<ED){grit-=dt;if(grit<=0){grit=low()?.12:.05;const[x,y]=spot(Math.floor(rnd(n)),t);spray(x,.2,y,C()[o.bit],1,2.8,{s:.22,leaf:!!o.leaf});}}if(!tick0&&t>=ED-.04){tick0=true;crash(c[0],c[1],{v:.8,shake:.3,...o.hit});}}};}
/* 내리꽂기: 서 있던 자리에서 곧추선 가닥이 크게 휘어 하나씩 꽂힌다 */
/* edge = 줄을 따라 박는 빛의 심지(띠 이름을 번갈아). 어두운 줄이 어두운 바닥에 묻히지 않게 한다 */function arc(o){const A=now(),n=o.n??3,gap=o.gap??.3,src=o.from(n);if(!src||src.length<n)return null;const T=[];
 for(let i=0;i<n;i++){const at=HIT+i*gap,m=aimer(at-.24,i===1?.26:0),z=src[i],s=own(strand({p:[0,0,0,0].map(()=>V(...z)),row:K()[o.row],w:o.w??.7,w1:o.w1??.18,grow:1,rep:o.rep??.28,flow:o.flow??1.6,sway:.03,add:o.add??0,front:o.front??(o.under?0:null),kind:'r3051-arc',i})),lit=s&&o.edge?own(strand({p:s.p,row:K()[o.edge[i%o.edge.length]],w:.1,grow:1,rep:.3,flow:1.4,sway:0,add:.5,a:0,kind:'r3051-edge',i})):null;let done=false;T.push(m);if(!s)continue;
  hits(at,BLOW,HIT_R(m,o.r??.78));m.done=()=>{const t=A.t,up=ease(span(t,i*.08,.6+i*.08)),k=span(t,at-.18,at),hit=k*k,off=ease(span(t,at+.26,at+.62)),d=[m.x-z[0],m.y-z[2]],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],/* 차례를 기다리는 동안에도 끝을 크게 흔든다 */j=Math.sin((A.mate?A.u||t:t)*(A.mate?11:9)+i*2)*.13,tip=A.mate?j*3*(1-k):0,H=o.tall??3.6,coil=ease(span(t,at-.42,at-.18));
   const rest=[V(...z),V(z[0],z[1]+.2,z[2]),V(z[0],z[1]+.4,z[2]),V(z[0],z[1]+.6,z[2])],raise=[V(...z),V(z[0]-u[0]*.5+j,z[1]+H*.45,z[2]-u[1]*.5),V(z[0]-u[0]*(1+coil*.5),z[1]+H*.9,z[2]-u[1]*(1+coil*.5)+j),V(z[0]+u[0]*(.4-coil*.9)+tip,z[1]+H*(1+.1*coil),z[2]+u[1]*(.4-coil*.9)-tip)],down=[V(...z),V(z[0]+d[0]*.18,z[1]+H*.75,z[2]+d[1]*.18),V(z[0]+d[0]*.74,Math.max(2.1,H*.72),z[2]+d[1]*.74),V(m.x,.1,m.y)];
   /* bow = 보스 등 뒤에서 나오는 줄이 화면 옆으로 번갈아 휘어 몸을 비켜 온다 */if(o.bow){const B=(i%2?-1:1)*o.bow*SX;for(const[q,ks]of[[raise,[0,1,1.15,.9]],[down,[0,.9,.8,0]]])q.forEach((v,k)=>{v[0]+=B*ks[k];v[2]-=B*ks[k];});}
   lay(s,blend(blend(rest,raise,up),down,hit));s.w=(o.w??.7)*(A.slim||1)*(1+.35*hit);s.a=ease(span(t,i*.08,i*.08+.2))*(1-off);if(lit){lit.w=s.w*.42;lit.w1=s.w1*.42;lit.a=s.a*.8;}if(!done&&t>=at){done=true;pluck(s,.16);crash(m.x,m.y,{v:.7,shake:.28,...o.hit});}};}
 return{len:HIT+(n-1)*gap+.7,sound:[[0,()=>o.pull?.()],[.85,()=>whoosh(1)]],tick(dt){for(const m of T){m.tick(dt);m.done?.();}}};}
/* 갈라 오기: 보스의 발밑에서 시작한 것이 한 자리씩 솟으며 곧게 달려온다 */
function march(o){const A=now(),e=boss(),m=aimer(.84),n=o.n??7,GO=1.02,step=o.step??.085,D=1.2;let dir=dirTo(m.x,m.y),born=0,seep=0;const grown=[];/* sprout = 길이로 잘라 키우지 않고 끝이 뾰족한 채로 통째로 자라 오르며, 밑동은 바닥에 번진다 */const sprout=s=>{if(!s||!o.sprout)return;const to=s.p.map(v=>[...v]);s.grow=1;s.veil=3;grown.push({s,to});stretch(s,to,.1);},stretch=(s,to,k)=>s.p.forEach((v,j)=>{const f=mix(k*k,1,k);v[0]=mix(to[0][0],to[j][0],f);v[1]=mix(to[0][1],to[j][1],k);v[2]=mix(to[0][2],to[j][2],f);});
 const at=i=>[e.x+dir[0]*(1.15+i*D)-dir[1]*(i%2?.16:-.16),e.y+dir[1]*(1.15+i*D)+dir[0]*(i%2?.16:-.16)];for(let i=0;i<n;i++)hits(GO+.05+i*step,BLOW,h=>{const[x,y]=at(i);return Math.hypot(h.x-x,h.y-y)<(o.r??.8);});
 return{len:GO+n*step+.75,sound:[[.05,()=>{rumble(.7,1);o.pull?.();}],[GO-.06,()=>whoosh(1.2)]],tick(dt){m.tick(dt);const t=A.t;if(t<.84)dir=dirTo(m.x,m.y);for(const g of grown)stretch(g.s,g.to,mix(.1,1,ease(span(g.s.age,0,.2))));
  if(t<GO){seep-=dt;if(seep<=0){/* 발밑에서 새어 나오는 조짐이 달릴 쪽으로 기운다 */seep=low()?.2:.11;const k=t/GO,x=e.x+dir[0]*(.8+k*.5)+rnd(.4,-.4),y=e.y+dir[1]*(.8+k*.5)+rnd(.4,-.4),h=.5+k*1.1;own(strand({p:[V(x,-.05,y),V(x,h*.35,y),V(x+dir[0]*.2,h*.7,y+dir[1]*.2),V(x+dir[0]*.55*k,h,y+dir[1]*.55*k)],row:K()[o.row],w:.42,w1:.08,speed:6,flow:2.2,rep:.32,add:o.add??0,life:.42,kind:'r3051-march'}));spray(x,.1,y,C()[o.bit],1,2.4,{s:.18});}}
  while(born<n&&t>=GO+born*step){const i=born++,[x,y]=at(i),h=(o.tall??2.6)*(1+.14*(i%2)),L=[-1,0,1];if(G_(x,y))continue;/* cell = 띠 대신 땅에서 솟는 것 */if(o.cell){/* group = 한 자리에 셋이 한꺼번에: 가운데 하나와 양옆의 낮은 둘. 영웅 몸 뒤에 또렷이 선다 */for(const j of o.group&&!low()?[-1,0,1]:[0]){const w=j*.52,u=j?.28:0;own(thing({x:x-dir[1]*w-u,y:y+dir[0]*w-u,cell:C()[o.cell],s:h*.62*(j?.7:1),base:true,rise:0,riseTo:1,speed:11,wait:Math.abs(j)*.035,rot:(i%2?-.12:.12)+side(dir[0],dir[1])*-.16+j*.2,front:o.group?0:null,life:o.stand??1,out:.25,tint:tone(o.tint).map(v=>v*(j?.7:1))/* 양옆은 한 단 어둡게: 한 덩이로 뭉치지 않는다 */,kind:'r3051-stake',i}));}
   /* rift = 솟는 순간 바닥이 갈라지고 흙먼지가 인다 */if(o.rift){const a0=rnd(TAU);for(let j=0;j<(low()?2:4);j++){const a=a0+j*TAU/4+rnd(.5,-.5),l=rnd(1.15,.75),z=q=>V(x+Math.cos(a+q*.22*(j%2?-1:1))*l*q,.05,y+Math.sin(a+q*.22*(j%2?-1:1))*l*q);own(strand({p:[z(0),z(.34),z(.67),z(1)],row:K()[o.rift],w:.2,w1:.04,speed:14,rep:.3,sway:0,a:.9,add:.4,front:0,life:.85,kind:'r3051-rift',i}));}for(let j=0;j<(low()?1:3);j++){const a=rnd(TAU),X=x+Math.cos(a)*.45,Y=y+Math.sin(a)*.45;own(strand({p:[V(X,.05,Y),V(X,.45,Y),V(X+Math.cos(a)*.35,.8,Y+Math.sin(a)*.35),V(X+Math.cos(a)*.8,1.15,Y+Math.sin(a)*.8)],row:K()[o.row],w:.75,w1:.2,speed:8,rep:.3,flow:1.4,sway:.05,life:.6,kind:'r3051-march',i}));}}}else for(const j of low()?[0]:L){const w=j*.34;/* 영웅보다 앞(화면 아래)에 솟는 것은 영웅을 가리지 않게 앞 겹으로 보낸다: 앞 겹은 영웅 둘레에서 옅어진다 */const p=P(),back=o.under&&x+y<=p.x+p.y+.3?0:null,R=o.sprout?.1:0;/* sprout 의 테는 한쪽으로 비껴 선 가는 빛 *//* halo = 검은 것이 어두운 바닥에 묻히지 않게 뒤에 서는 빛의 테 */if(o.halo)sprout(own(strand({p:[V(x-dir[1]*w-.12-R,-.05,y+dir[0]*w-.12+R),V(x-dir[1]*w-.12-R,h*.37,y+dir[0]*w-.12+R),V(x-dir[1]*w*1.5+dir[0]*.2-.12-R,h*(j?.54:.77),y+dir[0]*w*1.5+dir[1]*.2-.12+R),V(x-dir[1]*w*2.2+dir[0]*.5-.12-R,h*(j?.72:1.08),y+dir[0]*w*2.2+dir[1]*.5-.12+R)],row:K()[o.halo],w:(j?.6:.95)*(o.fat??1)*(o.rim??1.45),w1:o.sprout?.12:.34,speed:9,flow:0,rep:o.sprout?.045:.0001,add:o.sprout?.4:.5,a:o.sprout?1:.62,front:back,life:o.stand??.62,wait:Math.abs(j)*.03,kind:'r3051-march',i})));sprout(own(strand({p:[V(x-dir[1]*w,-.05,y+dir[0]*w),V(x-dir[1]*w,h*.35,y+dir[0]*w),V(x-dir[1]*w*1.5+dir[0]*.2,h*(j?.5:.72),y+dir[0]*w*1.5+dir[1]*.2),V(x-dir[1]*w*2.2+dir[0]*.5,h*(j?.66:1),y+dir[0]*w*2.2+dir[1]*.5)],row:K()[o.row],w:(j?.6:.95)*(o.fat??1),w1:.1,speed:9,flow:2.4,rep:o.rep??.3,add:o.add??0,front:back,life:o.stand??.62,wait:Math.abs(j)*.03,kind:'r3051-march',i})));}crash(x,y,{v:.45,shake:.2,fire:3,...o.hit});}}};}
const G_=(x,y)=>N.kit.G(()=>blocked(x,y,.2),false);
/* 닫히기: 두 장이 양옆에서 미끄러져 와 가운데서 맞물린다. 앞이나 뒤로 비키면 된다 */
function shut(o){const A=now(),list=row(things,o.lend).filter(q=>!o.only||o.only.some(c=>q.cell===C()[c])),p=P();if(list.length<2)return null;list.sort((a,b)=>side(a.x-p.x,a.y-p.y)-side(b.x-p.x,b.y-p.y));const two=[list[0],list[list.length-1]],m=aimer(.78,.28);let done=false;
 two.forEach((q,k)=>{const s=k?1:-1;borrow(q,(v,dt,w)=>{const t=A.t,go=ease(t/.55),d=mix(mix(2.5,3,ease(span(t,.5,.94))),.62,cube(span(t,.94,HIT)))+/* 벌린 채로 덜컹거리며 때를 기다린다 */.17*Math.sin(Q.S.t*12+k)*span(t,.15,.36)*(1-span(t,.86,.94)),off=ease(span(t,HIT+.4,HIT+1)),g=go*(1-off);v.x=mix(w.x,m.x+s*SX*d,g);v.y=mix(w.y,m.y-s*SX*d,g);v.s=mix(w.s,o.s??2.7,g);v.h=Math.sin(Math.PI*clamp(t/.55))*.5;v.rise=v.riseTo=1;v.rot=(-s*.12*ease(span(t,.5,.94))+s*.3*ease(span(t,.94,HIT)))*(1-off)*(1-span(t,HIT,HIT+.3))+(t<.94?Math.sin(t*30+k)*.018*span(t,.4,.9):0);v.front=g>.6?1:null;if(o.solid)v.a=mix(w.a,1,span(t,.5,.9)*(1-off));});});
 hits(HIT,BLOW,h=>Math.abs(side(h.x-m.x,h.y-m.y))<1&&Math.abs(deep(h.x-m.x,h.y-m.y))<.72);
 return{len:HIT+1.05,sound:[[0,()=>o.pull?.()],[.9,()=>whoosh(1.3)]],tick(dt){m.tick(dt);if(!done&&A.t>=HIT){done=true;crash(m.x,m.y,{h:1,...o.hit});}}};}

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3051)
const roots=(kind,f)=>n=>{const p=P(),L=row(strands,kind).map(s=>[...s.p[0]]).sort((a,b)=>Math.hypot(a[0]-p.x,a[2]-p.y)-Math.hypot(b[0]-p.x,b[2]-p.y));return L.slice(0,n).map(v=>f?f(v):v);},shoulders=(r,h)=>n=>{const e=boss(),p=P(),d=dirTo(p.x,p.y);return Array.from({length:n},(_,i)=>{const l=(i-(n-1)/2)*r;return V(e.x-d[0]*.55-d[1]*l,h,e.y-d[1]*.55+d[0]*l);});};
const glass=()=>noise(.14,.4,7000,1300,'highpass');
const TABLE={
 dist01:[{name:'조여드는 거미줄',k:.6,run:()=>snare({row:'silk',n:4,w:.34,w1:.5,fan:.62,high:5.4,pull:()=>chime(4),hit:{bits:[['feather',5,3.4,.32,1],['shard',5,4.4,.22]],sound:()=>{chime(8);chime(1);}}})},
  {name:'떨어지는 고치',k:.6,brand:false,run:()=>plunge({lend:'bell',only:['cocoon'],n:2,s:1.9,high:4.7,pull:()=>chime(2),hit:{bits:[['bone',3,4.4,.34],['feather',5,3,.3,1],['shard',5,4.6,.24]]}})}],
 dist02:[{name:'발목을 잡는 손',k:.85,run:()=>grab({cells:['hand2','hand','hand3','hand'],n:4,s:1.95,foam:'drop',wet:true,tint:[.92,1.08,.94],pull:()=>noise(.1,.5,1400,260),hit:{bits:[['drop',12,4.6,.2],['weed',2,3,.4]]}})},
  {name:'얼굴이 실린 물결',k:.85,brand:false,run:()=>wave({row:'water',lip:['water','soul'],riders:['face','face','face'],s:1.5,h:1.7,thick:1.35,rows:4,add:.08,foam:'drop',tint:[.74,.92,.84],pull:()=>noise(.16,.9,900,200)})}],
 dist03:[{name:'끊어진 사슬',run:()=>sweep({row:'chain',trail:'flame',w:.86,w1:1.1,rep:.3,add:.25,bit:'stone',pull:()=>clank(1.1),crack:()=>clank(1.6)})},
  {name:'일곱 그림자',brand:false,run:()=>wheel({row:'shade',under:'flame',n:7,w:1.15,tall:2.5,bit:'ash',leaf:true,pull:()=>noise(.14,1,420,90),hit:{bits:[['ash',8,3.4,.3,1]]}})}],
 dist04:[{name:'동료의 칼',k:.8,run:()=>volley({lend:'sword',draw:'blade',n:4,gap:.24,s:2.1,lit:[1.5,1.55,1.7],pull:()=>clank(.7),hit:{bits:[['stone',5,4,.24]],sound:()=>clank(1.2)}})},
  {name:'무덤에서 뻗은 손',brand:false,run:()=>grab({cells:['hand'],n:4,s:1.9,foam:'stone',tint:[1.25,1.4,1.7],pull:()=>rumble(.5,.5),hit:{bits:[['stone',10,4.4,.26],['ash',5,3,.28,1]]}})}],
 dist05:[{name:'기둥에서 뛰어내린 불',run:()=>arc({row:'flame',from:roots('fire',v=>V(v[0],.3,v[2])),n:3,w:1.05,w1:.3,flow:2.6,add:.35,tall:3.4,pull:()=>noise(.14,.6,900,260),hit:{fire:10,bits:[['ash',5,3,.28,1]],sound:()=>noise(.2,.4,1500,200)}})},
  {name:'엇갈린 사슬',run:()=>snare({row:'chain',n:3,w:.46,w1:.46,rep:.42,fan:1,high:3.4,pull:()=>clank(.9),hit:{bits:[['stone',8,4.6,.28]],sound:()=>clank(1.7)}})}],
 dist06:[{name:'땅을 가르는 불',k:.55,run:()=>march({row:'flame',n:7,tall:3,add:.3,bit:'stone',pull:()=>noise(.2,.9,500,100),hit:{bits:[['stone',2,4.6,.34]],sound:()=>noise(.12,.3,1200,180)}})},
  {name:'떨어지는 바위',k:.55,brand:false,run:()=>plunge({cell:'stone',ember:true,tint:[1.7,1.15,.95],n:3,s:2.3,gap:.36,high:5.4,turn:1.5,r:.95,pull:()=>rumble(.9,.9),hit:{fire:8,bits:[['stone',9,5.6,.46],['ash',4,3,.3,1]],v:1.3,shake:.5}})}],
 ep1a08:[{name:'떨어지는 등',k:.85,brand:false,run:()=>plunge({lend:'lamp',n:2,s:2,high:4.2,sink:.3,pull:()=>noise(.06,.3,5200,1800,'highpass'),hit:{fire:9,bits:[['glass',10,5,.24]],sound:glass}})},
  {name:'닫히는 커튼',k:.85,run:()=>shut({lend:'curtain',s:2.9,pull:()=>clank(.6),hit:{bits:[['paper',6,3.6,.34,1],['glass',4,4.4,.2]],sound:()=>clank(1.3)}})}],
 ep1a09:[{name:'파고드는 줄',k:.45,brand:false,run:()=>arc({row:'tube',from:shoulders(1.1,2.3),n:3,gap:.28,w:.4,w1:.16,flow:1.8,add:.1,tall:2.7,pull:()=>chime(3,.7),hit:{bits:[['amber',5,4.2,.2],['leaf',4,3,.3,1]],sound:()=>chime(8)}})},
  {name:'쏟아지는 약병',k:.45,run:()=>plunge({cell:'vial',n:4,gap:.26,s:1.15,high:4.4,turn:3.4,sink:.4,r:.78,pull:()=>chime(6,.6),hit:{v:.6,shake:.24,bits:[['amber',6,4.6,.24],['glass',5,4.8,.2]],sound:glass}})}],
 ep1a10:[{name:'나를 속이던 말',k:.5,run:()=>sweep({row:'lie',w:.62,w1:.7,rep:.24,flow:-.4,bit:'paper',leaf:true,pull:()=>noise(.08,.6,1400,400),crack:()=>noise(.16,.25,3200,600)})},
  {name:'깨진 달빛',k:.5,brand:false,run:()=>volley({lend:'glass',n:4,gap:.22,s:1.05,axis:.5,pull:()=>chime(7,.7),hit:{bits:[['shard',6,4.6,.22]],sound:glass}})}]};

/* 천사의 가면: 이 보스의 고유 스킬은 '수천 개의 얼굴'(R1239)이다. 때리는 자리와 때는 그대로 두고, 장면에 떠 있던 얼굴들이 영웅을 둘러싸 함께 조여든다 */
function faces(){const A=now(),e=boss(),s=e.r1239,L=row(things,'face');if(L.length<4||!s?.aim)return null;const n=L.length,b=rnd(TAU),aim={x:s.aim.x,y:s.aim.y};let hit=0,bite=false,gone=0;
 L.forEach((q,i)=>borrow(q,(v,dt,w)=>{const t=A.t,go=ease(span(t,i*.04,.8+i*.04)),k=cube(span(t,1.2,1.95)),off=hit?ease(span(t,hit+.3,hit+1)):0,g=go*(1-off),r=mix(3.5,.75,k),a=b+i/n*TAU+t*.45+k*1.1;v.x=mix(w.x,aim.x+Math.cos(a)*r,g);v.y=mix(w.y,aim.y+Math.sin(a)*r,g);v.h=mix(w.mid,1.35+Math.sin(t*5+i)*.12,g);v.s=mix(w.s,1.55,g);v.rot=mix(w.rot,Math.sin(t*(5+k*24)+i)*(.08+.1*k),g);v.front=g>.5?1:null;}));
 return{len:4,sound:[[0,()=>noise(.12,1.1,500,120)],[1.15,()=>whoosh(1.2)]],tick(dt){if(!hit&&A.t>=1.95){hit=A.t;crash(aim.x,aim.y,{h:.9,v:1,shake:.45,bits:[['black',8,3.8,.36,1],['white',5,3.4,.34,1],['shard',6,4.6,.22]],sound:()=>clank(.9)});}if(!s.mode&&!hit)gone+=dt;},over:()=>gone>.05||hit&&A.t>=hit+1};}
let seen=null;function watch(){const S=Q.S,e=S?.z==='ep1a11'&&S.mode==='fight'?S.e:null,s=e?.r1239;if(!s?.mode){seen=null;return;}if(s.mode==='windup'&&seen!==s.cast){seen=s.cast;N.join(e,'수천 개의 얼굴',faces);}}
let hooked=false;function install(){if(hooked||typeof tick!=='function')return hooked;hooked=true;const b=tick;tick=Object.assign(function(...a){const r=b.apply(this,a);N.kit.G(watch);return r;},b);return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>N.kit.G(install),{once:true});
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3051__=Object.freeze({revision:'R3051',pure:Object.freeze({TABLE}),install,kit:Object.freeze({/* R4590 다른 묶음의 공격도 무대 줄을 팔로 쓴다 */limb:Object.freeze({on:()=>limbs,aside,arm,reach,holds,armRow}),snare,plunge,grab,wave,sweep,volley,wheel,arc,march,shut,aimer,borrow,crash,roots,shoulders,face})});
})();

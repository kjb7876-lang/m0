/* R3060 사몽 앞 다섯 대면의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051~R3054 것을 쓴다.
 *  봉합부인: 식탁 곁에 떠 있던 재단 가위가 머리 위로 건너와 다물리고, 주전자 부리에서 검은 혀가 휘어 꽂힌다
 *  순찰자: 매달린 열쇠 꾸러미 둘이 번갈아 크게 흔들리며 지나가고, 저절로 쓰이던 문장이 바닥을 긁으며 내려온다
 *  검은 고리: 풀린 태엽 띠가 몸을 빙 둘러 감고 되감기며 조이고, 쓰러졌던 도복 둘이 줄에 끌려 일어서며 달려든다
 *  강재헌 13층: 빼앗은 힘이 집무실 책상을 통째로 밀어붙이고, 발밑에서 손이 솟아 붙든다
 *  강재헌 16층: 등을 맞댄 의자들이 돌며 좁혀 와 한 사람 자리만 남기고, 거울에서 뻗은 문장이 끝을 세워 꽂힌다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit,X=window.__STORYWORLD_SCENE_ATTACKS_R3052__?.kit,Y=window.__STORYWORLD_SCENE_ATTACKS_R3053__?.kit,Z=window.__STORYWORLD_SCENE_ATTACKS_R3054__?.kit;if(!F?.kit||!N?.kit||!W||!X||!Y||!Z||window.__STORYWORLD_SCENE_ATTACKS_R3060__)return;
const Q=F.kit,{now,hits,own,lay,cube,span,side,K,P}=N.kit,{V,TAU,ease,mix,strand,strands,things,pluck,whoosh,of,chime,clank,noise,rumble,thump}=Q,HIT=1.1,{arc,wheel,grab,aimer,crash}=W,{pinch,rake,stab}=X,{rush}=Y,{swing}=Z;
/* 검은 혀가 나오는 자리: 주전자의 부리 */const spout=n=>{const q=of(things,'pot')[0];return q?Array.from({length:n},()=>V(q.x-.1,3.25,q.y+.1)):null;};
/* 가위는 머리 위가 아니라 보스 반대쪽 옆에서 날을 눕혀 들어온다: 보스 몸에도 영웅 몸에도 날이 묻히지 않는다. 닿는 순간에만 다물린다 */const snip=run=>{const q=of(things,'shears')[0],A=now(),r=q?run():null;if(!r)return r;const{open,shut}=Q.S.D.C,t0=r.tick,p=P(),s=side(p.x-A.e.x,p.y-A.e.y)<0?-1:1;A.back.push(()=>{q.cell=open;});
 return{...r,tick(dt){t0(dt);const t=A.t,g=ease(span(t,0,.62))*(1-ease(span(t,HIT+.62,HIT+1.25))),dn=cube(span(t,.92,HIT)),d=s*g*mix(2.3,.85,dn)*Math.SQRT1_2;q.cell=t>=HIT-.05&&t<HIT+.62?shut:open;q.x+=d;q.y-=d;q.h=mix(q.h,mix(2.5,1.15,dn),g);q.rot-=s*g*mix(.95,1.35,dn);}};};
/* 태엽: 풀린 필름 한 줄이 시계 태엽처럼 영웅을 몇 바퀴 감고 있다가, 되감기며 몸에 붙을 때까지 조인다. 이어진 한 줄이고 두 끝은 가늘게 말려 사라진다 */function mainspring(o){const A=now(),e=A.e,m=aimer(.82),n=9,L=Array.from({length:n},(_,i)=>own(strand({p:[0,0,0,0].map(()=>V(e.x,1.5,e.y)),row:K()[o.row],w:i?o.w:.02,w1:i<n-1?o.w:.02,grow:1,rep:o.rep,flow:1.4,sway:0,kind:'r3052-spring',i})));let done=false;
 hits(HIT,.35,h=>Math.hypot(h.x-m.x,h.y-m.y)<.92);
 return{len:HIT+.85,sound:[[0,()=>o.pull?.()],[.4,()=>o.pull?.()],[.86,()=>whoosh(1.1)]],tick(dt){m.tick(dt);const t=A.t,go=ease(span(t,.02,.62)),k=cube(span(t,.86,HIT)),off=span(t,HIT+.42,HIT+.8),x=mix(e.x,m.x,go),y=mix(e.y,m.y,go),turn=t*1.5+k*3.6+off,R=u=>mix(mix(.5,1+u*.26,go),.62+u*.02,k)+off*.35,H=u=>mix(mix(1.5,.3+u*.17,go),.3+u*.15,k),X=u=>{const a=turn+u*TAU/3;return[V(x+Math.cos(a)*R(u),H(u),y+Math.sin(a)*R(u)),a];},q=4/3*Math.tan(TAU/12);
  L.forEach((s,i)=>{if(!s)return;const[a,u]=X(i),[z,v]=X(i+1),ra=R(i)*q,rz=R(i+1)*q;lay(s,[a,V(a[0]-Math.sin(u)*ra,mix(a[1],z[1],.33),a[2]+Math.cos(u)*ra),V(z[0]+Math.sin(v)*rz,mix(a[1],z[1],.67),z[2]-Math.cos(v)*rz),z]);s.a=ease(span(t,0,.25))*(1-off);/* 등 뒤로 도는 쪽은 몸 뒤에 또렷이, 앞으로 도는 쪽만 옅게 */const c=(a[0]+z[0])/2-x+(a[2]+z[2])/2-y;s.front=k>.3&&c<.35*R(i)?0:null;});
  if(!done&&t>=HIT){done=true;for(const s of L)if(s)pluck(s,.1);crash(m.x,m.y,{h:.9,...o.hit});}}};}
/* 어두운 방에서 움직이는 동안만 밝힌다(끝나면 빌린 자리와 함께 되돌아간다) */const glow=(kind,k,run)=>{const L=of(things,kind),m=L.map(q=>q.move),r=run();if(r)L.forEach((q,i)=>{if(q.move!==m[i])q.tint=q.tint.map(v=>v*k);});return r;};
/* 거울에 붙은 쪽이 아니라 바깥 끝이 선다: 왼쪽 문장은 앞 끝, 오른쪽 문장은 뒤 끝 */const far=s=>s.i%2?3:0;

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3060)
const TABLE={
 'sz115-S01-5':[{name:'재단 가위',k:.8,run:()=>snip(()=>pinch({lend:'shears',s:3.1,pull:()=>clank(.7),hit:{fire:4,bits:[['petal',9,4.4,.26,1]],sound:()=>{clank(1.9);noise(.14,.3,5200,1200);}}}))},
  {name:'주전자의 검은 혀',brand:2,run:()=>arc({row:'tongue',from:spout,n:3,gap:.3,w:1.05,w1:.7,rep:.09,flow:1.8,tall:2.4,bow:2,front:1,edge:['thread','thread'],pull:()=>noise(.14,.7,420,120),hit:{fire:3,bits:[['petal',5,4,.24,1]],sound:()=>noise(.18,.35,900,160)}})}],
 'sz115-S02-8':[{name:'열쇠 꾸러미',run:()=>swing({lend:'keys',n:2,s:2.5,lit:[1.4,1.34,1.2],pull:()=>clank(.8),hit:{fire:8,bits:[['dust',6,4.4,.22]],sound:()=>clank(1.8)}})},
  {name:'저절로 쓰이는 문장',brand:2,run:()=>rake({row:'chalk',n:5,gap:.6,w:.62,bit:'dust',glow:.3,pull:()=>noise(.08,.8,5200,3400,'highpass'),crack:()=>noise(.16,.3,4600,900)})}],
 'sz115-S03-7':[{name:'되감기는 태엽',brand:2,run:()=>mainspring({row:'coil',w:.62,rep:.13,pull:()=>clank(.9),hit:{fire:6,bits:[['bit',9,4.8,.24]],sound:()=>clank(1.7)}})},
  {name:'다시 일어서는 도복',run:()=>rush({lend:'puppet',cells:['puppetB','puppetA','puppetB'],n:2,gap:.42,R:2.9,s:3,jerk:true,lit:[1.2,1.2,1.24],pull:()=>noise(.1,.5,1800,500),hit:{fire:2,bits:[['plaster',7,4.2,.24]],sound:()=>{thump(1);noise(.12,.3,1400,300);}}})}],
 'sz115-S04-11':[{name:'밀려오는 집무실',run:()=>rush({lend:'desk',cells:['desk','desk','desk'],n:1,R:3.6,s:3.5,pass:1.2,r:1,lit:[1.75,1.65,1.55],pull:()=>rumble(1,.9),hit:{fire:6,bits:[['glass',7,4.8,.24],['grit',7,4.6,.28]],sound:()=>{clank(1.6);thump(1.3);}}})},
  {name:'바닥에서 뻗은 손',brand:2,run:()=>grab({cells:['fist'],n:3,s:2.4,foam:'grit',tint:[1.5,1.48,1.56],pull:()=>rumble(.8,.6),hit:{fire:5,bits:[['grit',9,4.6,.26]],sound:()=>thump(1.4)}})}],
 'sz115-S04-14':[{name:'한 사람만 남는 의자',brand:2,run:()=>glow('chair',1.75,()=>wheel({lend:'chair',n:6,s:1.9,h:.95,bit:'drop',pull:()=>noise(.12,.8,500,1400,'bandpass'),hit:{fire:4,bits:[['drop',10,4.8,.22]],sound:()=>{clank(1.4);thump(1);}}}))},
  {name:'거울이 고쳐 쓴 문장',run:()=>stab({lend:'line',tip:far,n:2,gap:.42,w:.8,w1:.8,tall:4,bow:1.2,pull:()=>noise(.08,.6,900,2600,'bandpass'),hit:{fire:5,bits:[['glass',7,4.6,.22]],sound:()=>clank(1.4)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3060__=Object.freeze({revision:'R3060',pure:Object.freeze({TABLE})});
})();

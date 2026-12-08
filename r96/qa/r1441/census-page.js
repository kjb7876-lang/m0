// R1441 조형물 전수 측정(페이지 안). 실제 프레임 명령(three.render 의 frame.commands)에서 조형물 그림을 찾아 짝짓는다.
//  __R1441C.reset() → 카메라를 옮겨 가며 __R1441C.grab() 여러 번 → __R1441C.report()
(()=>{if(window.__R1441C)return;
const C=window.__R1441C={seen:new Map(),want:0,frames:0};
const arts=a=>[a?.r303Skin?.path,a?.r81NativeSkin?.path,a?.path,a?.r1237Reskin?.path].filter(Boolean).map(String);
const base=s=>String(s||'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];
const bn=s=>base(s).split('/').pop().replace(/\.(webp|png|jpg)$/,'');
const ACTOR=/^assets\/(vfx|r190|r411|heroes?|hero|mobs?|enemies|npc|actors)\//;
function match(cmds){C.frames++;const imgs=[];for(const q of cmds||[]){if(!q||q.kind!=='image'||!q.points||q.points.length<4)continue;const s=base(q.sourcePath||q.image?.src||q.image?.currentSrc||'');if(!s||ACTOR.test(s))continue;
  const P=q.points,fx=(P[2][0]+P[3][0])/2,fy=Math.max(P[2][1],P[3][1]);imgs.push({s,b:bn(s),P,fx,fy,w:Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),used:false});}
 for(const a of room?.props||[]){if(!a||typeof a!=='object'||!Number.isFinite(a.x+a.y)||a.visible===false||a.r303Hide)continue;const q=project(a.x,a.y);if(q.x<20||q.x>W-20||q.y<20||q.y>H+40)continue;
  const k=a.id||('@'+a.x+','+a.y),lift=Math.max(0,+a.visualLiftPx||0),names=arts(a).map(bn);let best=null,bd=1e9;if(!names.length){if(!C.seen.has(k))C.seen.set(k,{a,img:null,code:true,q:{x:+q.x.toFixed(1),y:+q.y.toFixed(1)},tz:TILE*zoom});continue;}
  for(const m of imgs){if(m.used)continue;if(!names.includes(m.b))continue;const dx=Math.abs(m.fx-q.x),dy=m.fy-q.y;if(dx>Math.max(40,m.w*.6)||dy>50||dy<-lift-30*zoom-50)continue;const d=dx+Math.abs(dy+lift)*.5;if(d<bd){bd=d;best=m;}}
  const prev=C.seen.get(k);if(best){best.used=true;C.seen.set(k,{a,img:{s:best.s,P:best.P.map(v=>[+(+v[0]).toFixed(1),+(+v[1]).toFixed(1)])},q:{x:+q.x.toFixed(1),y:+q.y.toFixed(1)},tz:TILE*zoom});}
  else if(!prev)C.seen.set(k,{a,img:null,q:{x:+q.x.toFixed(1),y:+q.y.toFixed(1)},tz:TILE*zoom});}}
function wrap(){const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(!r||r.__r1441c)return !!r;const f=r.render;r.render=function(frame,...x){try{if(C.want>0){C.want--;match(frame?.commands);}}catch(e){C.err=String(e).slice(0,200);}return f.call(this,frame,...x);};r.__r1441c=true;return true;}
C.reset=()=>{wrap();C.seen.clear();C.frames=0;};
C.grab=n=>new Promise(res=>{wrap();C.want=n||2;const t0=Date.now();const g=()=>(C.want<=0||Date.now()-t0>6000)?res(C.frames):setTimeout(g,50);g();});
C.stops=(span=7)=>{const pts=[];for(const a of room?.props||[]){if(!a||!Number.isFinite(a.x+a.y)||a.visible===false||a.r303Hide)continue;if(!pts.some(p=>Math.abs(p.x-a.x)+Math.abs(p.y-a.y)<span))pts.push({x:a.x,y:a.y});}return pts;};
C.report=()=>{const L=room.exploration||{},A=window.StoryPhase1;const bl=(x,y,s)=>{try{return !!A.explorationBlocked(L,x,y,s);}catch(_){return null;}};
 const out=[];const trans=[...(L.worldR74?.doors||[]),L.entry,L.entrance,room.altar,room.objective,L.samongR103?.exit,L.samongR103?.dais].filter(t=>t&&Number.isFinite(t.x+t.y));
 for(const [k,{a,img,tz,code}] of C.seen){const flags=Object.keys(a).filter(x=>/^r\d|^sin|^solid$|^interactive$|^name$|^label$|^kind$/.test(x)&&a[x]).slice(0,24);
  const d=(dx,dy)=>{for(let s=.1;s<=1.6;s+=.1)if(bl(a.x+dx*s,a.y+dy*s,.02))return +s.toFixed(1);return 9;};
  let wt=0,slope=null,flip=false;if(img){const P=img.P;const w=P[1][0]-P[0][0];wt=Math.abs(w)/tz;flip=w<0;slope=Math.abs(w)>1?(P[1][1]-P[0][1])/w:0;}
  let fpr=0;for(const r of [.15,.25,.35,.5,.7])if(bl(a.x,a.y,r)===false)fpr=r;else break;
  out.push({id:String(a.id||k).slice(0,70),art:(arts(a)[0]||a.r74Prop||a.kind||'').split('/').slice(-2).join('/'),x:+a.x.toFixed(2),y:+a.y.toFixed(2),h:a.height,lift:+a.visualLiftPx||0,solid:a.solid===true,flags,
   drew:!!img||!!(code&&a.r123Deco),code:!!code,src:img?img.s.split('/').slice(-2).join('/'):null,wt:+wt.toFixed(2),slope:slope==null?null:+slope.toFixed(2),flip,inWall:bl(a.x,a.y,.02),fpr,wall:{mx:d(-1,0),my:d(0,-1),px:d(1,0),py:d(0,1)},
   corr:(bl(a.x-1,a.y,.1)&&bl(a.x+1,a.y,.1))||(bl(a.x,a.y-1,.1)&&bl(a.x,a.y+1,.1)),nearT:trans.length?+Math.min(...trans.map(t=>Math.hypot(t.x-a.x,t.y-a.y))).toFixed(2):99,
   deco:a.r123Deco?{kind:a.r123Deco.kind,face:a.r123Deco.face||null}:null});}
 return {room:room.id,layer,zone:L.samongR115?.zone||null,indoor:L.worldR74?.mode||null,style:L.worldR74?.style||null,total:(room.props||[]).length,props:out,err:C.err||null};};
})();

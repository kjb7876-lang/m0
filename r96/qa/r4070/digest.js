// twin.mjs 가 게임 안에 심는 기록기(검사 전용, 게임에는 안 실림)
()=>{if(window.__twin)return;const T=window.__twin={ev:{공격:0,맞음:0,죽음:0,사라짐:0,이펙트:0,화살:0,확대바뀜:0},hud:0};
 // three 의 이름표(generateUUID)는 게임과 같은 난수를 쓴다. 그리는 물건 수가 달라지는 것은 판정과 상관없으므로 따로 뗀다
 const game=Math.random;let u=1;T.rnd=0;Error.stackTraceLimit=3;Math.random=function(){if((new Error().stack||'').includes('generateUUID')){u=u*16807%2147483647;return u/2147483647;}T.rnd++;return game();};
 const f=(v,n=4)=>typeof v==='number'&&Number.isFinite(v)?+v.toFixed(n):v==null?'':typeof v==='object'?'{}':String(v);const was={};let z0=0;
 const row=()=>{const out=[];
  for(const e of room?.enemies||[]){const a=e.attack,w=was[e.id]||{};if(a&&!w.a)T.ev.공격++;if(w.hp!==undefined&&e.hp<w.hp){T.ev.맞음++;if(e.hp<=0&&w.hp>0)T.ev.죽음++;}was[e.id]={a:!!a,hp:e.hp};
   out.push(['몹',e.id,f(e.x),f(e.y),f(e.hp,2),e.state,e.direction,e.moving?1:0,a?f(a.elapsed)+':'+f(a.angle):'-',f(e.deadAt),f(e.hitTimer),f(e.rangedWindup),e.phase??'',e.spawnState??''].join(','));}
  {const on=new Set((room?.enemies||[]).map(e=>String(e.id)));for(const id in was)if(!on.has(id)){if(was[id].hp>0)T.ev.사라짐++;delete was[id];}}
  const p=player;out.push(['영웅',f(p.x),f(p.y),f(p.hp,1),p.level,f(p.xp,1),f(p.samong),f(p.samongCD),JSON.stringify(p.cooldowns||p.cd||0),p.direction??'',p.kills??''].join(','));
  out.push('화살 '+projectiles.length+':'+projectiles.map(b=>f(b.x,3)+','+f(b.y,3)).join(';'));out.push('장판 '+hazards.length+':'+hazards.map(h=>f(h.x,3)+','+f(h.y,3)+','+f(h.age??h.time,3)).join(';'));
  const by={};for(const e of effects){by[e.type]=(by[e.type]||0)+1;}out.push('이펙트 '+effects.length+':'+Object.keys(by).sort().map(k=>k+by[k]).join(',')+':'+f(effects.reduce((s,e)=>s+(e.x||0)+(e.y||0)*3+(e.age||0),0),3));T.ev.이펙트=Math.max(T.ev.이펙트,effects.length);T.ev.화살=Math.max(T.ev.화살,projectiles.length);
  if(zoom!==z0){T.ev.확대바뀜++;z0=zoom;}out.push('카메라 '+f(zoom,6)+','+f(cam.x)+','+f(cam.y)+' 흔들림 '+f(shake)+' 시각 '+f(time));out.push('난수 '+T.rnd);return out.join('|');};
 // 출발점: 판정 상태에 3D 몸의 방향·크기까지 더한 것(난수 횟수는 여기서부터 센다)
 T.start=()=>{T.rnd=0;const s=row()+'|'+JSON.stringify((window.__STORYWORLD_MOB3D_R1410__?.inspect?.().instances)||[])+'|'+(__vt.frame??'');for(const k in T.ev)T.ev[k]=0;return s;};
 // 화면에 나가는 명령(3D 가 버리는 몹 몸 그림은 빼고): 적중 이펙트·그림자·체력바·글자의 자리와 투명도
 let last=[];const R3=()=>__STORYWORLD_PHASE1__.controller.state.three;let hooked=null;const hook=()=>{const R=R3();if(!R||hooked===R)return;hooked=R;const g=R.render;R.render=function(q,...a){last=(q?.commands||[]).slice();return g.call(this,q,...a);};};
 const cmds=()=>last.filter(c=>!(c.kind==='image'&&/^(enemy:|r248:mob:|r161:puppet:|r1206:mob:)/.test(String(c.owner?.id)))).map(c=>[c.key,c.kind,String(c.sourcePath||'').replace(/^https?:\/\/[^/]*/,"").slice(-40),(c.sourceRect||[]).map(Math.round).join(' '),f(c.style?.globalAlpha,3),(c.points||c.paths?.[0]?.points||[]).slice(0,4).map(p=>f(p[0],1)+' '+f(p[1],1)).join(' ')].join('\t'));
 const grab=W=>{const D=__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement,c=T.cv??=document.createElement('canvas'),H=Math.round(D.height/D.width*W);c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(D,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return {w:W,h:H,d:btoa(s)};};
 let home=null;
 T.go=async(n,k0,shot,W,force)=>{const rows=[],shots=[],at=[],bodies=[],draws=[];hook();for(let i=0;i<n;i++){const k=k0+i;
  if(force){// 견주기를 넓히려고 싸움을 거칠게 만든다(두 판에 똑같이): 몹 곁으로 순간이동, 화면 밖으로 갔다 오기, 큰 피해로 죽이기, 손 확대
   const L=room.enemies.filter(e=>e.hp>0);if(home&&k>=home[2]){player.x=home[0];player.y=home[1];home=null;}else if(!home&&k%50===0&&L.length){const e=L[(k/50)%L.length];player.x=e.x+1;player.y=e.y+1;}else if(!home&&k%130===70){home=[player.x,player.y,k+24];const e=L[L.length-1];if(e){player.x=e.x;player.y=e.y;}}
   if(k%45===30&&L.length>3){const e=L.filter(e=>!e.boss&&!e.midboss).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(e){hitEnemy(e,e.maxHp*.1);if(k%90===30&&e.hp>0){e.hp=1;hitEnemy(e,1e9);}}}if(k%200===150&&typeof room.towerR1431==='undefined')canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:k%400===150?-1:1,cancelable:true}));}
  const see=shot&&k%shot===shot-1;if(see)__pfCfg.nullgl=false;__vt.step();if(see){shots.push(grab(W));at.push(k);__pfCfg.nullgl=true;}await __vt.settle(8000,3);rows.push(row());draws.push(cmds().join('\n'));last=[];bodies.push(((window.__STORYWORLD_MOB3D_R1410__?.inspect?.().instances)||[]).map(i=>Object.values(i).join(',')).join('|'));}return {rows,bodies,draws,shots,at};};}

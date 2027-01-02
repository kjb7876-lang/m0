// R4082 싸움이 자리 잡은 뒤에도 장면마다 새로 만들거나 그래픽 카드로 다시 보내는 것: 부른 곳별 횟수·바이트. N= FOES=
const E=process.env,N=+(E.N||40),FO=+(E.FOES??2);const {open}=await import('../r1700/lib.mjs?churn');
for(const scn of process.argv.slice(2)){const S=await open({HERO:E.HERO||'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:+(E.STEP||7),held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;try{
 await S.boot();await S.go(scn);await S.pilot();
 console.log(scn,await A(async([N,FO])=>{clearInterval(window.__hold);const V=__vt,T=__STORYWORLD_PHASE1__.controller.state.three,gl=T.renderer.getContext();
  const L=room.enemies.filter(e=>!e.boss&&!e.midboss&&e.hp>0).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).slice(0,FO),X=player.x,Y=player.y;
  L.forEach((e,i)=>{const a=i/FO*6.283+.4;e.x=X+Math.cos(a)*1.7;e.y=Y+Math.sin(a)*1.7;});guide=false;auto=FO>0;
  const hold=()=>{player.hp=maxHP();player.invincible=1e9;for(const e of L)e.hp=e.maxHp=Math.max(e.maxHp,1e7);};
  for(let i=0;i<50;i++){hold();await V.step(1000/30);await V.settle(8000,1);}
  const M=new Map(),undo=[],where=()=>{const s=(new Error().stack||'').split('\n').slice(3).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^ )]*\//,'').replace(/\?[^:)]*/,'')).filter(l=>!/three\.(core|module)/.test(l)&&!/<anonymous>/.test(l));return s.slice(0,2).join(' < ');};
  const put=(k,b)=>{const q=k+' · '+where(),r=M.get(q)||{n:0,b:0};r.n++;r.b+=b||0;M.set(q,r);};
  const w=(o,n,f)=>{const own=Object.prototype.hasOwnProperty.call(o,n),b=o[n];if(typeof b!=='function')return;o[n]=function(...a){put(n,f?f(a):0);return b.apply(this,a);};undo.push(()=>{if(own)o[n]=b;else delete o[n];});};
  const size=v=>v?.byteLength??(typeof v==='number'?v:0),pic=a=>{const s=a[a.length-1];return s?.byteLength??(s?.width?s.width*s.height*4:0);};
  w(gl,'bufferData',a=>size(a[1]));w(gl,'bufferSubData',a=>size(a[2]));w(gl,'texImage2D',pic);w(gl,'texSubImage2D',pic);w(gl,'createBuffer');w(gl,'createVertexArray');w(gl,'createTexture');w(gl,'linkProgram');w(gl,'generateMipmap');
  const P=CanvasRenderingContext2D.prototype;w(P,'getImageData',a=>a[2]*a[3]*4);w(P,'putImageData',a=>a[0].width*a[0].height*4);
  w(Document.prototype,'createElement');const BG=T.T.BufferGeometry.prototype;w(BG,'dispose');w(T.T.Material.prototype,'dispose');w(BG,'computeBoundingSphere');w(BG,'computeBoundingBox');w(T.T.Material.prototype,'clone');w(Element.prototype,'getBoundingClientRect');
  try{for(let i=0;i<N;i++){hold();await V.step(1000/30);await V.settle(8000,1);}}finally{for(const u of undo.reverse())u();}
  return '장면마다\n'+[...M].filter(([,r])=>r.n/N>=.25||r.b/N>30000).sort((a,b)=>b[1].b-a[1].b||b[1].n-a[1].n).slice(0,46).map(([k,r])=>'  '+(r.n/N).toFixed(2).padStart(7)+'번 '+(r.b/N/1024).toFixed(1).padStart(8)+'KB  '+k.slice(0,210)).join('\n');},[N,FO]));
}catch(e){console.log(scn,'실패',String(e).slice(0,400));}finally{await S.b.close();}}

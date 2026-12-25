// 화면 한 조각을 브라우저 합성 대신 직접 겹쳐 뽑는다(느린 화면 찍기 1.1초 → 수십 ms). 층 순서와 섞기는 CSS 그대로.
window.SNAP90=(()=>{
 const C=new Map(),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};let out=null,dep=0;const GR=[];const imgs=new Map();
 const split=s=>{const r=[];let d=0,b='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){r.push(b.trim());b='';}else b+=ch;}if(b.trim())r.push(b.trim());return r;};
 const col=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return [0,0,0,0];const v=m[1].split(/[ ,/]+/).map(parseFloat);return [v[0],v[1],v[2],v[3]===undefined?1:v[3]];};
 const L=(s,full)=>s.endsWith('%')?parseFloat(s)/100*full:parseFloat(s);
 // CSS 방사 그라디언트를 한 조각만큼 그린 판(같은 모양이면 다시 쓰기)
 function radial(txt,r,x,y,w,h,D){const key=[txt,r.x,r.y,r.width,r.height,x,y,w,h].join('|');if(C.has(key))return C.get(key);
  const p=split(txt.slice(txt.indexOf('(')+1,txt.lastIndexOf(')')));let cx=r.width/2,cy=r.height/2,rx=0,ry=0;const hd=p[0];
  if(!/^rgb/.test(hd)){p.shift();const [sz,at]=hd.split(' at ');if(at){const a=at.trim().split(/\s+/);cx=L(a[0],r.width);cy=L(a[1],r.height);}const q=(sz||'').replace(/circle|ellipse/,'').trim().split(/\s+/).filter(Boolean);if(q.length===1&&/px/.test(q[0]))rx=ry=parseFloat(q[0]);else if(q.length===2){rx=L(q[0],r.width);ry=L(q[1],r.height);}}
  if(!rx){const fx=Math.max(cx,r.width-cx),fy=Math.max(cy,r.height-cy);rx=fx*Math.SQRT2;ry=fy*Math.SQRT2;}
  const st=p.map(s=>{const c=col(s),t=s.slice(s.lastIndexOf(')')+1).trim();return {c,t:t?(t.endsWith('%')?parseFloat(t)/100:parseFloat(t)/rx):null};});if(st[0].t===null)st[0].t=0;if(st[st.length-1].t===null)st[st.length-1].t=1;for(let i=1;i<st.length-1;i++)if(st[i].t===null){let j=i;while(st[j].t===null)j++;const a=st[i-1].t,b=st[j].t;for(let k=i;k<j;k++)st[k].t=a+(b-a)*(k-i+1)/(j-i+1);}
  const c=mk(Math.round(w*D),Math.round(h*D)),g=c.getContext('2d');g.setTransform(D*1,0,0,D*ry/rx,(r.x+cx-x)*D,(r.y+cy-y)*D);const G=g.createRadialGradient(0,0,0,0,0,rx);
  const put=(t,q)=>{if(t>=0&&t<=1)G.addColorStop(t,`rgba(${q[3]>1e-6?q[0]/q[3]:0},${q[3]>1e-6?q[1]/q[3]:0},${q[3]>1e-6?q[2]/q[3]:0},${q[3]})`);};const pm=c=>[c[0]*c[3],c[1]*c[3],c[2]*c[3],c[3]];
  if(st[0].t>0)put(0,pm(st[0].c));for(let i=0;i<st.length-1;i++){const a=pm(st[i].c),b=pm(st[i+1].c);for(let k=0;k<=12;k++){const u=k/12;put(st[i].t+(st[i+1].t-st[i].t)*u,a.map((v,j)=>v+(b[j]-v)*u));}}if(st[st.length-1].t<1)put(1,pm(st[st.length-1].c));
  g.fillStyle=G;g.fillRect(-9999,-9999*rx/ry,29999,29999*rx/ry);if(C.size>60)C.clear();C.set(key,c);return c;}
 function paint(g,el,x,y,w,h,D,al){const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return;const op=parseFloat(s.opacity)*al;if(!(op>0))return;const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;
  const iso=el.children.length&&(s.zIndex!=='auto'||s.opacity!=='1');   // 쌓임 묶음은 따로 겹친 뒤 한 번에 얹는다
  let G=g,grp=null;if(iso){grp=GR[dep]=GR[dep]||mk(1,1);dep++;if(grp.width!==Math.round(w*D)||grp.height!==Math.round(h*D)){grp.width=Math.round(w*D);grp.height=Math.round(h*D);}G=grp.getContext('2d');G.setTransform(1,0,0,1,0,0);G.globalAlpha=1;G.globalCompositeOperation='source-over';G.filter='none';G.clearRect(0,0,grp.width,grp.height);}
  const pre=()=>{G.setTransform(1,0,0,1,0,0);G.globalAlpha=iso?1:op;G.globalCompositeOperation=iso||s.mixBlendMode==='normal'?'source-over':s.mixBlendMode;};
  if(el.tagName==='CANVAS'){pre();G.filter=s.filter==='none'?'none':s.filter;const kx=el.width/r.width,ky=el.height/r.height;G.drawImage(el,(x-r.x)*kx,(y-r.y)*ky,w*kx,h*ky,0,0,Math.round(w*D),Math.round(h*D));G.filter='none';}
  else{if(s.backgroundColor!=='rgba(0, 0, 0, 0)'){pre();G.fillStyle=s.backgroundColor;G.fillRect((r.x-x)*D,(r.y-y)*D,r.width*D,r.height*D);}
   if(s.backgroundImage.startsWith('radial-gradient')){pre();G.drawImage(radial(s.backgroundImage,r,x,y,w,h,D),0,0);}
   else if(s.backgroundImage.startsWith('url(')){const u=s.backgroundImage.slice(5,-2);let im=imgs.get(u);if(!im){im=new Image();im.src=u;imgs.set(u,im);}if(im.complete&&im.naturalWidth){pre();const k=r.width/(el.offsetWidth||r.width),z=s.backgroundSize.split(' '),tw=(z[0]==='auto'?im.naturalWidth:L(z[0],el.offsetWidth))*k,th=(!z[1]||z[1]==='auto'?(z[0]==='auto'?im.naturalHeight:tw/k*im.naturalHeight/im.naturalWidth):L(z[1],el.offsetHeight))*k,bp=s.backgroundPosition.split(' ').map(v=>parseFloat(v)||0);
     G.save();G.beginPath();G.rect((r.x-x)*D,(r.y-y)*D,r.width*D,r.height*D);G.clip();const P=G.createPattern(im,'repeat');P.setTransform(new DOMMatrix([tw*D/im.naturalWidth,0,0,th*D/im.naturalHeight,(r.x-x+bp[0]*k)*D,(r.y-y+bp[1]*k)*D]));G.fillStyle=P;G.fillRect(0,0,Math.round(w*D),Math.round(h*D));G.restore();}}}
  const ks=[...el.children].map((c,i)=>[c,parseInt(getComputedStyle(c).zIndex)||0,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]);for(const [c] of ks)if(c.tagName==='CANVAS'||c.tagName==='DIV')paint(G,c,x,y,w,h,D,iso?1:op);
  if(iso){dep--;g.setTransform(1,0,0,1,0,0);g.globalAlpha=op;g.globalCompositeOperation=s.mixBlendMode==='normal'?'source-over':s.mixBlendMode;g.drawImage(grp,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';}}
 return (x,y,w,h,q=.93,url=true)=>{dep=0;const D=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.getPixelRatio();out=out||mk(1,1);out.width=Math.round(w*D);out.height=Math.round(h*D);const g=out.getContext('2d');const S=document.querySelector('#stage'),s=getComputedStyle(S);g.fillStyle=s.backgroundColor;g.fillRect(0,0,out.width,out.height);
  const ks=[...S.children].map((c,i)=>[c,parseInt(getComputedStyle(c).zIndex)||0,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]);for(const [c] of ks)if((c.tagName==='CANVAS'||c.tagName==='DIV')&&!['minipanel','status','bossbar','banner','cutin'].includes(c.id))paint(g,c,x,y,w,h,D,1);
  return url?out.toDataURL('image/jpeg',q):out;};})();

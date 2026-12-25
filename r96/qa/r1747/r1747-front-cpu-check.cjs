/* R1747 긴 가구 '앞'에 선 영웅을 가구가 덮지 않는가(CPU 계산. 화면을 그려 본 것은 아니다).
   옛 셈은 물건의 앞 모서리 한 점(bx+by)만 견주어, 벽에 붙은 긴 책장·촛대·책상의 왼쪽·오른쪽 끝 앞에 선 영웅을 '뒤에 있다'고 보고 다리만 남기고 덮거나(R448) 물건을 옅게 했다(R1740·R1620).
   재는 법: 실제 꾸밈 모듈이 그리는 그림과 주인 자료를 받아, 실제 R448 겹침 모듈에 그대로 넣는다. */
'use strict';
const fs=require('fs'),path=require('path'),A=require('../r1740/lib.cjs'),B=require('../r1620/lib.cjs');
let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,600)));};
const R=path.resolve(__dirname,'../..'),CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),r448src=CS('depth-overlap-r448.js');
const overlap=player=>{const win={};new Function('window','localStorage','room','player','setInterval',r448src)(win,{getItem:()=>null,setItem(){}},{props:[]},player,()=>0);return win.__STORYWORLD_DEPTH_OVERLAP_R448__;};
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// 물건 하나를 그 자리의 영웅과 함께 그린다 → {덮임, 옅음, 겹침}
function look(paint,project,player,hx,hy){player.x=hx;player.y=hy;const L=paint(),h=project(hx,hy),H=[h.x-17,h.y-58,h.x+17,h.y+2],cmds=[{kind:'image',key:'hero',order:50,owner:{kind:'hero',id:'hero:1',x:hx,y:hy},sourcePath:'assets/hero.webp',points:box(...H),style:{globalAlpha:1}}];let hit=0,dim=false;
 L.forEach((q,i)=>{const s=q.h/q.rect[3],pv=q.pivot[0]*s,w=q.rect[2]*s,x0=q.o?.flip?q.x-(w-pv):q.x-pv,b=[x0,q.y-q.h,x0+w,q.y];hit=Math.max(hit,Math.max(0,Math.min(b[2],H[2])-Math.max(b[0],H[0]))*Math.max(0,Math.min(b[3],H[3])-Math.max(b[1],H[1]))/(34*60));
  if((q.o?.alpha??1)<.6)dim=true;cmds.push({kind:'image',key:'p'+i,order:60+i,spatialRole:'body',owner:q.owner,sourcePath:'assets/x.webp',points:box(...b),style:{globalAlpha:q.o?.alpha??1}});});
 const n=cmds.length;overlap(player).process(cmds);return{over:cmds.slice(n).some(c=>/^r448:over/.test(c.key)),dim,hit};}
const cells=[];for(let y=0;y<140;y++)for(let x=0;x<140;x++)cells.push([x,y]);
// 물건마다: 앞쪽 두 면을 따라 선 자리(왼끝·가운데·오른끝), 바로 뒤 자리
const spots=(p,f)=>{const X=[f[0]+.12,(f[0]+f[2])/2,f[2]-.12],Y=[f[1]+.12,(f[1]+f[3])/2,f[3]-.12],T=.34;return{front:[...X.map(x=>[p.gx+x,p.gy+f[3]+T]),...Y.map(y=>[p.gx+f[2]+T,p.gy+y])],back:[[p.gx+f[0]-T*.3+(f[2]-f[0])*.35,p.gy+f[1]-T],[p.gx+f[0]-T,p.gy+f[1]-T*.3+(f[3]-f[1])*.35]]};};
function sweep(name,list){let n=0,long=0,back=0,seen=0;const bad=[],lost=[];for(const{p,f,paint,project,player,key}of list){n++;if(Math.max(f[2]-f[0],f[3]-f[1])>1.2)long++;const S=spots(p,f);
  for(const[x,y]of S.front){const v=look(paint,project,player,x,y);if(v.over||v.dim)bad.push([key,+(x-p.gx).toFixed(2),+(y-p.gy).toFixed(2),v.over?'덮음':'옅음']);}
  if(p.height-p.base>75)for(const[x,y]of S.back){const v=look(paint,project,player,x,y);if(v.hit<.35)continue;back++;if(v.over||v.dim)seen++;else lost.push([key,+(x-p.gx).toFixed(2),+(y-p.gy).toFixed(2),+v.hit.toFixed(2)]);}}
 ok(name+': 물건을 넉넉히 읽었다('+n+'개, 긴 것 '+long+'개)',n>300&&long>60,{n,long});
 ok(name+': 물건 앞에 선 영웅을 덮거나 물건을 옅게 하지 않는다',!bad.length,{자리:bad.length,물건:new Set(bad.map(b=>b[0])).size,보기:bad.slice(0,6)});
 ok(name+': 키 큰 물건 바로 뒤에 선 영웅은 그대로 가려진 것으로 다룬다('+seen+'/'+back+')',back>100&&seen/back>.97,lost.slice(0,6));}
// ---- 본편 꾸밈(R1740) ----
{const e=A.engine(),{sb,calls}=e,D=e.A.data,list=[],done=new Set();sb.settings={reducedMotion:true};let hung=0;const hb=[];
 for(const id of Object.keys(D.zone)){const M=/^sz/.test(id),r={id:M?'samong':id,layer:M?'DREAM':'STORY',props:[],enemies:[],...(M?{samongR103:{},samongR115:{zone:id}}:{}),exploration:{floorCells:cells,bounds:[0,0,140,140],planR1740:id}};sb.room=r;const m=e.A.rowsOf(r);if(!m)continue;for(const p of m.rows){const key=p.r1740+(p.flip?'~':'')+(p.up?'^':'');if(done.has(key))continue;done.add(key);
   const paint=()=>{sb.room=r;calls.frames.length=0;calls.scopes.length=0;sb.drawProp(p);return calls.frames.map((q,i)=>({x:q.x,y:q.y,h:q.h,o:q.op,rect:q.f.assetFrame.sourceRect,pivot:q.f.assetFrame.pivot,owner:calls.scopes[i]}));};
   if(p.up){hung++;for(const d of[.35,.8])for(const s of[-.6,0,.6]){const v=look(paint,sb.project,sb.player,p.flip?p.gx+d:p.gx+s,p.flip?p.gy+s:p.gy+d);if(v.over||v.dim)hb.push([key,d,s]);}continue;}
   const f=p.foot.reduce((a,b)=>a?[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]:b.slice(0,4),null);if(!f)continue;list.push({p,f,paint,project:sb.project,player:sb.player,key});}}
 sweep('본편',list);ok('본편: 벽에 건 것('+hung+'개)은 그 앞에 선 영웅을 덮지 않는다',hung>40&&!hb.length,hb.slice(0,6));}
// ---- 사몽 꾸밈(R1620) ----
{const{sb,log,A:S}=B.engine(),D=S.data,list=[],done=new Set();
 for(const id of Object.keys(D.zone)){const r={id:'samong',layer:'DREAM',props:[],enemies:[],samongR103:{},samongR115:{zone:id},exploration:{floorCells:cells,bounds:[0,0,140,140],samongR103:{}}};sb.room=r;const m=S.rowsOf(r);if(!m)continue;for(const p of m.rows){const a=D.art[p.r1620];if(!a?.[7]?.length||p.wire||p.up||p.wall)continue;const key=p.r1620+(p.flip?'~':'');if(done.has(key))continue;done.add(key);
   const paint=()=>{sb.room=r;log.frames.length=0;sb.cam.x=p.gx;sb.cam.y=p.gy;sb.drawProp(p);return log.frames.map(q=>({x:q.x,y:q.y,h:q.h,o:q.o,rect:q.rect,pivot:[a[5],a[4]],owner:q.owner}));};
   const f=a[7].reduce((u,b)=>u?[Math.min(u[0],b[0]),Math.min(u[1],b[1]),Math.max(u[2],b[2]),Math.max(u[3],b[3])]:b.slice(0,4),null);list.push({p,f:p.flip?[f[1],f[0],f[3],f[2]]:f,paint,project:sb.project,player:sb.player,key});}}
 sweep('사몽',list);}
// ---- 7대죄 방 가구(sin-room-art): 앞 모서리 대신 벽과 나란한 판(r83DoorPlane) 하나를 적는다 ----
{const vm=require('vm'),rec=[];let T=null;const ctx={globalAlpha:1,save(){T={x:0,y:0,f:1,a:this.globalAlpha};},restore(){this.globalAlpha=T.a;},translate(x,y){T.x=x;T.y=y;},scale(x){T.f=x;},scope(o,f){this.owner=o;f();},
  drawImage(im,sx,sy,sw,sh,x,y,w,h){rec.push({owner:this.owner,a:this.globalAlpha,b:T.f<0?[T.x-x-w,T.y+y,T.x-x,T.y+y+h]:[T.x+x,T.y+y,T.x+x+w,T.y+y+h]});}};
 const s={console,setInterval:()=>0,localStorage:{getItem:()=>null},ctx,zoom:1,W:1280,H:720,room:null,player:{x:0,y:0,visible:true},project:(x,y)=>({x:640+(x-y)*34,y:300+(x+y)*17}),addImage(){},readyImage:()=>({image:{}}),drawProp(){}};s.window=s;vm.createContext(s);for(const f of['story-maps-r171.js','mammon-bossroom.js','sin-room-art.js'])vm.runInContext(CS(f),s,{filename:f});
 const SA=s.__STORYWORLD_SIN_ROOM_ART__,bad=[],lost=[];let n=0,back=0;const see=(p,hx,hy)=>{s.player.x=hx;s.player.y=hy;rec.length=0;SA.drawOwn(p);const h=s.project(hx,hy),H=[h.x-17,h.y-58,h.x+17,h.y+2],c=[{kind:'image',key:'hero',order:50,owner:{kind:'hero',id:'hero:1',x:hx,y:hy},sourcePath:'assets/hero.webp',points:box(...H),style:{globalAlpha:1}},...rec.map((q,i)=>({kind:'image',key:'p'+i,order:60+i,spatialRole:'body',owner:q.owner,sourcePath:'assets/x.webp',points:box(...q.b),style:{globalAlpha:q.a}}))];
   const m=c.length;let hit=0;for(const q of rec)hit=Math.max(hit,Math.max(0,Math.min(q.b[2],H[2])-Math.max(q.b[0],H[0]))*Math.max(0,Math.min(q.b[3],H[3])-Math.max(q.b[1],H[1]))/2040);overlap(s.player).process(c);return{over:c.slice(m).some(q=>/^r448:over/.test(q.key)),dim:c.slice(1,m).some(q=>q.style.globalAlpha<.6),hit};};
 for(const[id,t]of Object.entries(SA.themes))for(const q of t.props){n++;const p={id:'sin-art:'+id+':'+q.key,x:q.x,y:q.y,path:'x',height:q.height,sinArt:true,sinArtZone:id,sinArtKey:q.key,sinArtCell:q.cell||q.key,sinArtFlip:q.flip,sinArtAtlas:q.atlas||t.atlas,sinArtWall:q.wall||null},k=SA.propPlane(p),west=k.ax===k.bx,[X,Y]=[q.x+q.width/2,q.y+q.depth/2];
   for(const u of[.1,.5,.9]){const x=west?Math.max(X,k.ax)+.34:q.x-q.width/2+q.width*u,y=west?q.y-q.depth/2+q.depth*u:Math.max(Y,k.ay)+.34,v=see(p,x,y);if(v.over||v.dim)bad.push([id+':'+q.key,u,v.over?'덮음':'옅음']);}
   const v=see(p,west?q.x-q.width/2-.34:q.x,west?q.y:q.y-q.depth/2-.34);if(v.hit>.35){back++;if(!v.over&&!v.dim)lost.push(id+':'+q.key);}}
 ok('7대죄 방: 가구 '+n+'점을 읽었다',n>30,n);ok('7대죄 방: 가구 앞에 선 영웅을 덮거나 가구를 옅게 하지 않는다',!bad.length,{자리:bad.length,가구:new Set(bad.map(b=>b[0])).size,보기:bad.slice(0,6)});ok('7대죄 방: 가구 바로 뒤에 선 영웅은 그대로 가려진 것으로 다룬다('+back+')',back>15&&!lost.length,lost.slice(0,6));}
// ---- 겹침 모듈 경계값 ----
{const hero={x:5,y:5,visible:true},mk=(o,a=1)=>({kind:'image',key:'p',order:60,spatialRole:'body',owner:{kind:'prop',id:'prop:q',...o},sourcePath:'assets/q.webp',points:box(80,40,180,200),style:{globalAlpha:a}}),h=()=>({kind:'image',key:'hero:1',order:50,owner:{kind:'hero',id:'hero:1',x:5,y:5},sourcePath:'assets/hero.webp',points:box(100,100,140,180),style:{globalAlpha:1}}),run=(o,a)=>{const c=[h(),mk(o,a)];overlap(hero).process(c);return c.length>2;};
 ok('앞 모서리를 적지 않은 물건은 옛 셈 그대로',run({x:5.6,y:5.6})&&!run({x:4.8,y:4.8}));
 ok('앞 모서리가 영웅보다 두 쪽 모두 앞이면 덮는다',run({x:6,y:6,frontR1747:[5.5,5.5]}));
 ok('한쪽이라도 영웅이 모서리를 지나 있으면 앞에 선 것',!run({x:8,y:5,frontR1747:[9,4.7]})&&!run({x:5,y:8,frontR1747:[4.7,9]})&&!run({x:8,y:5,frontR1747:[9,5]}));
 const P=(ax,ay,bx,by)=>({ax,ay,bx,by}),dim=o=>{const c=[h(),mk(o,.36)];overlap(hero).process(c);return[c.length>2,c[1].style.globalAlpha];};
 ok('방 가구의 판: 판 앞이면 덮지 않고 옅어진 것도 되돌린다',JSON.stringify(dim({x:6,y:5,sinArt:true,r83DoorPlane:P(5,4.6,7,4.6)}))==='[false,1]'&&JSON.stringify(dim({x:5,y:6,sinArt:true,r83DoorPlane:P(4.6,5,4.6,7)}))==='[false,1]');
 ok('방 가구의 판: 판 뒤면 옛처럼 덮는다',JSON.stringify(dim({x:6,y:5.6,sinArt:true,r83DoorPlane:P(5,5.6,7,5.6)}))==='[true,1]');
 ok('문 같은 다른 판은 건드리지 않는다',JSON.stringify(dim({x:6,y:5,r83DoorPlane:P(5,4.6,7,4.6)}))==='[true,1]');
 ok('모서리 값이 깨졌으면 옛 셈으로',run({x:5.6,y:5.6,frontR1747:[NaN,1]})&&run({x:5.6,y:5.6,frontR1747:null}));}
for(const f of['depth-overlap-r448.js','story-set-r1740.js','samong-set-r1620.js'])ok('배포 사본이 원본과 같다 '+f,CS(f)===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'));
console.log(`R1747 front cpu: ${pass}/${pass+fail} passed`);process.exit(fail?1:0);

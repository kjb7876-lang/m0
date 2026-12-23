// R1620 브라우저 검사(헤드리스 소프트웨어 렌더 — 그래픽·GPU·실기기 검증 아님).
//  꾸민 구역에 실제로 들어가 ① 오류 없음·모두 놓임 ② 묶음 그림을 다 읽음 ③ 바닥·벽 그림이 입혀짐 ④ 화면 명령에 조형물이 실제로 있음
//  ⑤ 입구에서 출구까지 게임의 길찾기로 이어짐 ⑥ 큰 물건 쪽으로 걸어도 안으로 들어가지 않음 ⑦ 단서·상자·문이 그대로 보임 ⑧ 본편 지역은 그대로 ⑨ 끄면 예전 모습
//  ⑩ 벽가 바닥이 빛이 모인 안쪽보다 어둡다(그려진 화소로 잼) ⑪ 보물상자가 새 그림으로 그려진다 ⑫ 리본·실이 게임 시간에 따라 실제로 떨리고 양 끝은 붙어 있다
//  사용: SW_URL=http://127.0.0.1:4396/ node r96/qa/r1620/r1620-browser.mjs [구역 id…]   (기본 = 꾸민 구역 모두)
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const URL_=process.env.SW_URL||'http://127.0.0.1:4396/',want=process.argv.slice(2);
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errs=[];
async function boot(off=false){const ctx=await b.newContext({viewport:{width:960,height:540}});await ctx.addInitScript(o=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');if(o)localStorage.setItem('storyworld.r1620.set','{"on":false}');},off);
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(URL_);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});await skip();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
 const game=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w=Date.now(),f=()=>time>t0+s||Date.now()-w>15000?r():setTimeout(f,30);f();}),s);
 const go=async id=>{await p.evaluate(id=>window.__STORYWORLD_SAMONG_R103__.goZone(id),id);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await game(.3);await skip();};return{p,ctx,skip,game,go};}
const STORY=()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__;return{id:room.id,layer:room.layer,rows:S.rowsOf(room),lamps:S.lamps(room),hid:room.props.filter(p=>p.r303Hide==='r1620').length};};
let list;const got=new Promise(r=>list=r);   // 끈 상태는 다른 창에서 같이 본다(시간 줄이기)
const side=(async()=>{const g=await boot(true),all=await got;await g.go(all[0]);const s=await g.p.evaluate(()=>({i:window.__STORYWORLD_SAMONG_SET_R1620__.inspect(),look:window.__STORYWORLD_TILES_R118__.inspect().current?.file,hid:room.props.filter(p=>p.r303Hide==='r1620').length}));ok('⑨ 끄면 예전 모습',s.i.placed===0&&s.hid===0&&s.look==='blood-memory',s);await g.ctx.close();})();
let g=await boot();{const s=await g.p.evaluate(STORY);ok('⑧ 본편 지역은 그대로',s.layer==='STORY'&&s.rows===null&&s.lamps===null&&s.hid===0,s);}
const all=await g.p.evaluate(()=>Object.keys(window.__STORYWORLD_SAMONG_SET_R1620__.data.zone)),zones=want.length?want:all;list(zones);
for(const id of zones){await g.go(id);const p=g.p;
 await p.evaluate(()=>{const calm=()=>{for(const e of room.enemies||[]){e.x=-90;e.y=-90;e.speed=0;}player.hp=player.maxHp||player.hp;player.invincible=1e9;};if(!window.__calm){window.__calm=true;const t=tick;tick=function(...a){const r=t.apply(this,a);calm();return r;};}
  const three=window.__STORYWORLD_PHASE1__.controller.state.three;if(!three.__r1620){three.__r1620=true;const R=three.render;three.render=function(f,...a){window.__cmd=(f?.commands||[]).map(c=>c.owner?.id||c.scope?.id||'');const r=R.call(this,f,...a);if(window.__probe){const q=window.__probe;window.__probe=null;q(three,f);}return r;};}});
 const paths=await p.evaluate(()=>[...new Set(window.__STORYWORLD_SAMONG_SET_R1620__.rowsOf(room).rows.map(q=>q.path).filter(Boolean))]);
 let ready=false;for(let i=0;i<40&&!ready;i++){ready=await p.evaluate(l=>l.every(q=>!!readyImage(q)),paths);if(!ready)await p.waitForTimeout(250);}await g.game(.4);
 // 꾸밈이 가장 많이 보이는 자리(조형물 무리의 가운데와 가까운 빈 칸)로 옮긴 뒤 본다
 await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__,z=S.data.zone[S.inspect().zone],P=(z.props||[]).map(q=>[q[1],q[2]]);if(!P.length)return;const near=(x,y)=>P.filter(q=>Math.hypot(q[0]-x,q[1]-y)<9).length;let best=null;for(const [x,y]of P)for(const [dx,dy]of [[0,2.5],[2.5,0],[0,4],[4,0],[2,3]]){const X=x+dx,Y=y+dy;if(blocked(X,Y,.4,room))continue;const n=near(X,Y);if(!best||n>best[2])best=[X,Y,n];}if(best){player.x=best[0];player.y=best[1];}});await g.game(1.2);
 const s=await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__,i=S.inspect(),z=S.data.zone[i.zone],X=room.exploration.samongR103||{},L=room.exploration;
  const see=[];for(const q of S.rowsOf(room).rows){const c=project(q.gx,q.gy);if(c.x>40&&c.x<W-40&&c.y>60&&c.y<H-20)see.push(q.id);}
  return{i,want:(z.props||[]).length+(z.wire||[]).length,look:window.__STORYWORLD_TILES_R118__.inspect().current?.file,file:S.data.look[i.zone]?.file,see,cmd:[...new Set(window.__cmd||[])],way:X.exit?findPath(L.entry,X.exit,room).length:-1,boxes:(z.solid||[]).length,keep:room.props.filter(q=>(q.r115Clue||q.chestR103||q.r74Door||q.cornerChestR1282)&&q.r303Hide==='r1620').length};});
 ok(id+' ① 모두 놓임, 오류 없음',s.i.zone===id&&s.i.placed===s.want&&!s.i.lastError&&!s.i.stats.errors,s.i);ok(id+' ② 묶음 그림을 다 읽음',ready,paths);ok(id+' ③ 바닥·벽 그림',s.look===s.file,[s.look,s.file]);
 const miss=s.see.filter(q=>!s.cmd.includes(q));ok(id+' ④ 화면 안 조형물이 실제로 그려짐 ('+s.see.length+')',s.see.length>=3&&miss.length<=s.see.length*.25,miss.slice(0,8));
 const near=await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__,z=S.data.zone[S.inspect().zone],v=z.vig?.[0],put=(x,y)=>{for(let d=0;d<9;d+=.5)for(let i=0;i<12;i++){const a=i/12*6.283,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;if(!blocked(X,Y,.5)){player.x=X;player.y=Y;return true;}}return false;};if(v)put(v[0]+8.5,v[1]+8.5);return!!v;});await g.game(1.2);
 if(near){const q=await p.evaluate(()=>new Promise(res=>{window.__probe=three=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__,z=S.data.zone[S.inspect().zone],[x0,y0,x1,y1,w]=z.vig[0],c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(three.renderer.domElement,0,0,W,H);
   const at=(x,y)=>{const s=project(x,y);if(s.x<30||s.x>W-30||s.y<70||s.y>H-24)return null;const d=k.getImageData(Math.round(s.x)-3,Math.round(s.y)-2,7,5).data;let v=0;for(let i=0;i<d.length;i+=4)v+=.299*d[i]+.587*d[i+1]+.114*d[i+2];return v/(d.length/4);},med=a=>a.sort((p,q)=>p-q)[a.length>>1],edge=[],mid=[];
   for(let x=x0+1.5;x<x1-1;x++){const v=at(x,y0+1);if(v!==null)edge.push(v);}for(let y=y0+1.5;y<y1-1;y++){const v=at(x0+1,y);if(v!==null)edge.push(v);}for(let x=x0+w;x<=x1-w;x+=1.3)for(let y=y0+w;y<=y1-w;y+=1.3){const v=at(x,y);if(v!==null)mid.push(v);}
   res({n:[edge.length,mid.length],edge:med(edge),mid:med(mid)});};}));
  ok(id+' ⑩ 벽가 바닥이 안쪽보다 어둡다 ('+[q.edge,q.mid].map(v=>v?.toFixed(0)).join(' < ')+')',q.n[0]>=8&&q.n[1]>=8&&q.edge<q.mid*.78,q);}
 const chest=await p.evaluate(()=>{const c=room.props.find(q=>(q.chestR103||q.cornerChestR1282)&&!/^r1620/.test(q.id||''));if(!c)return null;for(let d=1.8;d<4;d+=.4)for(let i=0;i<12;i++){const a=i/12*6.283,X=c.x+Math.cos(a)*d,Y=c.y+Math.sin(a)*d;if(!blocked(X,Y,.4)){player.x=X;player.y=Y;return c.id;}}return c.id;});
 if(chest){await g.game(1);const q=await p.evaluate(id=>new Promise(res=>{window.__probe=(three,f)=>res((f?.commands||[]).filter(c=>c.kind==='image'&&c.owner?.id==='prop:'+id).map(c=>String(c.sourcePath||c.image?.src||'')));}),chest);
  ok(id+' ⑪ 보물상자가 새 그림으로 그려짐',q.some(v=>/r1620\/prop\/chest-(closed|open)/.test(v))&&!q.some(v=>/r712\/chest/.test(v)),q);}
 {const grab=()=>p.evaluate(()=>new Promise(res=>{window.__probe=three=>{const o=[];three.scene.traverse(m=>{if(m.name==='r1620-ribbon')o.push(Array.from(m.geometry.attributes.position.array));});res({t:time,ribbon:o[0]||null});};})),has=await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__;return(S.data.zone[S.inspect().zone].ribbon||[]).length;});
  if(has){const a=await grab();await g.game(.5);const c=await grab(),d=a.ribbon.map((v,i)=>Math.abs(v-c.ribbon[i])),row=a.ribbon.length/has,end=Math.max(...d.filter((_,i)=>i%row<9||i%row>=row-9));ok(id+' ⑫ 리본이 떨리고('+Math.max(...d).toFixed(3)+'칸) 양 끝은 붙어 있음',Math.max(...d)>.003&&Math.max(...d)<.16&&end<1e-6,{max:Math.max(...d),end,t:[a.t,c.t]});}}
 if(s.way>=0)ok(id+' ⑤ 입구 → 출구 길찾기',s.way>0,s.way);ok(id+' ⑦ 단서·상자·문은 숨기지 않음',s.keep===0,s.keep);
 if(s.boxes){const at=await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_SET_R1620__,z=S.data.zone[S.inspect().zone];for(const b of z.solid.slice().sort((p,q)=>(q[2]-q[0])*(q[3]-q[1])-(p[2]-p[0])*(p[3]-p[1]))){const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,f=[[cx,b[3]+1.4],[b[2]+1.4,cy],[b[0]-1.4,cy],[cx,b[1]-1.4]].find(([x,y])=>!blocked(x,y,.4,room));if(f){player.x=f[0];player.y=f[1];return{b,cx,cy,f};}}return null;});
  if(at){await g.game(1);const c=await p.evaluate(a=>{const q=project(a.cx,a.cy),r=document.querySelector('#stage canvas').getBoundingClientRect();return{x:r.left+q.x*r.width/W,y:r.top+q.y*r.height/H};},at);await p.mouse.click(c.x,c.y);await g.game(1.6);await p.keyboard.down('ArrowUp');await g.game(.8);await p.keyboard.up('ArrowUp');
   const h=await p.evaluate(()=>[player.x,player.y]);ok(id+' ⑥ 큰 물건을 눌러 걸어가도 안으로 들어가지 않음',!(h[0]>at.b[0]&&h[0]<at.b[2]&&h[1]>at.b[1]&&h[1]<at.b[3]),{h,box:at.b});}}}
await g.ctx.close();await side;
ok('페이지 오류 0',!errs.length,errs.slice(0,4));console.log('R1620 브라우저 '+(n-bad)+'/'+n+' 통과');await b.close();process.exit(bad?1:0);

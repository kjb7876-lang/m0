// R1583 환도 새 몸·조선 환도 — 빌드된 게임을 진짜로 띄워 본다(헤드리스 소프트웨어 그리기, 실제 GPU·휴대폰 아님). CI 밖, 약 3분.
//  SW_URL=http://127.0.0.1:4410/m0/ node r1583-browser.mjs [그림을 남길 폴더]
//  ① 새 몸·두건·칼을 받음  ② 겉칠·먹선이 한 벌  ③ EGO 를 거쳐 와도 칼 크기가 그대로(R1320c 가 두 번 키우지 않음)  ④ 흰옷이 하얗게 날아가지 않음(예전 몸과 견줌)
//  ⑤ 이어 베는 내내 칼날이 보임(칼날 지키기를 끈 같은 장면과 견줌)  ⑥ 칼의 흐림은 벨 때만  ⑦ 오류 0  ⑧ 끄면 R1580 몸
//  ⑨ 먹선이 몸 옆과 위 둘레를 두름(앞·오른쪽·뒤).  SW_ONLY=ink 면 ②·⑨ 만
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.argv[2]||'';let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,500));if(!c)fail++;};
async function open(q,viaEgo){const b=await chromium.launch({args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:960,height:600}})).newPage(),errs=[],got=[],bad=[];
 await p.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));localStorage.setItem('storyworld.r1210.dys','{"on":false}');});
 p.on('pageerror',e=>errs.push(String(e).slice(0,300)));p.on('response',r=>{const u=r.url().replace(/^.*\/m0\//,'');if(/hwando[\w-]*\.(?:glb|bin)/.test(u)){got.push(u);if(r.status()>=400)bad.push(u);}});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 await p.goto(URL0+q);await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{if(room?.id!=='last302')enterRegion('last302',null,{layer:'STORY',restore:true});});await p.waitForFunction(()=>!loading&&room?.id==='last302',null,{timeout:150000});await skip();
 const be=async id=>{await p.evaluate(h=>{player.hero='hwando';player.egoSovereignR1046=h==='ego';player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);},id);
  await p.waitForFunction(h=>{if(modal)closePanel(true);const g=window.__STORYWORLD_PHASE1__.controller.state.three.scene.children.find(o=>o.visible&&/^r1305-\w+-3d-shared$/.test(o.name||''));return g&&g.name==='r1305-'+h+'-3d-shared'&&!!g.getObjectByName('r1313-'+h+'-weapon');},id,{timeout:120000,polling:200});await p.waitForTimeout(1500);};
 await be('hwando');if(viaEgo){await be('ego');await be('hwando');}
 // 가상 시계. 같은 순간을 영웅(또는 칼)만 뺀 채 한 번 더 그려, 달라진 화소만 그 물건으로 본다
 await p.evaluate(()=>{const Q=window.__queue=[],V={ms:performance.now()};performance.now=()=>V.ms;window.requestAnimationFrame=cb=>{Q.push(cb);return Q.length;};
  window.__step=(ms=1000/60)=>{V.ms+=ms;if(modal)closePanel(true);auto=false;player.hp=player.maxHp=99999;player.x=14.5;player.y=14.5;player.direction=window.__dir||'right';const q=Q.splice(0);for(const cb of q)cb(V.ms);};
  Math.random=()=>.9973;const foe=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss);room.enemies.length=0;route.length=0;
  window.__foe=()=>{if(!room.enemies.includes(foe))room.enemies.push(foe);Object.assign(foe,{hp:1e7,maxHp:1e7,damage:0,speed:0,attack:null,x:player.x+1.45,y:player.y-1.45});target=foe.id;};
  const th=window.__STORYWORLD_PHASE1__.controller.state.three,cv=th.renderer.domElement,pad=document.createElement('canvas'),x=pad.getContext('2d',{willReadFrequently:true}),v=new th.T.Vector3();
  window.__hero=()=>th.scene.children.find(o=>o.visible&&/^r1305-\w+-3d-shared$/.test(o.name||''));window.__sword=o=>{for(let q=o;q;q=q.parent)if(/-weapon$/.test(q.name||''))return true;return false;};
  const lum=(d,i)=>.2126*d[i]+.7152*d[i+1]+.0722*d[i+2],grab=(box=[])=>{const g=__hero();v.set(player.x,g.scale.y*.8,player.y).project(th.camera);const w=Math.round(cv.width*.3),h=Math.round(cv.height*.46);box[0]=Math.round((v.x+1)/2*cv.width-w/2);box[1]=Math.round((1-v.y)/2*cv.height-h/2);pad.width=w;pad.height=h;x.drawImage(cv,box[0],box[1],w,h,0,0,w,h);return x.getImageData(0,0,w,h).data;};
  window.__mask=pick=>{__step(0);const a=grab(),was=[];__hero().traverse(o=>{if(o.isMesh&&o.visible&&pick(o))for(const m of [].concat(o.material))if(m.colorWrite&&!was.includes(m))was.push(m);});for(const m of was)m.colorWrite=false;/* 겹 번호와 visible 은 본체가 장면마다 다시 넣는다 */__step(0);const b=grab();for(const m of was)m.colorWrite=true;let n=0,hot=0,sum=0;for(let i=0;i<a.length;i+=4){if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])<48)continue;const L=lum(a,i);n++;sum+=L;if(L>215)hot++;}return {n,hot:n?+(hot/n).toFixed(4):0,mean:n?Math.round(sum/n):0};};
  // 먹선 자리: 먹선을 뺀 장면, 거기서 칼을 뺀 장면, 몸까지 뺀 장면을 견줘 몸과 칼의 자리를 알아낸다(칼 둘레 선은 본편 크기에서 일부러 옅게 하므로 칼에 닿은 화소는 세지 않고 ⑤ 가 본다). ring = 몸 바로 바깥 화소 가운데 옆이나 아래에 몸이 있는 자리(옆·위 둘레)에 먹이 놓인 비율,
  //  foot = 위에만 몸이 있는 자리(발바닥과 옷 밑단: 바닥에 가리거나 천이 한 겹으로 끝나 선이 없는 곳이 많음), over·blade = 둘레에서 2화소 넘게 안쪽인 화소 가운데 몸·칼의 먹선이 덮은 비율. foot·over·blade 는 재기만 한다
  window.__ink=()=>{const isInk=o=>[].concat(o.material).some(m=>m.userData?.r1305Ink),of=pick=>{const L=[];__hero().traverse(o=>{if(o.isMesh&&o.visible&&pick(o))for(const m of [].concat(o.material))if(m.colorWrite&&!L.includes(m))L.push(m);});return L;};
   const ink=of(isInk),steel=of(o=>!isInk(o)&&__sword(o)),flesh=of(o=>!isInk(o)&&(/^Hwando_Body/.test(o.name||'')||__sword(o))),without=off=>{for(const m of off)m.colorWrite=false;__step(0);const d=grab();for(const m of off)m.colorWrite=true;return d;};
   // 먹은 바닥 그림자와 밝기가 비슷해 색으로 가릴 수 없으니, 잴 때만 몸은 초록, 칼은 파랑으로 칠한다
   const own=of(o=>isInk(o)&&!__sword(o)),tint=ink.map(m=>m.uniforms.uC.value),was=tint.map(c=>c.clone());ink.forEach((m,i)=>own.includes(m)?tint[i].set(0,1,0):tint[i].set(0,0,1));__step(0);const a=grab();tint.forEach((c,i)=>c.copy(was[i]));const b=without(ink),s=without([...ink,...steel]),c=without([...ink,...flesh]),W=pad.width,H=pad.height,far=(p,q,i)=>Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]));
   const M=new Uint8Array(W*H),B=new Uint8Array(W*H),K=new Uint8Array(W*H);for(let i=0;i<M.length;i++){M[i]=far(b,c,i*4)>12?1:0;B[i]=far(s,c,i*4)>12?1:0;K[i]=far(b,s,i*4)>12?1:0;}const by=i=>{for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(K[i+v*W+u])return true;return false;};
   // 바깥 = 그림 가장자리에서 몸을 밟지 않고 닿는 자리(몸 안의 어두운 구멍은 바깥이 아니다)
   const out=new Uint8Array(W*H),q=[];for(let x=0;x<W;x++)q.push(x,(H-1)*W+x);for(let y=0;y<H;y++)q.push(y*W,y*W+W-1);while(q.length){const i=q.pop();if(out[i]||M[i])continue;out[i]=1;const x=i%W;if(x>0)q.push(i-1);if(x<W-1)q.push(i+1);if(i>=W)q.push(i-W);if(i<W*(H-1))q.push(i+W);}
   let ring=0,inked=0,foot=0,footed=0,deep=0,over=0,blade=0;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,on=far(a,b,i*4)>20;if(out[i]){if(by(i))continue;if(B[i-1]||B[i+1]||B[i+W]){ring++;if(on)inked++;}else if(B[i-W]){foot++;if(on)footed++;}}else{let near=0;for(let v=-2;v<=2&&!near;v++)for(let u=-2;u<=2;u++)if(out[i+v*W+u]){near=1;break;}if(!near){deep++;if(on){if(a[i*4+1]>=a[i*4+2])over++;else blade++;}}}}
   return {ring:+(inked/Math.max(1,ring)).toFixed(3),foot:+(footed/Math.max(1,foot)).toFixed(3),over:+(over/Math.max(1,deep)).toFixed(3),blade:+(blade/Math.max(1,deep)).toFixed(3),n:[ring,foot,deep]};};
  // 칼날의 이어짐: 날 뿌리에서 칼끝까지 한 화소씩 가며, 줄에 직각으로만 ±2.5px 를 살펴 칼을 뺀 화면보다 25 넘게 밝은 화소가 있는 걸음의 비율(1 = 끊긴 데 없는 밝은 한 줄).
  //  칼을 빼도 화면이 그대로인 걸음(밝기 차 4 아래)은 몸이나 이펙트에 가린 자리라 세지 않는다. 보이는 걸음이 5 아래면 재지 않는다
  //  칼 자리는 칼을 그리는 바로 그때 읽는다(그린 뒤에는 내딛은 만큼이 되돌려져 있다)
  const w=__hero().getObjectByName('r1313-hwando-weapon'),tip=w.getObjectByName('BladeTip');let main=null,ends=null;w.traverse(o=>{if(o.isMesh&&!o.material.userData?.r1305Ink&&o.geometry.attributes.position.count>(main?main.geometry.attributes.position.count:0))main=o;});
  {const was=main.onBeforeRender;main.onBeforeRender=function(r,s,c,...z){was?.call(this,r,s,c,...z);tip.updateWorldMatrix(true,false);ends=[.2,.96].map(y=>{tip.parent.localToWorld(v.set(tip.position.x*y*y,tip.position.y*y,0)).project(c);return [(v.x+1)/2*cv.width,(1-v.y)/2*cv.height];});};}
  window.__solid=()=>{const g=__hero(),box=[];
   const on=grab(box),was=[];g.traverse(o=>{if(o.isMesh&&o.visible&&__sword(o))for(const m of [].concat(o.material))if(m.colorWrite&&!was.includes(m))was.push(m);});for(const m of was)m.colorWrite=false;__step(0);const off=grab(box);for(const m of was)m.colorWrite=true;
   const [a,b]=ends.map(e=>[e[0]-box[0],e[1]-box[1]]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<14)return null;const n=Math.ceil(len),nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;let good=0,seen=0;
   for(let i=0;i<=n;i++){let best=-999,any=0;for(let s=-2.5;s<=2.5;s+=.5){const px=Math.round(a[0]+(b[0]-a[0])*i/n+nx*s),py=Math.round(a[1]+(b[1]-a[1])*i/n+ny*s),k=(py*pad.width+px)*4;if(px<0||py<0||px>=pad.width||py>=pad.height)continue;const d=lum(on,k)-lum(off,k);best=Math.max(best,d);any=Math.max(any,Math.abs(d));}if(any<4)continue;seen++;if(best>=25)good++;}
   return seen<5?null:+(good/seen).toFixed(2);};
  });
 // 시계를 바꾸기 전에 걸린 진짜 장면이 한 번 지나가야 그다음부터 손으로 넘길 수 있다(안 기다리면 아무것도 안 그린 채 재게 된다)
 await p.waitForFunction(()=>window.__queue.length>0,null,{timeout:60000,polling:50});await p.evaluate(()=>{for(let i=0;i<120;i++){player.attackCD=9;__step();}});
 return {b,p,errs,got,bad};}
const shot=async(p,n)=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from((await p.evaluate(()=>{__step(0);return window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/png');})).split(',')[1],'base64'));}};
const body=p=>p.evaluate(()=>__mask(o=>!__sword(o)));
const line=p=>p.evaluate(()=>{const o={};for(const d of ['front','right','back']){window.__dir=d;for(let i=0;i<50;i++){player.attackCD=9;__step();}o[d]=__ink();}window.__dir='right';for(let i=0;i<50;i++){player.attackCD=9;__step();}return o;});
// 이어 베기 한 바퀴를 여섯 장면마다. 칼날이 카메라 쪽을 봐 14화소보다 짧게 비치는 장면은 뺀다
const cuts=p=>p.evaluate(()=>{const A=window.__STORYWORLD_HWANDO_BODY_R1583__,S=[];let m=A.inspect().smears;for(let i=0;i<40;i++){player.attackCD=9;__step();}const idle=A.inspect().smears-m;m=A.inspect().smears;player.attackCD=0;
 for(let i=0;i<232;i++){__foe();if(!(player.attackCD>0))basicAttack(true);__step();if(i%6===3){const s=__solid();if(s!==null)S.push([s,i]);}}
 S.sort((a,b)=>a[0]-b[0]);return {idle,sm:A.inspect().smears-m,n:S.length,low:S.slice(0,8).map(q=>q.join('@')),broken:S.filter(q=>q[0]<.85).length,mean:+(S.reduce((a,q)=>a+q[0],0)/S.length).toFixed(3)};});
{const {b,p,errs,got,bad}=await open('',true);
 ok('① 새 몸·두건·칼을 받고 예전 몸과 두건은 안 받음',['r1583/hwando-3d.glb','r1583/hwando-hood.bin','r1313/hwando-r1583.glb'].every(f=>got.some(u=>u.startsWith('assets/'+f)))&&!got.some(u=>/r1302\/hwando-3d|r1580\/hwando|r1550\/hwando/.test(u))&&!bad.length,got);
 const i=await p.evaluate(()=>window.__STORYWORLD_HWANDO_BODY_R1583__.inspect());ok('② 겉칠을 입고 칼도 새 칼, 물러난 적 없음',i.on&&i.dressed>=1&&i.armed===i.dressed&&i.outlines===3*i.dressed&&i.where==='host'&&i.sword===true&&i.fellBack===0&&i.swordFellBack===0,i);
 {const l=await line(p),v=Object.values(l);ok('⑨ 먹선이 몸 옆과 위 둘레의 8할 위를 두름(앞·오른쪽·뒤, 안쪽으로 밀리던 때는 5할 안팎)',v.length===3&&v.every(q=>q.n[0]>60&&q.n[2]>300&&q.ring>=.8),l);}
 if(process.env.SW_ONLY==='ink'){await b.close();console.log(fail?'R1583 BROWSER FAIL '+fail:'R1583 BROWSER PASS','(⑨ 만)');process.exit(fail?1:0);}
 const s=await p.evaluate(()=>{const g=__hero(),e=g.getObjectByName('BladeTip').parent.matrixWorld.elements;return Math.hypot(e[0],e[1],e[2])/g.scale.x;});ok('③ EGO 를 거쳐 와도 칼 크기는 한 번만 1.1배(.8755×1.1)',Math.abs(s-.8755*1.1)<.004,+s.toFixed(4));
 const a=await body(p);await shot(p,'new');
 const c=await cuts(p);ok('⑥ 칼의 흐림은 서 있을 때 0, 벨 때 나옴',c.idle===0&&c.sm>=12,[c.idle,c.sm]);
 const mo=await p.evaluate(()=>[window.__STORYWORLD_HWANDO_MOTION_R1581__,window.__STORYWORLD_HWANDO_BODY_R1583__,window.__STORYWORLD_HERO_FEET_R1582__].map(x=>x.inspect()).map(i=>[i.errors,i.lastError]));ok('⑦ 오류 0',!errs.length&&mo.every(e=>!e[0]),[errs,mo]);await b.close();
 const O=await open('?body83=0'),o=await body(O.p);await shot(O.p,'old');const d=await cuts(O.p);
 ok('⑤ 이어 베는 동안 칼날이 끊기지 않는 밝은 한 줄(8할 5푼 아래인 장면이 1할 5푼 이하, 평균 .92 위), 끊긴 장면이 예전 칼의 절반 아래',c.n>=30&&c.broken<=c.n*.15&&c.mean>=.92&&c.broken/c.n<.5*d.broken/d.n,{새:c,예전:d});
 ok('④ 하얗게 날아간 화소(밝기 215 위) 1% 아래, 예전 몸은 2% 위',a.n>400&&a.hot<=.01&&o.hot>.02&&a.mean>70&&a.mean<190,{새:a,예전:o});
 ok('⑧ 끄면 R1580 몸, 새 겉칠 없음, 오류 0',O.got.some(u=>u.startsWith('assets/r1580/hwando-3d.glb'))&&!O.got.some(u=>/r1583/.test(u))&&await O.p.evaluate(()=>window.__STORYWORLD_HWANDO_BODY_R1583__.look()===null)&&!O.errs.length,[O.got,O.errs]);await O.b.close();}
console.log(fail?'R1583 BROWSER FAIL '+fail:'R1583 BROWSER PASS');process.exit(fail?1:0);

// R1583 환도 새 몸·조선 환도 — 빌드된 게임을 진짜로 띄워 본다(헤드리스 소프트웨어 그리기, 실제 GPU·휴대폰 아님). CI 밖, 약 3분.
//  SW_URL=http://127.0.0.1:4410/m0/ node r1583-browser.mjs [그림을 남길 폴더]
//  ① 새 몸·두건·칼을 받음  ② 겉칠·먹선이 한 벌  ③ EGO 를 거쳐 와도 칼 크기가 그대로(R1320c 가 두 번 키우지 않음)  ④ 흰옷이 하얗게 날아가지 않음(예전 몸과 견줌)
//  ⑤ 이어 베는 내내 칼날이 보임(칼날 지키기를 끈 같은 장면과 견줌)  ⑥ 칼의 흐림은 벨 때만  ⑦ 오류 0  ⑧ 끄면 R1580 몸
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
 await p.evaluate(()=>{const Q=[],V={ms:performance.now()};performance.now=()=>V.ms;window.requestAnimationFrame=cb=>{Q.push(cb);return Q.length;};
  window.__step=(ms=1000/60)=>{V.ms+=ms;if(modal)closePanel(true);auto=false;player.hp=player.maxHp=99999;player.x=14.5;player.y=14.5;player.direction='right';const q=Q.splice(0);for(const cb of q)cb(V.ms);};
  Math.random=()=>.9973;const foe=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss);room.enemies.length=0;route.length=0;
  window.__foe=()=>{if(!room.enemies.includes(foe))room.enemies.push(foe);Object.assign(foe,{hp:1e7,maxHp:1e7,damage:0,speed:0,attack:null,x:player.x+1.45,y:player.y-1.45});target=foe.id;};
  const th=window.__STORYWORLD_PHASE1__.controller.state.three,cv=th.renderer.domElement,pad=document.createElement('canvas'),x=pad.getContext('2d',{willReadFrequently:true}),v=new th.T.Vector3();
  window.__hero=()=>th.scene.children.find(o=>o.visible&&/^r1305-\w+-3d-shared$/.test(o.name||''));window.__sword=o=>{for(let q=o;q;q=q.parent)if(/-weapon$/.test(q.name||''))return true;return false;};
  const grab=()=>{const g=__hero();v.set(player.x,g.scale.y*.8,player.y).project(th.camera);const w=Math.round(cv.width*.3),h=Math.round(cv.height*.46);pad.width=w;pad.height=h;x.drawImage(cv,Math.round((v.x+1)/2*cv.width-w/2),Math.round((1-v.y)/2*cv.height-h/2),w,h,0,0,w,h);return x.getImageData(0,0,w,h).data;};
  window.__mask=pick=>{__step(0);const a=grab(),was=[];__hero().traverse(o=>{if(o.isMesh&&o.visible&&pick(o))for(const m of [].concat(o.material))if(m.colorWrite&&!was.includes(m))was.push(m);});for(const m of was)m.colorWrite=false;/* 겹 번호와 visible 은 본체가 장면마다 다시 넣는다 */__step(0);const b=grab();for(const m of was)m.colorWrite=true;let n=0,hot=0,sum=0;for(let i=0;i<a.length;i+=4){if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])<48)continue;const L=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];n++;sum+=L;if(L>238)hot++;}return {n,hot:n?+(hot/n).toFixed(4):0,mean:n?Math.round(sum/n):0};};
  for(let i=0;i<120;i++){player.attackCD=9;__step();}});
 return {b,p,errs,got,bad};}
const shot=async(p,n)=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from((await p.evaluate(()=>{__step(0);return window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/png');})).split(',')[1],'base64'));}};
const body=p=>p.evaluate(()=>__mask(o=>!__sword(o)));
{const {b,p,errs,got,bad}=await open('',true);
 ok('① 새 몸·두건·칼을 받고 예전 몸과 두건은 안 받음',['r1583/hwando-3d.glb','r1583/hwando-hood.bin','r1313/hwando-r1583.glb'].every(f=>got.some(u=>u.startsWith('assets/'+f)))&&!got.some(u=>/r1302\/hwando-3d|r1580\/hwando|r1550\/hwando/.test(u))&&!bad.length,got);
 const i=await p.evaluate(()=>window.__STORYWORLD_HWANDO_BODY_R1583__.inspect());ok('② 겉칠을 입고 칼도 새 칼, 물러난 적 없음',i.on&&i.dressed>=1&&i.armed===i.dressed&&i.outlines===3*i.dressed&&i.where==='host'&&i.sword===true&&i.fellBack===0&&i.swordFellBack===0,i);
 const s=await p.evaluate(()=>{const g=__hero(),e=g.getObjectByName('BladeTip').parent.matrixWorld.elements;return Math.hypot(e[0],e[1],e[2])/g.scale.x;});ok('③ EGO 를 거쳐 와도 칼 크기는 한 번만 1.1배(.8755×1.1)',Math.abs(s-.8755*1.1)<.004,+s.toFixed(4));
 const a=await body(p);await shot(p,'new');
 const c=await p.evaluate(()=>{const A=window.__STORYWORLD_HWANDO_BODY_R1583__,k=A.look(),px=[],bare=[],edge=o=>__sword(o)&&o.name!=='r1583-sword-smear';let m=A.inspect().smears;for(let i=0;i<40;i++){player.attackCD=9;__step();}const idle=A.inspect().smears-m;m=A.inspect().smears;player.attackCD=0;
  for(let i=0;i<232;i++){__foe();if(!(player.attackCD>0))basicAttack(true);__step();if(i%6===3){px.push(__mask(edge).n);const f=k.U.uThin.value;k.thin=false;f.w=0;bare.push(__mask(edge).n);k.thin=true;}}
  const q=v=>[...v].sort((a,b)=>a-b);return {idle,sm:A.inspect().smears-m,keep:q(px).slice(0,5),bare:q(bare).slice(0,5),n:px.length};});
 ok('⑤ 이어 베는 내내 칼날이 보임(칼이 차지한 화소, 적은 순서 다섯: 지킴 / 안 지킴)',c.keep[0]>=20&&c.keep[0]>c.bare[0],c);ok('⑥ 칼의 흐림은 서 있을 때 0, 벨 때 나옴',c.idle===0&&c.sm>=12,[c.idle,c.sm]);
 const mo=await p.evaluate(()=>[window.__STORYWORLD_HWANDO_MOTION_R1581__,window.__STORYWORLD_HWANDO_BODY_R1583__,window.__STORYWORLD_HERO_FEET_R1582__].map(x=>x.inspect()).map(i=>[i.errors,i.lastError]));ok('⑦ 오류 0',!errs.length&&mo.every(e=>!e[0]),[errs,mo]);await b.close();
 const O=await open('?body83=0'),o=await body(O.p);await shot(O.p,'old');
 ok('④ 하얗게 날아간 화소 2% 아래이고 예전 몸의 절반 아래',a.n>400&&a.hot<=.02&&a.hot<=o.hot*.5&&a.mean>70&&a.mean<190,{새:a,예전:o});
 ok('⑧ 끄면 R1580 몸, 새 겉칠 없음, 오류 0',O.got.some(u=>u.startsWith('assets/r1580/hwando-3d.glb'))&&!O.got.some(u=>/r1583/.test(u))&&await O.p.evaluate(()=>window.__STORYWORLD_HWANDO_BODY_R1583__.look()===null)&&!O.errs.length,[O.got,O.errs]);await O.b.close();}
console.log(fail?'R1583 BROWSER FAIL '+fail:'R1583 BROWSER PASS');process.exit(fail?1:0);

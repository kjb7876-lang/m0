// node hero.mjs <outdir> <hero,hero> : 전투 시야에서 평타 세 번과 QWER 를 네 방향으로 찍는다
import {chromium,boot,skip,go} from '../../qa/r444/lib.mjs';import fs from 'node:fs';
const [,,OUT,HS]=process.argv;fs.mkdirSync(OUT,{recursive:true});const DIRS=(process.env.DIRS||'R,L,F,B').split(','),SD=(process.env.SDIRS||'R,B').split(',');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const T0=Date.now(),lap=(...m)=>console.log(((Date.now()-T0)/1000).toFixed(0),...m);
const {p}=await boot(b,{init:{'storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r953.gunnerVeil':'{"on":false}','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':'{"on":false,"seen":true}'}});await go(p,'dist00');lap('boot');
const D={R:[.9,-.9],L:[-.9,.9],F:[.9,.9],B:[-.9,-.9]};let first=true;
for(const h of HS.split(',')){try{const t=Date.now();
 if(!first)await p.evaluate(()=>{window.requestAnimationFrame=__raf;performance.now=__pn;Date.now=__dn;__F.gl(false);});
 await p.evaluate(async h=>{window.__raf??=requestAnimationFrame;window.__pn??=performance.now;window.__dn??=Date.now;player.hp=player.maxHp=99999;player.mp=player.maxMp=9999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);const base=h==='persona'?'lauren':h==='ego'?'hwando':h;try{await ensureImages(heroPaths(base));}catch(_){}player.hero=base;player.personaHeroR1113=h==='persona';player.egoSovereignR1046=h==='ego';player.combo=0;player.r75Falling=null;player.direction='right';},h);
 await p.waitForFunction(h=>{if(modal)closePanel(true);if(window.__F){time+=.03;tick(.03);draw();}const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown;},h,{timeout:90000,polling:250});await p.waitForTimeout(1500);first=false;
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const pn=__pn.call(performance);let clk=pn;const d0=__dn.call(Date);performance.now=()=>clk;Date.now=()=>d0+clk-pn;
  const e=window.__e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss)||window.__e,g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;
  const F=window.__F={r:window.__F?.r||g.render,gl(on){g.render=on?F.r:()=>{};},home:window.__F?.home||[player.x,player.y],k:[1,-1],z:window.__F?.z||zoom*1.7,
   step(n,atk){for(let i=0;i<n;i++){clk+=1000/60;if(modal)closePanel(true);room.enemies=[e];e.x=player.x+F.k[0];e.y=player.y+F.k[1];e.hp=e.maxHp=1e8;e.speed=0;e.damage=0;e.attack=null;e.visible=true;e.spawnState='active';target=e.id;player.mp=player.maxMp;player.hp=player.maxHp;auto=false;guide=false;route=[];if(atk&&player.attackCD<=0)basicAttack(true);tick(1/60);zoom=F.z;cam.x=player.x+F.k[0]*.4;cam.y=player.y+F.k[1]*.4;draw();}},
   shot(w,h){F.gl(true);const q=project(player.x,player.y);g.setScissorTest(true);g.setScissor(q.x-w/2,g.domElement.height-q.y-h*.28,w,h);draw();g.setScissorTest(false);const c=F.c||(F.c=document.createElement('canvas'));c.width=w;c.height=h;c.getContext('2d').drawImage(g.domElement,q.x-w/2,q.y-h*.72,w,h,0,0,w,h);F.gl(false);const a=window.__STORYWORLD_HERO_R1600__?.inspect?.().actor;return [c.toDataURL('image/jpeg',.9),a?String(a.clip||'').slice(0,9):''];}};F.gl(false);});
 const rows=[];
 const run=(k,act,n,dt)=>p.evaluate(([k,act,n,dt])=>{const F=__F,out=[];F.k=k;player.x=F.home[0];player.y=F.home[1];F.step(70);player.attackCD=0;player.combo=0;const snap=t=>{const [u,c]=F.shot(230,220);out.push([u,t+' '+c]);};snap('선');
   if(act!=='A'){if(act==='q'){player.specialCD=0;special();}else{(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':'+act]=0;window.__STORYWORLD_WER__.cast(act,true)||window.__STORYWORLD_WER__.cast(act,false);}}
   for(let i=1;i<=n;i++){F.step(dt,act==='A');snap((i*dt/60).toFixed(2));}return out;},[k,act,n,dt]);
 for(const d of DIRS)rows.push([d,'A',await run(D[d],'A',13,4)]);
 for(const s of ['q','w','e','r'])for(const d of SD)rows.push([d,s.toUpperCase(),await run(D[d],s,13,5)]);
 fs.writeFileSync(`${OUT}/${h}.json`,JSON.stringify({z:'dist00',name:h,kid:h,rows}));lap(h,((Date.now()-t)/1000).toFixed(0)+'s');
}catch(err){lap('ERR',h,String(err).slice(0,400));}}
await b.close();

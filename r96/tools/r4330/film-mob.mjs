import {chromium,boot,skip,go} from '../../qa/r444/lib.mjs';import fs from 'node:fs';
const [,,OUT,ZONES]=process.argv;fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const T0=Date.now(),lap=(...m)=>console.log(((Date.now()-T0)/1000).toFixed(0),...m);
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':'on','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':'{"on":false,"seen":true}','storyworld.r3770.boss':'off'}});lap('boot');
await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;const seen=window.__seen={};
 const F=window.FL={
  gl(on){const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;if(!F.R)F.R=g.render;g.render=on?F.R:()=>{};},
  list(){window.requestAnimationFrame=()=>0;room.all9=[...room.enemies];F.home=[player.x,player.y];const L=[],N={};for(const e of room.enemies){if(!(e.hp>0)||e.boss||e.midboss||/^중간보스/.test(e.name))continue;const n=String(e.name).replace(/\s+우두머리$/,'').replace(/\s*\d+$/,'').replace(/( 추격대| 후속 증원| 증원)+$/,'');if(N[n]||seen[n])continue;N[n]=1;L.push([n,e.ai||'',e.id]);}return L;},
  async load(id){const e=room.all9.find(q=>q.id===id);F.e=e;seen[String(e.name).replace(/\s+우두머리$/,'').replace(/\s*\d+$/,'').replace(/( 추격대| 후속 증원| 증원)+$/,'')]=1;room.enemies=[e];room.engaged=true;Object.assign(e,{spawnState:'active',visible:true,attack:null,state:'idle',flash:0,rangedWindup:0,moving:false,moveDX:0,moveDY:0});e.r61Action=null;if(e.r1210)e.r1210.mode=null;F.at=F.home;F.k=[1,-1];F.gl(false);
   for(let i=0;i<60;i++){F.step(2,2);if(i>25&&F.kind()[1])break;await new Promise(r=>setTimeout(r,35));}F.step(20,2);return F.kind();},
  kind(){const id=String(F.e.id);for(const k of Object.keys(window))if(/^__STORYWORLD_MOB3D_R\d+C?__$/.test(k)){try{const i=(window[k].inspect?.().instances||[]).find(i=>String(i.id)===id&&i.visible);if(i)return [k.replace(/\D/g,'').slice(1),i.kind,i.pose];}catch(_){}}return ['',''];},
  step(n,o){const e=F.e;for(let i=0;i<n;i++){time+=(o||1)/60;e.x=F.at[0];e.y=F.at[1];e.hp=e.maxHp;e.visible=true;e.moving=false;e.moveDX=e.moveDY=0;player.hp=player.maxHp;player.x=e.x+F.k[0];player.y=e.y+F.k[1];player.angle=Math.atan2(-F.k[1],-F.k[0]);if(e.flash>0)e.flash=Math.max(0,e.flash-1/60);
    if(e.attack){e.attack.elapsed+=1/60;if(e.attack.elapsed>e.attack.duration){e.attack=null;e.state='idle';}}cam.x=player.x*.5+e.x*.5;cam.y=player.y*.5+e.y*.5;draw();}},
  shot(w,h){F.gl(true);{const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,q=project(F.e.x,F.e.y);g.setScissorTest(true);g.setScissor(q.x-w/2,g.domElement.height-q.y-h*.28,w,h);draw();g.setScissorTest(false);}F.gl(false);const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement,q=project(F.e.x,F.e.y),k=g.width/innerWidth,c=F.c||(F.c=document.createElement('canvas'));c.width=w;c.height=h;c.getContext('2d').drawImage(g,(q.x-w/2)*k,(q.y-h*.72)*k,w*k,h*k,0,0,w,h);return c.toDataURL('image/jpeg',.9);}
 };});
const K=new Set((process.env.SKIP||'').split(','));
const D={R:[.9,-.9],L:[-.9,.9],F:[.9,.9],B:[-.9,-.9]};
for(const z of ZONES.split(',')){try{await p.evaluate(()=>{window.requestAnimationFrame=__raf;FL.R&&FL.gl(true);});await go(p,z);await p.waitForTimeout(600);await skip(p);
 const L=await p.evaluate(()=>FL.list());lap(z,L.length);
 for(const [n,ai,id] of L){const t=Date.now(),k=await p.evaluate(i=>FL.load(i),id);const kk=k[1]||n;if(K.has(kk)){continue;}K.add(kk);const rows=[];
  for(const d of ['R','L','F','B']){const cells=await p.evaluate(([k,hit])=>{const F=FL,e=F.e,W=.6,out=[];F.k=k;e.attack=null;e.state='idle';F.step(26,2);const snap=x=>out.push([F.shot(170,170),x+' '+F.kind()[2]]);snap('선');
    e.state='attack';e.attack={angle:Math.atan2(k[1],k[0]),elapsed:0,windup:W,castWindup150:W,duration:W+.5};let s=0;for(const t of [W*.5,W-.1,W+.02,W+.12,W+.35]){const m=Math.round((t-s)*60);F.step(m);s+=m/60;snap(t.toFixed(2));}
    if(hit){e.attack=null;e.state='idle';F.step(30,2);e.flash=.18;F.step(6);snap('맞음.1');}return out;},[D[d],true]);rows.push([d,'',cells]);}
  fs.writeFileSync(`${OUT}/${z}_${n.replace(/[^가-힣a-zA-Z0-9]/g,'_')}.json`,JSON.stringify({z,name:n+' ['+ai+'] ',kid:k.join(' '),rows}));lap(z,n,ai,k.join(' '),((Date.now()-t)/1000).toFixed(0)+'s');}
}catch(err){lap('ERR',z,String(err).slice(0,300));}}
await b.close();

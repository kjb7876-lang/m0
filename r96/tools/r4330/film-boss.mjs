import {chromium,boot,skip,go} from '../../qa/r444/lib.mjs';import fs from 'node:fs';
import {createRequire} from 'node:module';const rq=createRequire(import.meta.url);
const [,,OUT,PART='0/1']=process.argv,[pi,pn]=PART.split('/').map(Number);fs.mkdirSync(OUT,{recursive:true});
const dir=new URL('../../qa/r1591/kinds/',import.meta.url).pathname;
let J=[['dist00','뿌리의 문지기','rootkeeper'],['dist01','보라검천사','violetangel'],['dist02','늪의 뿔악마 군주','swamplord'],['dist03','핏빛 수호로 추격자','bloodhunter'],['last301','타락천사 기사','fallenKnight'],['dist06','발록','balrog'],['ep1a11','루시퍼','lucifer']];
for(const f of ['a','b','c','d','e'])for(const [kid,k] of Object.entries(rq(dir+f+'.cjs')))J.push([k.room?.id||k.zones[0],k.name,kid,k.room?.layer]);
if(process.env.ONLY){const o=process.env.ONLY.split(',');J=J.filter(j=>o.includes(j[2]));}else {const M=fs.existsSync(OUT+'/miss.txt')?fs.readFileSync(OUT+'/miss.txt','utf8'):'';J=J.filter(j=>!fs.existsSync(`${OUT}/${j[2]}.json`)&&!M.includes('\t'+j[2]+'\t'));}
if(process.env.LIST){for(const j of J)console.log(j.join(' '));process.exit();}
const RK=z=>['dist','last','ep1a','ep1b','u20','cult','kair','murder','hando'].findIndex(x=>z.startsWith(x));J.sort((a,b)=>RK(a[0])-RK(b[0])||(a[0]<b[0]?-1:a[0]>b[0]?1:0));J=J.filter((_,i)=>i%pn===pi);
const DIRS=(process.env.DIRS||'R,L,F,B').split(',');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const T0=Date.now(),lap=(...m)=>console.log(((Date.now()-T0)/1000).toFixed(0),...m);
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':'on','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':'{"on":false,"seen":true}','storyworld.r3770.boss':'off'}});lap('boot');
await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;
 const F=window.FL={
  gl(on){const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;if(!F.R){F.R=g.render;}g.render=on?F.R:()=>{};},
  async load(name){window.requestAnimationFrame=()=>0;if(room.all9)room.enemies=[...room.all9];else room.all9=[...room.enemies];
   const N=q=>String(q.name).replace(/^중간보스 · /,'');let e=room.enemies.find(q=>N(q)===name)||room.enemies.find(q=>q.boss&&String(q.name).includes(name));if(!e){e=room.enemies.find(q=>q.boss)||room.enemies.find(q=>q.midboss)||room.enemies[0];if(!e)return '(적 없음)';e.name=name;e.nativeId='';e.boss=true;if(F.sz)room.samongR103={...(room.samongR103||{}),zone:F.sz==='*'?null:F.sz};}
   e.name=name;e.nativeId='';F.e=e;room.enemies=[e];room.engaged=true;room.encounterStage='active';Object.assign(e,{spawnState:'active',visible:true,attack:null,state:'idle',flash:0,rangedWindup:0,moving:false,moveDX:0,moveDY:0});e.r61Action=null;
   F.at=[e.x,e.y];F.sc=k=>{player.x=e.x+k[0];player.y=e.y+k[1];};F.sc([1.5,-1.5]);
   F.gl(false);for(let i=0;i<70;i++){F.step(3);await new Promise(r=>setTimeout(r,i<50?40:0));}return '';},
  step(n,opt){const e=F.e;for(let i=0;i<n;i++){time+=(opt||1)/60;e.x=F.at[0];e.y=F.at[1];e.hp=e.maxHp;e.visible=true;e.moving=false;e.moveDX=e.moveDY=0;player.hp=player.maxHp;if(F.k)F.sc(F.k);player.angle=Math.atan2(e.y-player.y,e.x-player.x);if(e.attack){e.attack.elapsed+=1/60;if(e.attack.elapsed>e.attack.duration)e.attack=null;}if(e.rangedWindup>0)e.rangedWindup=Math.max(0,e.rangedWindup-1/60);
    if(typeof cameraTick==='function'){cam.x=player.x*.5+e.x*.5;cam.y=player.y*.5+e.y*.5;}draw();}},
  shot(w,h){F.gl(true);{const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,q=project(F.e.x,F.e.y);g.setScissorTest(true);g.setScissor(q.x-w/2,g.domElement.height-q.y-h*.28,w,h);draw();g.setScissorTest(false);}F.gl(false);const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement,q=project(F.e.x,F.e.y),k=g.width/innerWidth,c=F.c||(F.c=document.createElement('canvas'));c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(g,(q.x-w/2)*k,(q.y-h*.72)*k,w*k,h*k,0,0,w,h);return c.toDataURL('image/jpeg',.9);},
 };});
const SZ={"spiritBaekTaegang": "sz115-S03-2", "spiritBaekJaein": "sz115-S03-3", "spiritHanSiwoo": "sz115-S03-6", "spiritDogyeom": "sz115-RA-3", "spiritArin": "sz115-S04-6", "spiritTaegyeong": "sz115-S04-9", "spiritGardener": "sz115-S01-2", "spiritSeoYeonhwa": "sz115-S03-4", "spiritSeoMuncheol": "sz115-S03-5", "spiritRyuChan": "sz115-S04-2", "spiritJiyeon": "sz115-S04-3", "spiritGuard": "sz115-S04-4", "spiritSua": "sz115-S04-5", "spiritSeongho": "sz115-S04-7", "spiritJisu": "sz115-S04-8", "spiritJisuMother": "sz115-S04-8", "spiritMinjae": "sz115-S04-9", "spiritSera": "sz115-S04-10", "spiritEunseo": "sz115-S04-10", "spiritDoyun": "sz115-S04-10", "spiritHaneul": "sz115-S04-13", "spiritOfficer": "sz115-S05-2", "spiritJihyeon": "sz115-S05-5", "spiritHaeon": "sz115-S06-9", "spiritNaru": "sz115-S06-16", "spiritMemoryShooter": "sz115-RE-3", "spiritMichaela": "sz115-M-2"};
const D={R:[1.25,-1.25],L:[-1.25,1.25],F:[1.25,1.25],B:[-1.25,-1.25]};
for(const [z,name,kid,layer] of J){try{const t=Date.now();
 await p.evaluate(()=>{window.requestAnimationFrame=__raf;FL.R&&FL.gl(true);});
 await go(p,z);await p.waitForTimeout(700);await skip(p);
 await p.evaluate(k=>{const m=/^persona(\w*)$/.exec(k);if(!m)return;const h={'':'hwando',Gunner:'gunner',Hunter:'hunter',Lauren:'lauren',Michaela:'michaela',Neon:'neon',Seoha:'seoha',Slayer:'slayer'}[m[1]];player.hero=h;},kid);await p.evaluate(z=>{FL.sz=z},SZ[kid]||(/^(hando)/.test(z)?'':'*'));const miss=await p.evaluate(n=>FL.load(n),name);if(miss){lap('없음',z,name,kid,'←',miss);fs.appendFileSync(OUT+'/miss.txt',[z,name,kid,miss].join('\t')+'\n');continue;}
 const st=await p.evaluate(k=>{FL.kid=k;const l=window.__STORYWORLD_BOSS3D_R1590__.live(k);return {s:l?.state,v:l?.quad?.visible,clips:Object.keys(l?.A?.clips||{})};},kid);if(!st.v){lap('안 보임',z,name,kid,JSON.stringify(st));fs.appendFileSync(OUT+'/miss.txt',[z,name,kid,'invisible '+st.s].join('\t')+'\n');continue;}
 const rows=[];const RW=(process.env.MOVES?process.env.MOVES.split(',').flatMap(m=>DIRS.map(d=>[d,m])):DIRS.flatMap(d=>[[d,'m'],[d,'m']]).concat([['R','cast'],['L','cast']]));
 for(const [d,mv] of RW){const cells=await p.evaluate(([k,mv])=>{const F=FL,e=F.e,W=.8,out=[];F.k=k;e.attack=null;e.rangedWindup=0;F.step(42,2);
   const L=()=>window.__STORYWORLD_BOSS3D_R1590__.live(F.kid),tag=()=>{const l=L();return (l?.A?.cur?.name||'')+' '+(l?.A?.t||0).toFixed(2);};const snap=()=>out.push([F.shot(250,250),tag()]);snap();
   const a=Math.atan2(player.y-e.y,player.x-e.x);const SP={chop:{windup:.65,active:.14,recovery:.75},sweep:{windup:1,active:.18,recovery:1.1},twin:{windup:.8,active:.14,recovery:1.2},crush:{windup:1.5,active:.16,recovery:1.9}}[mv],w=SP?SP.windup+SP.active/2:W;
   if(mv==='cast'){e.rangedAim=a;e.rangedWindup=W;}else e.attack={angle:a,elapsed:0,windup:SP?SP.windup:W,castWindup150:SP?SP.windup:W,duration:SP?SP.windup+SP.active+(mv==='twin'?.55:0)+SP.recovery:W+.35,...(SP?{r4093:{move:mv,...SP}}:{})};
   let s=0;for(const t of [w*.35,w-.13,w-.04,w+.02,w+.16,w+.5]){const n=Math.round((t-s)*60);F.step(n);s+=n/60;snap();}return out;},[D[d],mv]);rows.push([d,mv,cells]);if(rows.length===1)0;}
 fs.writeFileSync(`${OUT}/${kid}.json`,JSON.stringify({z,name,kid,rows}));lap(z,name,kid,((Date.now()-t)/1000).toFixed(0)+'s');
 }catch(err){lap('ERR',z,name,String(err).slice(0,300));if(/crash|closed/i.test(String(err)))process.exit(3);}}
await b.close();

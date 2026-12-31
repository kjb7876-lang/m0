'use strict';
// R4230 재는 도구(CI 아님): 진짜 엔진을 frame(화면 시각)으로 돌려, 손으로 싸우는 보스전의 1초당 평타 수·피해·배율을 잰다.
// node meter.cjs hero zone frames(60|30|jit|spike|over) sec seed manual(1|0) tier
const [,,HERO='hwando',ZONE='dist02',FR='60',SEC='40',SEED='11',MAN='1',TIER='normal']=process.argv;const {openGame}=require('../r1672/real-engine.cjs');
(async()=>{const G=await openGame({seed:1,journey:false,cheat:false}),{run,pump,rest,skip}=G;
 await run(`newGame('${HERO}')`);skip();if(process.env.FLOW)run(`window.__STORYWORLD_POWER_FLOW_R4230__.set({on:${process.env.FLOW==='1'}});0`);await run("__STORYWORLD_CHEAT777__.activate('777')");skip();await G.settle();
 run(`(()=>{let s=${+SEED*7919>>>0};Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})();if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}delete world['STORY:${ZONE}'];0`);
 await run(`enterRegion('${ZONE}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'${TIER}'})`);await rest();skip();
 const s0=run(`(()=>{const P=window.__STORYWORLD_PROGRESSION_R62__,L=P.mapLevel(room.id,'STORY');window.__STORYWORLD_CHEAT_LEVEL_R970__.setLevel(L);player.level=L;player.upgrades={};player.progressionR62=null;
  let pts=0;for(let i=1;i<L;i++)pts+=1+16*(1+Math.floor(i/7));player.points=pts;for(let k=0;k<400&&player.points>0;k++){const q=player.points;window.__STORYWORLD_AUTOLEVEL_R237__.step(true);if(player.points===q)break;}
  player.hp=maxHP();player.ego=0;player.egoCD=0;player.samong=0;player.specialCD=0;player.resonance=0;
  const rows=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),want=rows.find(e=>e.boss)||rows[0];room.enemies=[want];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';summon3([want],'boss');
  player.x=want.x-1.6;player.y=want.y+.8;auto=${MAN==='1'?'false':'true'};guide=false;draw=()=>{};updateHUD=()=>{};
  globalThis.M={e:want,sw:0,dmg:0,c0:player.combo,t0:null,cap:false,k:1};{const b=hitEnemy;hitEnemy=function(e,...a){const h=e.hp,r=b.call(this,e,...a);if(e===M.e&&M.t0!=null&&h>e.hp&&!M.in){M.dmg+=h-e.hp;}return r;};}
  return{n:want.name,L,boss:!!want.boss};})()`);
 let st=1000,sd=+SEED||1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,gap=i=>FR==='60'?1000/60:FR==='30'?1000/30:FR==='jit'?25+25*rnd():FR==='spike'?(i%6?30:100):90+80*rnd();
 run('lastFrame=0;accumulator=0;started=true');const rows=[];let n=0,egoAt=0,sec=0,acc=null,start=st,on=false,errs=0;
 for(let i=0;(st-start)/1000<+SEC+12;i++){const d=gap(i);st+=d;G.h.context.__st=st;
  run(`(()=>{const e=M.e,p=player;if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)>2.2){p.x=e.x-1.5;p.y=e.y+.6;p.path=null;route=[];}p.hp=maxHP();keys.add('attack');if(M.t0==null&&e.spawnState==='active'&&room.engaged){M.t0=time;M.c0=p.combo;M.hp=e.hp;}if(M.t0!=null&&e.hp<e.maxHp*.5)e.hp=e.maxHp*.95;frame(__st);})()`);pump(d/1000);skip();
  if(st-egoAt>=200){egoAt=st;run('__STORYWORLD_EGO_AUTO_R1292__.autoTick()');}
  if(i%5===4)await rest();
  if(!on&&run('M.t0!=null')){on=true;sec=st;acc=run('({c:player.combo,d:M.dmg,t:time})');}
  if(on&&st-sec>=1000){const c=run('({c:player.combo,d:M.dmg,t:time,ego:__STORYWORLD_MANUAL_R274__.state(),res:Math.round(player.resonance),on:player.ego>0,sam:player.samong>0,open:(M.e.r1640Open||0)>time})');const w=(st-sec)/1000;rows.push({a:(c.c-acc.c)/w,d:(c.d-acc.d)/w,g:(c.t-acc.t)/w,k:c.ego.statMult,e:c.ego.ego,dg:c.ego.dodge,res:c.res,on:c.on,open:c.open});acc=c;sec=st;if(rows.length>=+SEC)break;}}
 const base=[...rows].map(r=>r.d).sort((a,b)=>a-b),med=base[base.length>>1]||1,avg=f=>rows.reduce((s,r)=>s+f(r),0)/rows.length;
 console.log(JSON.stringify({h:HERO,z:ZONE,fr:FR,man:MAN,...s0,n:rows.length,atk:+avg(r=>r.a).toFixed(2),dps:Math.round(avg(r=>r.d)),game:+avg(r=>r.g).toFixed(3),med:Math.round(med),max:Math.round(Math.max(...base)),egoPct:+avg(r=>r.e>0?1:0).toFixed(2),ego2:+avg(r=>r.e>1?1:0).toFixed(2)}));
 if(process.env.V)for(const r of rows)console.log([r.a.toFixed(1),Math.round(r.d),r.g.toFixed(2),'k'+r.k.toFixed(2),'ego'+r.e+(r.on?'*':''),'res'+r.res,r.open?'OPEN':''].join(' '));
 process.exit(0);})().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1);});

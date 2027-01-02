'use strict';
/* R4619 악성 사념체 하나를 진짜 엔진에서 제 길로 세우는 틀. 사몽은 그 구역에서 처치 목표·끝의 문·단상의 조건을 채워 나오게 하고, 이야기 지역은 앞 중간보스가 쓰러진 뒤 나오는 것을 깨운다 */
const{openGame}=require('../r1672/real-engine.cjs');
async function open({seed=7,duel=true}={}){const G=await openGame({seed,cheat:true}),run=G.run,J=s=>JSON.parse(run(`JSON.stringify(${s})`)),D='window.__STORYWORLD_BOSS_DUEL_R4093__',TF='window.__STORYWORLD_THOUGHTFORM_R1462__';await G.settle();run(`${D}.set(${!!duel})`);
 run('(()=>{window.__hit=0;window.__dmg=0;window.__n=0;window.__cast=0;window.__e=null;const u=hurt;hurt=function(v,src,...a){const p=player.hp,r=u.call(this,v,src,...a);if(player.hp<p){const m=window.__e&&(src===window.__e||src?.owner===window.__e.id||src?.source===window.__e);if(src===window.__e)window.__hit++;if(src?.kind==="r1462-thoughtform")window.__cast++;if(src===window.__e&&/^r4093:\\d+:\\d/.test(String(src.attack?.id))){window.__body=(window.__body||0)+(p-player.hp)/maxHP();window.__blow=(window.__blow||0)+1;}if(m){window.__dmg+=(p-player.hp)/maxHP();window.__n++;}player.hp=maxHP();}return r;};})()');
 const near=(d=1.7)=>run(`(()=>{const e=window.__e;if(!e)return;player.hp=maxHP();player.invincible=0;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>${d+.4}||d<.9){for(let i=0;i<16;i++){const a=i*.39,x=e.x+Math.cos(a)*${d},y=e.y+Math.sin(a)*${d};if(!blocked(x,y,.28)){player.x=x;player.y=y;player.nav=[];return;}}}})()`);
 const row=nid=>J(TF+'.table()').find(q=>q.nid===nid),find=nid=>run(`!!(window.__e=room.enemies.find(q=>q.nativeId==='${nid}'&&q.hp>0&&!q.deadRecorded)||null)`);
 const kill=nid=>run(`(()=>{const e=room.enemies.find(q=>q.nativeId==='${nid}'&&q.hp>0);if(e){if(e.spawnState!=='active')e.spawnState='active';hitEnemy(e,e.maxHp*9,{});if(e.hp>0)e.hp=0;}})()`);
 /* 세운다: 참이면 window.__e 가 그 사념체 */
 async function stand(nid){const s=row(nid);if(!s)return false;run('auto=false;guide=false');
  if(s.samong){G.h.context.__z=s.zone;await run('__STORYWORLD_SAMONG_R103__.goZone(__z)');G.skip();
   for(let i=0;i<40&&!find(nid);i++){run(`(()=>{const S=__STORYWORLD_SAMONG_R103__.state();S.kills=Math.max(+S.kills||0,999);player.hp=maxHP();player.invincible=2;const X=room.exploration?.samongR103;const q='${s.samong}'==='exit'?X?.exit:'${s.samong}'==='dais'?X?.dais:null;if(q&&(Math.hypot(player.x-q.x,player.y-q.y)>('${s.samong}'==='dais'?16:9)||!clearLine(player,q))){for(let r='${s.samong}'==='dais'?13:8;r>3;r-=.5)for(let i=0;i<16;i++){const x=q.x+Math.cos(i*.39)*r,y=q.y+Math.sin(i*.39)*r;if(!blocked(x,y,.4)&&clearLine({x,y},q)){player.x=x;player.y=y;player.nav=[];return;}}}})()`);
    await G.step(.5);G.skip();const L=J(TF+'.table()').filter(q=>q.zone===s.zone&&q.nid!==nid);for(const q of L)if(run(`room.enemies.some(e=>e.nativeId==='${q.nid}'&&e.hp>0)`))kill(q.nid);}}
  else{await run(`enterRegion('${s.zone}',null,{fastTravelR63:true,layer:'STORY'})`);for(let i=0;i<40&&run('loading');i++)await G.step(.1);G.skip();
   for(let i=0;i<40&&!find(nid);i++){const M=J(`room.enemies.filter(e=>e.midboss&&e.hp>0&&e.nativeId!=='${nid}').map(e=>e.nativeId)`);for(const m of M)kill(m);await G.step(.4);G.skip();}
   if(find(nid))run('(()=>{const e=window.__e;room.enemies=room.enemies.filter(q=>q===e||q.boss);if(e.spawnState!=="active"){e.spawnState="active";e.hp=e.maxHp;}room.engaged=true;})()');}
  if(!find(nid))return false;near();await G.step(.3,()=>{near();return true;});return find(nid);}
 return{G,run,J,D,near,stand,row,find,kill};}
module.exports={open};

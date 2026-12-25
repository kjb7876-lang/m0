// R2174·R2175 CPU 검사: 보스의 '모습 한 장'을 쓰는 자리가 옛 원화(e.path) 대신 지금 몸 그림을 쓰는가 — 실제 엔진(빌드된 site)에서.
//  R2174 보스 구역 이름 카드(R255)·보스 컷신(R568) / R2175 사몽 분신 여섯(R162)·보스가 던지는 잔상(R61)·소환 예고
'use strict';const {createHarness}=require('../harness.cjs');let n=0,fail=0;const ok=(c,m)=>{n++;if(!c)fail++;console.log(c?'PASS':'FAIL',m);};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);h.run("for(const r of regions)progress.STORY[r.id]=true;");
 const J=c=>JSON.parse(h.run(`JSON.stringify((()=>{${c}})())`)??'null');
 h.run(`globalThis.__log=[];{const S=sprite,D=drawAssetFrame3;sprite=function(p,x,y,s,o){__log.push({fn:'sprite',p,flip:!!o?.flip,x});return S.apply(this,arguments);};drawAssetFrame3=function(p,f,x,y,s,o){__log.push({fn:'frame',p,r:f?.assetFrame?.sourceRect,flip:!!o?.flip,x});return D.apply(this,arguments);};}`);
 const go=async z=>{try{await Promise.race([h.run(`enterRegion('${z}',null,{r72Portal:'next',layer:'STORY',difficultyR63:'normal',fastTravelR63:true})`),new Promise(q=>setTimeout(q,6000))]);}catch(_){}h.run(SKIP);return h.run('zone');};
 // 지금 몸 그림: 대기 시트가 있으면 대기, 없으면 옆걸음 첫 칸
 for(const [z,want] of [['dist00',/idle_side/],['cult03',/idle_side/],['ep1a11',/idle_side/],['ep1b04',/walk_side/],['last303',/r760\/boss/]]){
  const at=await go(z);ok(at===z,z+' 에 들어감');if(at!==z)continue;
  const q=J(`const e=room.enemies.find(e=>e.boss&&e.hp>0);const f=__STORYWORLD_STORY_FRAGMENTS_R255__;__STORYWORLD_LOOK_TEST=e;const p=__STORYWORLD_MOB_DIR_ART_R1377__.portrait?.(e);const D=__STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e);
   return {name:e.name,old:e.path,p,foot:D?.foot,sheets:Object.values(D?.sheets||{}).map(s=>s.path)};`);
  ok(q.p&&q.p.path!==q.old&&want.test(q.p.path),`${z} ${q.name}: 지금 그림 ${q.p?.path} (옛 ${q.old})`);
  ok(!!q.p&&(z==='last303'||q.sheets.includes(q.p.path)),z+' 그림이 실제 몸 시트 표에 있음');
  const c=q.p?.crop,a=q.p?.frame?.assetFrame;ok(!!c&&c.w>0&&c.h>0&&c.y>=0&&c.y+c.h<=512&&!!a&&a.visibleHeight>0&&a.pivot[1]<=a.sourceRect[3],z+' 자른 칸이 시트 안');
 }
 // 표가 없는 적·영웅 페르소나·빈 값은 null(부르는 쪽이 원래 그림)
 const edge=J(`const f=__STORYWORLD_MOB_DIR_ART_R1377__.portrait;if(!f)return null;const e=room.enemies.find(e=>e.boss);return [f(null),f({persona:true,hp:1}),f({nativeId:'zz-none',name:'없는 적',hp:5,path:'x.webp',profile:{}})];`);
 ok(!!edge&&edge.every(x=>x===null),'빈 값·페르소나·표 없는 적은 null');
 const ti=J(`const M=__STORYWORLD_MOB_DIR_ART_R1377__;return M.tight?[M.tight('no-such.webp',{x:1,y:2,w:3,h:4}),M.tight('a',null)]:null;`);ok(!!ti&&ti[0].w===3&&ti[1]===null,'여백 빼기: 아직 안 실린 그림·빈 칸은 그대로');
 // 카드·컷신: 실제 파일의 함수에 새 그림이 들어가는가
 await go('ep1a11');
 const luc=J(`const e=room.enemies.find(e=>e.boss&&e.hp>0),f=__STORYWORLD_MOB_DIR_ART_R1377__.portrait;if(!f)return null;const a=f(e).path;const o=e.phase;e.phase=1;const b=f(e).path;e.phase=o;const hp=e.hp;e.hp=0;const c=f(e)?.path;e.hp=hp;return [a,b,c];`);
 ok(!!luc&&/lucifer-dark/.test(luc[1])&&!/lucifer-dark/.test(luc[0]),'루시퍼 2단계는 검은 날개 시트');ok(!!luc&&luc[2]===luc[0],'막 쓰러진 보스도 같은 그림');
 const E=[];h.run(`globalThis.__want=[];{const b=ensureImages;ensureImages=function(l){__want.push(...(l||[]));return b.apply(this,arguments);};}`);
 const old=J(`return room.enemies.find(e=>e.boss&&e.hp>0).path;`);
 const card=J(`const F=Object.values(window).filter(v=>v&&typeof v==='object'&&typeof v.cinema==='function'&&/R255|255/.test(String(v.revision||v.rev||'')))[0]||window.__STORYWORLD_STORY_FRAGMENTS_R255__||window.__STORYWORLD_FRAGMENTS_R255__;__want.length=0;const k=F&&(F.cinema||F.preview||F.play);const r=k?k({}):null;return {r,want:__want.slice()};`);
 ok(!!card.r&&card.want.some(p=>/walk_down/.test(p))&&!card.want.includes(old),'이름 카드가 새 그림을 받음: '+JSON.stringify(card).slice(0,200));
 const cine=J(`__want.length=0;const r=__STORYWORLD_BOSS_CINEMATIC_R568__.play({zone:'ep1a11'});const w=__want.slice();__STORYWORLD_BOSS_CINEMATIC_R568__.skip();return {r,w};`);
 ok(cine.r&&cine.w.some(p=>/walk_down/.test(p))&&!cine.w.includes(old),'컷신이 새 그림을 받음: '+JSON.stringify(cine).slice(0,260));
 // 게임처럼 그림이 실리고 보스가 나와 있는 상태로(옛 원화·새 시트 모두 받아 둔다)
 await h.run(`(()=>{const e=room.enemies.find(e=>e.boss&&e.hp>0);e.spawnState='active';e.visible=true;const D=__STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e);return ensureImages([e.path,...Object.values(e.profile?.frames||{}).map(f=>f?.path),...Object.values(D.sheets).map(s=>s.path)].filter(Boolean));})()`);
 // R162 분신 여섯
 const cl=J(`const e=room.enemies.find(e=>e.boss&&e.hp>0);const P=__STORYWORLD_SAMONG_PLAY_R162__;ctx.scope=(o,fn)=>fn();__log.length=0;const pts=[];for(let k=0;k<6;k++){const a=k*Math.PI/3;pts.push({sx:player.x+Math.cos(a)*5,sy:player.y+Math.sin(a)*5,ex:player.x-Math.cos(a)*5,ey:player.y-Math.sin(a)*5,a});}
  P.pattern('clones',{boss:e,pts,warn:1.05});time+=.3;const n0=effects.length;for(const f of effects)if(f.type==='r162-samong')drawEffect(f);const all=__log.filter(q=>q.fn==='frame'||q.fn==='sprite');const px=pts.map(p=>[project(p.sx,p.sy).x,project(p.ex,p.ey).x]);return {old:e.path,all,px};`);
 const mine=cl.all.filter(q=>/idle_side/.test(q.p));ok(mine.length===6,'분신 여섯이 지금 보스 그림: '+mine.length);const body=cl.all.filter(q=>/assets\/(generated|heroes|episode|r1466|r1395|r1377|r1392)/.test(q.p)&&q.p!==undefined);ok(body.length>0&&body.every(q=>/idle_side/.test(q.p)),'분신에 옛 원화 없음: '+[...new Set(body.map(q=>q.p))].join());
 ok(mine.length===6&&mine.every((q,i)=>Math.abs(cl.px[i][1]-cl.px[i][0])<1||q.flip===(cl.px[i][1]<cl.px[i][0])),'분신이 가는 쪽(화면)을 봄');
 const rush=J(`__log.length=0;time+=.9;for(const f of effects)if(f.type==='r162-samong')drawEffect(f);return __log.filter(q=>/^assets.(generated|heroes|episode|r1466|r1395|r1377|r1392)/.test(q.p)).map(q=>q.p);`);ok(rush.length===6&&rush.every(p=>/atk_side/.test(p)),'덮칠 때는 공격 자세 여섯: '+[...new Set(rush)].join());
 // 분신 눈빛은 그 그림의 얼굴에(순찰자 공격 자세는 머리가 앞으로 나가 있다), 그림이 뒤집히면 눈빛도 반대로
 const eyes=J(`const M=__STORYWORLD_MOB_DIR_ART_R1377__,S0=window.__STORYWORLD_FX_SPRITES_R106__,e=room.enemies.find(e=>e.boss&&e.hp>0),real=M.portrait(e),out={};const glow=[];
   window.__STORYWORLD_FX_SPRITES_R106__={on:()=>true,draw:(k,c,x,y,w,h)=>{if(k==='glow')glow.push({x,y,w});},along(){},ring(){},radial(){}};const seen=[],D=drawAssetFrame3;drawAssetFrame3=function(p,f,x,y,s,o){seen.push({x,y,s,flip:!!o?.flip});};
   const R=readyImage;readyImage=p=>/r2185|unknown/.test(p)?{image:{width:1,height:1}}:R(p);
   for(const [n,path] of [['patrol','assets/r2185/patroller/atk_side6.webp'],['none','assets/unknown/x.webp']]){window.__STORYWORLD_MOB_DIR_ART_R1377__={...M,portrait:()=>({...real,path})};effects.length=0;glow.length=seen.length=0;const pts=[];for(let k=0;k<6;k++){const a=k*Math.PI/3+.15;pts.push({sx:player.x+Math.cos(a)*5,sy:player.y+Math.sin(a)*5,ex:player.x-Math.cos(a)*5,ey:player.y-Math.sin(a)*5,a});}
    __STORYWORLD_SAMONG_PLAY_R162__.pattern('clones',{boss:e,pts,warn:1.05});time+=1.2;for(const f of effects)if(f.type==='r162-samong')drawEffect(f);out[n]={b:seen.slice(-6),g:glow.slice(-12)};time+=3;}
   window.__STORYWORLD_MOB_DIR_ART_R1377__=M;window.__STORYWORLD_FX_SPRITES_R106__=S0;drawAssetFrame3=D;readyImage=R;return out;`);
 const mid=(o,i)=>((o.g[i*2].x+o.g[i*2+1].x)/2-o.b[i].x)/o.b[i].s*(o.b[i].flip?-1:1);
 ok(eyes.patrol.b.length===6&&eyes.patrol.g.length===12&&eyes.patrol.b.some(q=>q.flip)&&eyes.patrol.b.every((q,i)=>mid(eyes.patrol,i)>.06&&mid(eyes.patrol,i)<.11),'덮칠 때 눈빛이 앞으로 나간 얼굴에, 뒤집히면 반대로: '+eyes.patrol.b.map((q,i)=>mid(eyes.patrol,i).toFixed(3)));
 ok(eyes.patrol.b.every((q,i)=>Math.abs(eyes.patrol.g[i*2].x-eyes.patrol.g[i*2+1].x)<q.s*.045),'두 눈이 얼굴 너비 안');
 ok(eyes.none.g.length===12&&eyes.none.b.every((q,i)=>Math.abs(mid(eyes.none,i))<1e-6),'얼굴 표에 없는 보스는 가운데에 눈빛');
 // R61 잔상: 보스가 환영을 모아 던진다 — 모을 때·날아갈 때 모두 지금 공격 그림, 좌우는 던지는 쪽
 for(const [dx,left] of [[1.6,false],[-1.6,true]]){const r=J(`const e=room.enemies.find(e=>e.boss&&e.hp>0),F=__STORYWORLD_FIELDS_R61__;e.r61Action=null;e.r61BusyUntil=0;e.attack=null;e.rangedWindup=0;e.stunned=e.frozen=0;e.graceUntil=0;player.x=e.x+(${dx});player.y=e.y-(${dx});
   const a=F.prepare(e,'echo');if(!a)return {no:1,ready:F.motionReady(e),modal,hp:player.hp};const n0=projectiles.length;a.onRelease();const p=projectiles.slice(n0).find(p=>p.r61Shot);const o={path:a.path,f2:a.frames[2]?.flip,shot:p?.r61Shot?.path,asset:p?.asset,flip:p?.r61Shot?.flip,old:e.path};if(p)p.dead=true;F.clear?.('test');return o;`);
  ok(!r.no&&/atk_side/.test(r.path)&&r.shot===r.path&&r.asset===r.path,'던지는 환영이 지금 보스 그림: '+JSON.stringify(r).slice(0,220));ok(r.flip===left&&r.f2===left,`환영이 던지는 쪽(${left?'왼쪽':'오른쪽'})을 봄`);}
 console.log(`R2174 ${n-fail}/${n}`);process.exit(fail?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});

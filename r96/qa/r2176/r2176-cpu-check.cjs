// R2176 CPU 검사: 사몽 분신 여섯(R162)의 그림이 아직 안 실린 첫 순간 — 실제 엔진(빌드된 site)에서.
//  고치기 전: 선 자세를 달라고 한 뒤에는 공격 자세를 다시 달라고 하지 않아(L.asked 하나로 함께 막힘) 덮칠 때 여섯이 연기 덩어리로 바뀌었다
'use strict';const {createHarness}=require('../harness.cjs');let n=0,fail=0;const ok=(c,m)=>{n++;if(!c)fail++;console.log(c?'PASS':'FAIL',m);};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);h.run("for(const r of regions)progress.STORY[r.id]=true;");
 const go=async z=>{try{await Promise.race([h.run(`enterRegion('${z}',null,{r72Portal:'next',layer:'STORY',difficultyR63:'normal',fastTravelR63:true})`),new Promise(q=>setTimeout(q,6000))]);}catch(_){}h.run(SKIP);return h.run('zone');};
 await go('dist00');const z=await go('ep1a11');ok(z==='ep1a11','보스 지역에 들어감: '+z);
 const J=c=>JSON.parse(h.run(`JSON.stringify((()=>{${c}})())`)??'null');
 // late: 그림이 실리는 시각(패턴 시작 뒤 초). 읽기는 창에 적힌 시각으로만 풀린다
 const run=(idleAt,atkAt,opt={})=>J(`const M=__STORYWORLD_MOB_DIR_ART_R1377__,e=room.enemies.find(e=>e.boss&&e.hp>0),I=M.portrait(e,'idle'),A=${opt.same?'I':"M.portrait(e,'atk')"},R=readyImage,N=ensureImages,D=drawAssetFrame3,S=sprite;ctx.scope=(o,fn)=>fn();
   const asked=[],t0=time,at={[I.path]:${idleAt},...(A.path===I.path?{}:{[A.path]:${atkAt}})},shown=[];let seen=[];effects.length=0;
   ensureImages=l=>{asked.push(...l.filter(p=>p in at).map(p=>[p,+(time-t0).toFixed(2)]));return Promise.resolve();};
   readyImage=p=>p in at?(at[p]<=0||asked.some(a=>a[0]===p)&&time-t0>=at[p]?{image:{width:512,height:512}}:null):R(p);
   drawAssetFrame3=p=>{seen.push(p);};sprite=p=>{seen.push(p);};window.__STORYWORLD_MOB_DIR_ART_R1377__={...M,portrait:(b,k)=>k==='atk'?A:I};
   try{const pts=[];for(let k=0;k<6;k++){const a=k*Math.PI/3+.15;pts.push({sx:player.x+Math.cos(a)*5,sy:player.y+Math.sin(a)*5,ex:player.x-Math.cos(a)*5,ey:player.y-Math.sin(a)*5,a});}
    __STORYWORLD_SAMONG_PLAY_R162__.pattern('clones',{boss:e,pts,warn:1.05});const start=asked.map(a=>a[0]);
    for(const t of [.1,.5,1,1.1,1.2,1.3,1.4]){time=t0+t;seen=[];for(const f of effects)if(f.type==='r162-samong')drawEffect(f);shown.push([t,seen.filter(p=>p===I.path).length,A===I?0:seen.filter(p=>p===A.path).length]);}
    return {start,idle:I.path,atk:A.path,asked,shown};
   }finally{readyImage=R;ensureImages=N;drawAssetFrame3=D;sprite=S;window.__STORYWORLD_MOB_DIR_ART_R1377__=M;time=t0+5;effects.length=0;}`);
 const at=(r,t)=>r.shown.find(s=>s[0]===t);
 const cold=run(.3,.8);ok(cold.idle!==cold.atk&&cold.start.includes(cold.idle)&&cold.start.includes(cold.atk),'기술이 시작되는 순간 두 자세를 함께 받음: '+JSON.stringify(cold.start));
 ok(at(cold,.1)[1]===0&&at(cold,.5)[1]===6,'선 자세가 실리면 여섯 모두 선 자세');
 ok(at(cold,1.1)[2]===6&&at(cold,1.1)[1]===0,'덮칠 때는 여섯 모두 공격 자세: '+JSON.stringify(cold.shown));
 const late=run(.3,1.25);ok(at(late,1.1)[1]===6&&at(late,1.2)[1]===6,'공격 자세가 늦으면 연기 대신 선 자세로 덮침: '+JSON.stringify(late.shown));ok(at(late,1.3)[2]===6&&at(late,1.3)[1]===0,'늦게라도 실리면 공격 자세로 바뀜');
 const none=run(99,99);ok(none.shown.every(s=>s[1]+s[2]===0)&&none.asked.length<=2,'끝내 안 실리면 전처럼 연기, 같은 그림을 거듭 달라고 하지 않음: '+none.asked.length);
 const warm=run(0,0);ok(at(warm,.1)[1]===6&&at(warm,1.1)[2]===6,'이미 실린 그림이면 처음부터 제 자세');
 const same=run(.3,.3,{same:true});ok(at(same,.5)[1]===6&&at(same,1.1)[1]===6&&same.asked.length===1,'두 자세가 한 그림인 보스는 한 번만 받음');
 console.log(`R2176 ${n-fail}/${n}`);process.exit(fail?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});

// R4222: ① 군무 중에 쓰러졌다가 같은 지역에서 다시 일어나면 쓰러진 자리로 도로 끌려가던 것 ② 폭발(blast)이 벽·닫힌 문 너머 적까지 때리던 것. 빌드된 게임을 CPU 에서 돌려 본다.
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');let n=0,bad=0;const ok=(v,m)=>{n++;if(!v){bad++;console.log('실패:',m);}};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();const J=c=>JSON.parse(h.run(`JSON.stringify(${c})`));
 const T=k=>{h.run(`for(let i=0;i<${k};i++){player.hp=maxHP();player.invincible=999;tick(1/30);}`);h.run(SKIP);};
 const go=async(z,o='')=>{await h.run(`enterRegion('${z}',null,{layer:'STORY',difficultyR63:'normal',fastTravelR63:true${o}})`);h.run(SKIP);T(3);};
 await h.run("newGame('lauren')");h.run(SKIP);h.run("for(const k of Object.keys(regionById))progress.STORY[k]=true;delete progress.STORY.dist04");await go('dist00');await go('dist04');ok(h.run('zone')==='dist04','얼음 관 지역에 들어감');
 // 서로 6칸 넘게 떨어진 빈 자리 둘
 h.run(`globalThis.__s=[];for(let y=2;y<78;y+=1)for(let x=2;x<98;x+=1)if(!blocked(x+.5,y+.5,.6))__s.push({x:x+.5,y:y+.5});
  globalThis.__a=__s[0];globalThis.__b=__s.find(p=>distance(p,__a)>8);globalThis.__D=window.__STORYWORLD_DANCES_R74__;globalThis.__mv=false;window.__STORYWORLD_DANCES_R74__=Object.freeze({...__D,moving:()=>__mv});for(const e of room.enemies)e.graceUntil=time+1e6;`);
 const at=()=>J('{x:player.x,y:player.y}'),st=()=>+h.run('__STORYWORLD_VISUAL_R93__.inspect().stats.danceStays||0'),stay=(k,m)=>{const p=at();/* 남은 뒤 자동 기술이 몇 칸 내디딜 수 있어, 제자리 처리 횟수와 어느 쪽에 가까운지로 본다 */ok(st()===k+1&&gap(p,A)<gap(p,B),m+' '+JSON.stringify(p));},gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),A=J('__a'),B=J('__b');
 const dance=(p)=>{h.run(`player.x=${p.x};player.y=${p.y};__mv=true`);h.run('for(let i=0;i<3;i++)tick(1/30)');};
 const F=v=>h.run(`__STORYWORLD_DANCE_FREE_R706__.set(${v})`);F(false);/* R706 이 꺼졌거나 함께 하기일 때 도는 R93 길 */
 // 원래 되던 것: 살아서 군무가 끝나면 마지막에 벤 자리에 남는다
 const k0=st();dance(A);h.run(`__mv=false;player.x=${B.x};player.y=${B.y};for(let i=0;i<3;i++)tick(1/30)`);stay(k0,'살아서 끝난 군무는 마지막 자리에 남음');
 // 쓰러진 뒤 같은 지역으로 다시 들어감
 for(const free of [true,false]){F(free);const tag=free?' (R706 켬)':' (R706 끔)';
 dance(A);h.run('player.hp=0;__mv=false');await h.run(`enterRegion('dist04',null,{layer:'STORY',fastTravelR63:true,restore:true,noStory:true,position:{x:${B.x},y:${B.y}}})`);h.run('player.hp=maxHP()');h.run(SKIP);const up=at();h.run('player.invincible=999;for(let i=0;i<6;i++)tick(1/30)');
 ok(gap(up,B)<1,'안전한 자리에서 일어남'+tag+' '+JSON.stringify(up));ok(gap(at(),up)<1,'일어난 자리에 그대로 있음'+tag+' '+JSON.stringify(at()));}
 // 다시 일어난 뒤에도 새 군무는 원래대로
 const k1=st();dance(A);h.run(`__mv=false;player.x=${B.x};player.y=${B.y};for(let i=0;i<3;i++)tick(1/30)`);stay(k1,'다시 일어난 뒤의 새 군무도 마지막 자리에 남음');h.run('window.__STORYWORLD_DANCES_R74__=__D');F(true);
 // ② 폭발: 자리 짝을 지도에서 찾는다(가는 줄로 막힘 / 굵은 줄로만 막힘 / 트임)
 h.run(`globalThis.__line=(a,b,r)=>{const n=Math.ceil(distance(a,b)/.1);for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r))return false;return true;};
  globalThis.__fine=[];for(let y=2;y<78;y+=.5)for(let x=2;x<98;x+=.5)if(!blocked(x,y,.45))__fine.push({x,y});
  globalThis.__pick=f=>{for(let i=0;i<__fine.length;i+=7)for(let j=i%3;j<__fine.length;j+=3){const a=__fine[i],b=__fine[j],d=distance(a,b);if(d>1.5&&d<3.4&&f(a,b))return{a,b};}return null;};
  globalThis.__e=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss);__e.spawnState='active';for(const e of room.enemies)e.graceUntil=0;
  globalThis.__hit=(c,b,r=4)=>{for(const o of room.enemies)if(o!==__e){o.x=2;o.y=2;}__e.x=b.x;__e.y=b.y;__e.maxHp=1e7;__e.hp=1e7;blast(c.x,c.y,r,100,VFX.burst);return 1e7-__e.hp;};`);
 const pair=f=>J(`__pick(${f})`),hit=(c,b)=>+h.run(`__hit(${JSON.stringify(c)},${JSON.stringify(b)})`);
 const W=pair('(a,b)=>{const n=40;for(let i=0;i<=n;i++)if(StoryPhase1.explorationBlocked(room.exploration,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,.02))return true;return false;}'),O=pair('(a,b)=>__line(a,b,.4)'),S=pair('(a,b)=>!clearLine(a,b)&&__line(a,b,.1)');
 ok(W&&hit(W.a,W.b)===0,'벽 너머 적은 안 맞음 '+JSON.stringify(W));ok(O&&hit(O.a,O.b)>0,'트인 곳의 적은 맞음');if(S)ok(hit(S.a,S.b)>0,'좁은 틈으로 보이는 적은 맞음 '+JSON.stringify(S));else console.log('참고: 좁은 틈 짝 없음');
 ok(O&&hit(O.b,O.b)>0,'한가운데 선 적은 맞음');
 // 겨눈 자리가 벽 속이면(앞으로 내지르는 폭발) 영웅 쪽에서 본다
 const V=J(`(()=>{for(const p of __fine)for(let k=0;k<16;k++){const c={x:p.x+Math.cos(k*Math.PI/8)*1.6,y:p.y+Math.sin(k*Math.PI/8)*1.6};if(blocked(c.x,c.y,.05))for(const b of __fine)if(distance(b,c)<3&&distance(b,p)>1&&__line(p,b,.3))return{p,c,b};}return null;})()`);
 if(V)h.run(`player.x=${V.p.x};player.y=${V.p.y}`);ok(V&&hit(V.c,V.b)>0,'터지는 자리가 벽 속이면 영웅에게 보이는 적은 맞음');
 // 닫힌 문
 const D=J(`(()=>{const d=room.exploration.worldR74?.doors?.find(d=>d.closed);if(!d)return null;const s=d.axis==='y'?[0,1.2]:[1.2,0];return{a:{x:d.x-s[0],y:d.y-s[1]},b:{x:d.x+s[0],y:d.y+s[1]}};})()`);
 ok(D&&hit(D.a,D.b)===0&&hit(D.b,D.a)===0,'닫힌 문 너머 적은 양쪽 다 안 맞음 '+JSON.stringify(D));
 /* 새 창에서 */const helpers=h.run('[__line,__pick,__hit].map(f=>f.toString())');const g=createHarness({timeoutMs:60000});await g.boot();await g.run("newGame('seoha')");g.run(SKIP);g.run("for(const k of Object.keys(regionById))progress.STORY[k]=true;");for(const z of ['dist00','u202']){await g.run(`enterRegion('${z}',null,{layer:'STORY',difficultyR63:'normal',fastTravelR63:true})`);g.run(SKIP);g.run('for(let i=0;i<3;i++)tick(1/30)');}['__line','__pick','__hit'].forEach((k,i)=>g.run(`globalThis.${k}=${helpers[i]}`));g.run(`globalThis.__fine=[];for(const c of room.exploration.floorCells)for(const u of [0,.5]){const x=c[0]+u,y=c[1]+u;if(!blocked(x,y,.45))__fine.push({x,y});}globalThis.__e=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss);__e.spawnState='active';for(const e of room.enemies)e.graceUntil=0;`);ok(g.run('zone')==='u202','조형물이 많은 지역에 들어감');
 const pairG=f=>JSON.parse(g.run(`JSON.stringify(__pick(${f}))`)),hitG=(c,b)=>+g.run(`__hit(${JSON.stringify(c)},${JSON.stringify(b)})`);
 // 의자·침대 같은 조형물 너머는 맞는다(투사체와 같게): 벽·문은 없는데 조형물이 가로막은 짝
 const P=pairG('(a,b)=>{const W=(p,q)=>{const n=Math.ceil(distance(p,q)/.05);for(let i=0;i<=n;i++)if(StoryPhase1.explorationBlocked(room.exploration,p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n,.1))return true;return false;};return !__line(a,b,.02)&&!W(a,b)&&room.exploration.worldR74.doors.every(d=>distance(d,a)>8&&distance(d,b)>8);}');ok(P&&hitG(P.a,P.b)>0,'조형물 너머 적은 맞음 '+JSON.stringify(P));
 ok(fs.readFileSync(path.join(__dirname,'../../../.github/workflows/pages.yml'),'utf8').includes('r4222-cpu-check.cjs'),'CI 에 넣음');
 console.log(bad?`R4222 실패 ${bad} / ${n}`:`R4222 통과 ${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('실패:',e);process.exit(1);});

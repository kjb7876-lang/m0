// R1788 계산 검사 ④: 잔상(엔진 'ghost')은 그 잔상을 남기는 영웅의 그림이다.
//  사용자 말: "슬레이어영웅이 무한생존에서 공격및 스킬사용시 2디영웅이미지 이상하게나오는버그". 전수조사로 본 것: 슬레이어로 플레이할 때 배치한 윤서하가 '시간 붕괴'(R949)를 쓰면,
//  윤서하 양옆에 윤서하가 아니라 슬레이어의 옛 2D 그림이 흐리게 떴다(환도로 플레이하면 환도, 네온이면 네온). 조종 영웅은 멀리 있는데 엉뚱한 자리에 제 2D 그림이 나오는 것이다.
//  까닭: 엔진의 fx('ghost') 는 넘겨받은 그림을 버리고 '그 순간의 player' 그림으로 바꾼다. R949 는 tick 끝에서(배치 몸이 player 자리에 끼워져 있지 않을 때) 잔상을 남겼다.
//   ① 누구로 플레이하든 배치한 윤서하의 잔상은 윤서하 그림·윤서하 자세·윤서하 자리이고, 주인 표시(r720Hero)도 윤서하다   ② 잔상을 남기는 동안에도 겨눔·이동·조종 영웅은 그대로다(중간에 오류가 나도)
//   ③ 조종하는 윤서하·배치 규칙이 없는 이야기 모드·중간에 치운 윤서하·끈 상태는 전과 같다   ④ 조종 영웅 자신의 잔상(순간이동)은 제 그림 그대로다
//  진짜 파일(hero-defense-r720·seoha-epoch-r949)과 엔진의 잔상 줄(index.html 에서 그대로 오려 옴)로 돌린다. 화면은 브라우저로 따로 본다.
const {field,GHOST,T8,TAG}=require('./field.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
ok('엔진의 잔상 줄: 넘긴 그림을 버리고 그 순간의 player 그림으로 바꾼다',/type==='ghost'&&player/.test(GHOST)&&/nativeHeroFrame5\(player\.hero,state,direction\)/.test(GHOST));
const near=(m,o,r)=>Math.hypot(m.e.x-o.x,m.e.y-o.y)<=r;
const heroesOf=L=>[...new Set(L.map(m=>m.frame?.hero??'그림 없음'))],marks=L=>[...new Set(L.map(m=>m.e.r720Hero??'-'))];

// ── ① 누구로 플레이하든, 배치한 윤서하의 잔상은 윤서하다 ──
for(const main of Object.keys(T8).filter(k=>k!=='seoha')){const F=field(main,['seoha']).foe();F.E.qaForce('collapse');F.run(8);const L=F.made;
 ok(`① ${main} 로 플레이 · 배치한 윤서하의 시간 붕괴: 잔상 그림은 모두 윤서하`,F.placed[0]&&F.E.inspect().stats.procs.collapse===1&&L.length>=20&&heroesOf(L).join()==='seoha',{잔상:L.length,그림:heroesOf(L)});
 ok(`① ${main} · 주인 표시는 윤서하, 자리는 윤서하 둘레 한 칸 안`,L.length>=20&&marks(L).join()==='seoha'&&!!F.her&&L.every(m=>near(m,F.her,1.01)),{표시:marks(L)});
 ok(`① ${main} · 화면에 그려지는 것도 윤서하, 한 번에 여섯 장까지`,F.painted.length>0&&F.painted.every(p=>p.hero==='seoha'&&p.alpha<=.32)&&F.E.inspect().stats.ghostPeak<=6,{그린것:[...new Set(F.painted.map(p=>p.hero))],최대:F.E.inspect().stats.ghostPeak});
 ok(`① ${main} · 걸음마다 조종 영웅으로 되돌아오고 오류가 없다`,F.back&&F.errs()===0,F.errs());}
{const F=field('slayer',['gunner','seoha','hunter']).foe();F.E.qaForce('collapse');F.run(8);ok('① 여럿을 배치해도 윤서하의 잔상만 윤서하(다른 배치 영웅 그림으로 새지 않음)',F.placed.every(Boolean)&&F.made.length>=20&&heroesOf(F.made).join()==='seoha'&&marks(F.made).join()==='seoha',{그림:heroesOf(F.made),표시:marks(F.made)});}

// ── ① 자세와 방향도 윤서하 것 ──
{const F=field('slayer',['seoha']).foe();F.E.qaForce('collapse');/* 조종 슬레이어는 내내 뒤를 보고 돌진 중 */F.run(8,()=>{F.me.dashAnim=.2;F.me.skillAnim=.2;F.me.direction='back';});const S=[...new Set(F.made.map(m=>m.frame?.state))],Dn=[...new Set(F.made.map(m=>m.frame?.dir))];
 ok('① 조종 영웅이 돌진·스킬 중이어도 윤서하의 잔상은 윤서하의 자세(돌진 그림이 아님)',F.made.length>=20&&!S.includes('dash'),S);ok('① 방향도 윤서하가 보는 쪽(조종 영웅은 뒤를 봄)',F.made.length>=20&&!Dn.includes('back')&&Dn.every(d=>d==='left'||d==='right'),Dn);}
{const F=field('slayer',['seoha']).foe();F.E.qaForce('collapse');F.run(2);const k=F.made.length,on=(s,v)=>{F.her[s]=v;};F.run(1,()=>{on('attackAnim',0);on('skillAnim',.3);});const L=F.made.slice(k);ok('① 윤서하가 스킬을 쓰는 동안의 잔상은 스킬 자세',L.length>=4&&L.every(m=>m.frame.state==='skill'&&m.frame.hero==='seoha'),L.map(m=>m.frame).slice(0,3));}

// ── ② 잔상을 남기는 동안 조종 영웅의 겨눔·이동 명령은 그대로 ──
{const F=field('slayer',['seoha']).foe();F.E.qaForce('collapse');const tg={id:'내 표적'},cm={id:'내 명령'},rt=[1,2];F.run(6,()=>{F.C.target=tg;F.C.command=cm;F.C.route=rt;});ok('② 조종 영웅의 겨눔·명령·길이 바뀌지 않는다',F.made.length>=20&&F.C.target===tg&&F.C.command===cm&&F.C.route===rt);}
{const F=field('slayer',['seoha']).foe();F.E.qaForce('collapse');F.run(1);const k=F.made.length;F.C.boom=true;let threw=null;try{F.run(1);}catch(e){threw=String(e);}F.C.boom=false;const mid=F.C.player===F.me&&(F.C[TAG]??null)===null;F.run(3);const L=F.made.slice(k);
 ok('② 그림을 고르다 오류가 나도 조종 영웅으로 되돌아오고 게임은 이어진다',threw===null&&mid&&F.back,{threw,mid,back:F.back});ok('② 오류가 그치면 다시 윤서하의 잔상이 남는다',L.length>=8&&heroesOf(L).join()==='seoha',heroesOf(L));}

// ── ③ 전과 같아야 하는 것 ──
{const F=field('seoha',['slayer']).foe();F.E.qaForce('collapse');F.C.player=F.me;F.run(.1);F.C.hitEnemy(F.C.room.enemies[0],10,{kind:'basic',sourceHero:'seoha'});F.run(8);
 ok('③ 윤서하로 플레이할 때(배치 슬레이어 있음): 잔상은 윤서하, 주인 표시 없음(조종 영웅 것)',F.E.inspect().stats.procs.collapse===1&&F.made.length>=20&&heroesOf(F.made).join()==='seoha'&&marks(F.made).join()==='-',{잔상:F.made.length,그림:heroesOf(F.made),표시:marks(F.made)});
 ok('③ 윤서하로 플레이할 때 잔상은 제 둘레 한 칸 안',F.made.every(m=>near(m,F.me,1.01)));}
{const F=field('seoha',[],{camp:false}).foe(50,53);F.E.qaForce('collapse');F.C.hitEnemy(F.C.room.enemies[0],10,{kind:'basic',sourceHero:'seoha'});F.run(8);ok('③ 배치 규칙이 없는 이야기 모드에서도 전과 같다',!F.D&&F.made.length>=20&&heroesOf(F.made).join()==='seoha'&&marks(F.made).join()==='-'&&F.errs()===0,{잔상:F.made.length,그림:heroesOf(F.made)});
 F.me.direction='front';F.me.attackAnim=0;const s=new Set(F.made.map(m=>m.frame.dir));ok('③ 이야기 모드의 잔상 방향은 조종하는 윤서하의 방향',s.size===1&&s.has('back'),[...s]);}
{const F=field('slayer',['seoha']).foe();F.E.qaForce('collapse');F.run(2);const st=F.D.inspect().state||F.D.state?.(),k=F.made.length;let gone=false;for(const f of ['sell','recall','remove','retire'])if(!gone&&typeof F.D[f]==='function'){try{const r=F.D[f](0);gone=!!(r&&r.ok!==false)&&!F.D.has('seoha');}catch(_){}}
 if(!gone){F.D.reset?.();gone=!F.D.has('seoha');}F.run(5);const L=F.made.slice(k);ok('③ 시간 붕괴 도중 윤서하를 치워도 멈추지 않고, 남는 잔상이 있더라도 조종 영웅 그림은 아니다',gone&&F.back&&F.errs()===0&&heroesOf(L).every(h=>h==='seoha'),{gone,그림:heroesOf(L),오류:F.errs(),방법:Object.keys(F.D).join().slice(0,160)});}
{const F=field('slayer',['seoha']).foe();F.C.localStorage.setItem('storyworld.r949.epoch','{"on":false}');F.run(1.2);F.E.qaForce('collapse');F.run(4);ok('③ 꺼 두면 잔상이 없다',F.made.length===0,F.made.length);}

// ── ④ 조종 영웅 자신의 잔상은 제 그림 그대로 ──
for(const main of ['slayer','hwando','neon']){const F=field(main,['seoha']).foe();F.E.qaForce('collapse');F.run(1);const k=F.made.length;F.me.dashAnim=.26;F.me.direction='left';F.C.fx('ghost',F.me.x,F.me.y,{asset:F.C.heroArt[main].dash.left,life:.45,size:1});const m=F.made[k];
 ok(`④ ${main} 의 순간이동 잔상은 ${main} 그림·제 방향, 주인 표시 없음`,m.frame.hero===main&&m.frame.state==='dash'&&m.frame.dir==='left'&&(F.run(.1),m.e.r720Hero===undefined),m.frame);}
{const F=field('slayer',['seoha']);const e=(F.C.fx('spark',1,1,{asset:'assets/heroes/slayer/x.webp'}),F.C.effects.at(-1));ok('④ 잔상이 아닌 이펙트에는 손대지 않는다',e.type==='spark'&&e.heroNativeGhost5===undefined&&e.r720Hero===undefined);}

console.log(bad?`R1788 ghost: ${bad}/${n} FAILED`:`R1788 ghost: ${n} PASSED`);process.exit(bad?1:0);

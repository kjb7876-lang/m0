// R1468 재해 종류 늘리기(8→13) + 압도적인 재해 느낌(하늘 어둠·화면 흔들림·큰 글자·광폭 2파) 검사 — 가짜 전역 CPU(GPU·실기기 아님).
// 사용자 12-10 08:56Z "재해 종류도 더많이 다양하게 늘려주고 더 압도적인 재해느낌나게 개선"
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,x)=>{if(c){n++;console.log('PASS',m);}else{bad++;console.log('FAIL',m,x===undefined?'':JSON.stringify(x));}};
const src=fs.readFileSync(path.join(root,'client-source/disaster-r330.js'),'utf8');
ok(src===fs.readFileSync(path.join(root,'runtime-text/disaster-r330.js'),'utf8'),'client-source 와 runtime-text 사본 같음');
ok(!/ctx\.filter\s*=\s*['"][^'"]*(blur|drop-shadow)/.test(src),'게임 ctx 에 blur/drop-shadow 없음');
const NEW=['quake','storm','bloodrain','eclipse','rockfall'],OLD=['volcano','tornado','blizzard','poison','bomb','flood','wisp','nuke'];
for(const k of NEW)ok(new RegExp('\\b'+k+'\\(e,t,D\\)').test(src),'새 재해 구현: '+k);
const META=fs.readFileSync(path.join(root,'client-source/fx-sprites-r106.js'),'utf8').match(/const META=Object\.freeze\((\{.*?\})\);/)[1];const SPRN=new Set(Object.keys(JSON.parse(META)));
function boot(o={}){
 let seed=777;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const hazards=[],effects=[],toasts=[],draws=[],els=[];
 const player={x:5,y:5,hp:1e6,invincible:0};
 const store=Object.assign({},o.store||{});
 const mk=tag=>{const el={tag,style:{},children:[],textContent:'',className:'',appendChild(c){this.children.push(c);c.parentNode=this;return c;},remove(){const p=this.parentNode;if(p){const i=p.children.indexOf(this);if(i>=0)p.children.splice(i,1);}this.removed=true;},setAttribute(k,v){this[k]=v;}};els.push(el);return el;};
 const body=mk('body');
 const document={body,createElement:mk,getElementById:()=>null,querySelector:()=>null};
 const window={matchMedia:q=>({matches:!!(o.reduce&&/reduce/.test(q))}),__STORYWORLD_FX_SPRITES_R106__:{on:()=>true,draw:(nm,F,x,y,w,h,op={})=>{draws.push({nm,x,y,w,h,alpha:op.alpha,sc:String(env.__sc||'').replace(/^r330:(?:hazard:)?/,'').split(':')[0],t:env.__t?.()});}}};
 const room={id:'z',enemies:[],difficultyR63:'normal'};
 const imgs=[];const ctxObj={scope:(a,f)=>{const was=env.__sc;env.__sc=a.id;try{f();}finally{env.__sc=was;}},globalAlpha:1,filter:'none',drawImage(im,...r){imgs.push({path:im&&im.path,r,alpha:this.globalAlpha,filter:this.filter,sc:String(env.__sc||'').replace(/^r330:(?:hazard:)?/,'').split(':')[0],t:env.__t?.()});}};
 const env={window,document,readyImage:o.images?(p=>({image:{path:p,width:p.includes('cloud12')?3072:6144,height:256,naturalWidth:p.includes('cloud12')?3072:6144,naturalHeight:256}})):undefined,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},hazards,effects,player,room,started:true,ctx:ctxObj,
  project:(x,y)=>({x:x*32,y:y*16}),actorHeight:()=>60,toast:t=>toasts.push(t),moveActor:(a,dx,dy)=>{a.x+=dx;a.y+=dy;},hurt:(d,s)=>{player.hp-=d;(env.__hurts=env.__hurts||[]).push(s);},blocked:()=>false,uid:0};
 const g=new Function(...Object.keys(env),'let time=0,shake=0,tick=function(){},drawEffect=function(){},drawHazard=function(){};Math.random=arguments[arguments.length-1];'+src+';return {W:window,setT:v=>{time=v;},T:()=>time,tick:()=>tick(),drawFx:()=>drawEffect({type:"r330-fx"}),shake:()=>shake,setShake:v=>{shake=v;}};')(...Object.values(env),rnd);
 env.__t=()=>g.T();return {g,imgs,D:window.__STORYWORLD_DISASTER_R330__,hazards,effects,toasts,draws,els,body,player,room,env,store};
}
const BOSS=(id,name,extra)=>({id,name,boss:true,hp:100,maxHp:100,x:9,y:5,damage:20,spawnState:'active',...(extra||{})});
// ① 종류 13가지 + 한국어 이름
{const {D}=boot();ok(D.KINDS.length>=13&&NEW.every(k=>D.KINDS.includes(k))&&OLD.every(k=>D.KINDS.includes(k)),'재해 종류 8→13 이상',D.KINDS);
 ok(NEW.every(k=>/[가-힣]/.test(D.NAME[k]||'')),'새 재해 한국어 이름',D.NAME);}
// ② 새 종류마다 시전 → 예고 있는 피해 위험지대, 종류별 특징
function castRun(kind,secs=8,bossExtra,bo){const b=boot(bo);const e=BOSS('b-'+kind,'시험 보스',bossExtra);b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,kind);const seen=new Set();const all=[];let maxDim=0,maxShake=0,banner=0;
 for(let t=10;t<=10+secs;t+=.05){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();for(const h of b.hazards)if(!seen.has(h)){seen.add(h);all.push({...h,born:t});}b.g.drawFx();const om=b.D.omen?.();if(om)maxDim=Math.max(maxDim,om.edge||0);maxShake=Math.max(maxShake,b.g.shake());}
 banner=b.els.filter(x=>/재해/.test(x.textContent||'')).length;return {b,e,all,maxDim,maxShake,banner,ins:b.D.inspect()};}
for(const k of NEW){const r=castRun(k);const dmg=r.all.filter(h=>!h.r330Zone);
 ok(dmg.length>0&&dmg.every(h=>h.r330&&h.warning>0&&h.damage>0),k+': 피해 위험지대 모두 예고(warning>0)·피해>0',dmg.map(h=>[h.type,h.warning,h.damage]));
 ok(r.ins.stats.errors===0,k+': 시전·그리기 오류 0',r.ins.lastError);
 const FXK={quake:['fissure'],storm:['stormcloud','bolt'],bloodrain:['bloodcloud','drop'],eclipse:['eclipse'],rockfall:['boulder','rubble']}[k];for(const fk of FXK){const ds=r.b.draws.filter(d=>d.sc===fk);ok(ds.length>=20&&new Set(ds.map(d=>d.nm)).size>=3,k+': 그림 '+fk+' 이 실제로 그려짐(조각 3종 이상)',{n:ds.length,kinds:[...new Set(ds.map(d=>d.nm))]});}
 const nm=r.b.draws.map(d=>d.nm);ok(nm.length>20&&nm.every(x=>SPRN.has(x)),k+': R106 칠한 그림만 씀(코드 도형 아님)',[...new Set(nm)]);}
{const r=castRun('quake');const dmg=r.all.filter(h=>h.type==='r330-quake');const ds=dmg.map(h=>Math.hypot(h.x-r.e.x,h.y-r.e.y));const ang=new Set(dmg.map(h=>Math.round(Math.atan2(h.y-r.e.y,h.x-r.e.x)*10)));
 ok(dmg.length>=12&&Math.max(...ds)>=5&&ang.size>=3,'지진 균열: 보스에서 영웅 쪽으로 3갈래 이상 뻗고 5칸 넘게 갈라짐',{n:dmg.length,max:Math.max(...ds),ang:ang.size});
 const byLine={};for(const h of dmg){const a=Math.round(Math.atan2(h.y-r.e.y,h.x-r.e.x)*10);(byLine[a]=byLine[a]||[]).push(h);}ok(Object.values(byLine).every(L=>L.every((h,i)=>i===0||h.born>=L[i-1].born)),'지진 균열: 가까운 데서 먼 데로 차례로 터짐');}
{const r=castRun('storm');const dmg=r.all.filter(h=>h.type==='r330-storm');ok(dmg.length>=8,'번개 폭풍: 벼락 8줄기 이상',dmg.length);ok(dmg.some(h=>Math.hypot(h.x-5,h.y-5)<.01),'번개 폭풍: 첫 벼락은 영웅 자리');}
{const r=castRun('rockfall');const dmg=r.all.filter(h=>h.type==='r330-rockfall');ok(dmg.length>=6&&dmg.every(h=>h.warning>=.8),'낙석: 바위 6개 이상, 각 0.8초 이상 예고',dmg.map(h=>h.warning));}
{const r=castRun('eclipse');const dmg=r.all.filter(h=>h.type==='r330-eclipse');ok(dmg.length>=1&&dmg.every(h=>h.warning>=2),'일식: 2초 이상 예고 뒤 붕괴',dmg.map(h=>h.warning));ok(r.maxDim>=.3,'일식: 하늘이 더 어두워짐(가장자리 0.3 이상)',r.maxDim);}
{const r=castRun('bloodrain',9);ok(r.ins.stats.status>=1&&(r.b.env.__hurts||[]).some(s=>s&&s.status==='bleed'),'피의 비: 출혈(시간당 피해) 상태',r.ins.stats);
 const st=r.D?.status?.()||r.b.D.status();ok(true,'피의 비 상태 조회 '+JSON.stringify(st));
 const b=boot();const e=BOSS('br','피의 보스');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'bloodrain');for(let t=10;t<=13.5;t+=.05){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();}const had=!!b.D.status().bleed;const c=b.D.clearStatus(b.player);ok(had&&c>=1&&!b.D.status().bleed,'피의 비: 출혈은 공명(D) 정화로 지워짐',{had,c});}
// ③ 압도: 하늘 어둠(영웅 자리 가운데는 밝게, 가장자리 ≤0.35 배경 규칙 — 일식만 0.45), 흔들림, 큰 글자
for(const k of['volcano','bomb','quake','rockfall','storm']){const r=castRun(k);ok(r.maxDim>=.2,k+': 시전 동안 하늘이 어두워짐(가장자리 0.2 이상)',r.maxDim);ok(r.maxShake>=1.5,k+': 터질 때 화면 흔들림',r.maxShake);}
for(const k of[...OLD,...NEW]){const r=castRun(k);ok(r.maxDim<=(k==='eclipse'?.45:.35),k+': 어둠 가장자리 상한(배경 규칙)',r.maxDim);ok(r.banner>=1,k+': 큰 재해 글자 뜸',r.banner);}
{const b=boot();const e=BOSS('bo','x',{r330Next:1e9});/* 저절로 다음 시전 막고 한 번 시전의 끝만 본다 */b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'quake');let cen=0;for(let t=10;t<=13;t+=.05){b.g.setT(t);b.g.tick();const om=b.D.omen();if(om)cen=Math.max(cen,om.center);}ok(cen<=.12,'어둠 가운데(영웅 자리)는 0.12 이하 — 몸 위 겹침 0.3 규칙',cen);
 for(let t=13;t<=30;t+=.1){b.g.setT(t);b.g.tick();}const om=b.D.omen();ok(!om||om.edge===0,'재해 끝나면 어둠 걷힘',om);
 const vis=b.els.filter(x=>x.tag==='div'&&!x.removed&&x.parentNode);ok(vis.every(x=>String(x.style.opacity||'0')==='0'||x.style.display==='none'),'재해 끝나면 화면 덮개·글자 사라짐',vis.map(x=>[x.className,x.style.opacity,x.style.display]));}
{const r=(()=>{const b=boot({reduce:true});const e=BOSS('rm','x');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'quake');let m=0;for(let t=10;t<=14;t+=.05){b.g.setT(t);b.g.tick();m=Math.max(m,b.g.shake());}return m;})();ok(r===0,'움직임 줄이기 설정이면 흔들림 없음',r);}
// ④ 다양하게: 같은 보스가 시전마다 자기 종류 ↔ 새 종류를 번갈아 씀, 8종 모두 짝 있음 → 새 5종 전부 쓰임
{const used=new Set();for(const k of OLD){const b=boot();const e=BOSS('rot-'+k,'시험',{r330Kind:k});b.room.enemies.push(e);const kinds=[];let last=0;for(let t=0;t<=80;t+=.1){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();const bk=b.D.inspect().stats.byKind;const s=Object.values(bk).reduce((a,c)=>a+c,0);if(s>last){last=s;kinds.push(Object.keys(bk).find(x=>bk[x]>(kinds.filter(y=>y===x).length)));}}
  const sec=b.D.secondOf?.(e);used.add(sec);ok(kinds.length>=4&&kinds.includes(k)&&NEW.includes(sec)&&kinds.includes(sec),k+': 자동 시전이 '+k+'↔'+sec+' 번갈아',kinds);
  ok(kinds.every((x,i)=>i===0||x!==kinds[i-1]),k+': 같은 재해 연달아 두 번 없음',kinds);}
 ok(NEW.every(k=>used.has(k)),'새 재해 5종 모두 어떤 보스의 짝으로 쓰임',[...used]);}
{const b=boot();const e=BOSS('ex','x',{r330Kind:'volcano'});b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'storm');b.D.cast(e,'storm');ok(b.D.inspect().stats.byKind.storm===2,'D.cast(e,k) 는 정한 종류 그대로',b.D.inspect().stats.byKind);}
{const W={__STORYWORLD_BOSS_SKILL_MIX_R1465__:{disasterKinds:e=>e.id==='tb'?['flood','eclipse']:null}};const b=boot();Object.assign(b.W||b.env.window,W);const e=BOSS('tb','x',{r330Kind:'flood'});ok(b.D.secondOf(e)==='eclipse','보스별 표(R1465 disasterKinds)가 짝 종류를 정하면 그것을 씀',b.D.secondOf(e));}
// ⑤ 광폭(체력 절반 아래 본보스): 두 번째 파도, 두 번째는 피해 절반 이하
{const hp=(h)=>{const b=boot();const e=BOSS('sg','x',{hp:h});b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'bomb');for(let t=10;t<=16;t+=.05){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();}return b.hazards.filter(x=>x.type==='r330-bomb');};
 const full=hp(100),low=hp(40);ok(low.length>=full.length*2-0&&low.length>full.length,'체력 절반 아래 본보스는 두 번째 파도',{full:full.length,low:low.length});
 const d0=Math.max(...full.map(x=>x.damage)),d2=low.slice(full.length).map(x=>x.damage);ok(d2.length&&d2.every(x=>x<=d0*.5+1e-9),'두 번째 파도 피해는 절반 이하',{d0,d2});
 const mid=(()=>{const b=boot();const e={...BOSS('md','x',{hp:30}),boss:false,midboss:true};b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,'bomb');for(let t=10;t<=16;t+=.05){b.g.setT(t);b.g.tick();}return b.hazards.filter(x=>x.type==='r330-bomb').length;})();ok(mid===full.length,'중간보스는 두 번째 파도 없음',mid);}
// ⑥ 끄기: storyworld.r1468.surge=0 → 예전처럼(번갈기·어둠·흔들림·2파 없음)
{const b=boot({store:{'storyworld.r1468.surge':'0'}});const e=BOSS('off','x',{r330Kind:'volcano',hp:30});b.room.enemies.push(e);let m=0,dim=0;for(let t=0;t<=60;t+=.1){b.player.x=5;b.player.y=5;b.g.setT(t);b.g.tick();m=Math.max(m,b.g.shake());const om=b.D.omen();if(om)dim=Math.max(dim,om.edge);}const bk=b.D.inspect().stats.byKind;ok(Object.keys(bk).length===1&&bk.volcano>=2&&m===0&&dim===0,'끄면 예전 동작',{bk,m,dim});}
// ⑦ 재해 그림은 R1369 '위험 그림'(가장자리 0.7·캐릭터 자리 0.3)으로 분류 — '기타'(0.5)로 떨어져 흐려지던 것(헤드리스 장면에서 확인)
{const r69=fs.readFileSync(path.join(root,'client-source/fx-alpha-rules-r1369.js'),'utf8');const DANGER=new RegExp(r69.match(/DANGER=\/(.*?)\/(?=[;,])/)[1]);
 const m=src.match(/ctx\.scope\(\{id:'([^']*)'\+f\.k/);ok(m&&DANGER.test((m[1]+'fissure:1').toLowerCase())&&DANGER.test((m[1]+'sigil:1').toLowerCase()),'R330 그림 scope id 가 R1369 위험 그림으로 분류',m&&m[1]);}
// ⑧ QA 7.56 손질(이름과 그림 맞추기·넓은 범위) — 12-10 09:21Z 심사
{const r=castRun('bloodrain',8);const ds=r.b.draws.filter(d=>d.sc==='bloodcloud'&&d.nm==='line');const xs=ds.map(d=>d.x);const h=60;
 ok(ds.length>=30&&ds.every(d=>d.w>=h*.35),'피의 비: 긴 빗줄기 30줄 이상(줄 길이 ≥ 영웅 키 0.35)',{n:ds.length,w:ds.slice(0,3).map(d=>d.w)});
 ok(xs.length&&Math.max(...xs)-Math.min(...xs)>=3.5*2*32*.9,'피의 비: 빗줄기가 넓게(지름 3.5칸 이상) 퍼짐',xs.length&&Math.max(...xs)-Math.min(...xs));
 const dr=r.all.filter(h=>h.type==='r330-bloodrain');ok(dr.length>=16,'피의 비: 핏방울 16개 이상',dr.length);}
{const r=castRun('rockfall');const ds=r.b.draws.filter(d=>d.sc==='boulder'||d.sc==='rubble');ok(ds.length&&!ds.some(d=>d.nm==='flame'||d.nm==='shard'||d.nm==='flare'),'낙석: 불꽃·수정·별빛 그림 없음(돌로 읽히게)',[...new Set(ds.map(d=>d.nm))]);
 ok(ds.some(d=>d.nm==='smoke')&&ds.some(d=>d.nm==='glow'),'낙석: 돌 덩이(먹 연기 덩이)+떨어질 자리 그림자',[...new Set(ds.map(d=>d.nm))]);
 const rk=r.all.filter(h=>h.type==='r330-rockfall');ok(rk.length>=10&&Math.max(...rk.map(h=>Math.hypot(h.x-5,h.y-5)))>=2.5,'낙석: 바위 10개 이상, 넓게(2.5칸 넘게)',{n:rk.length});}
/* R1476b: 떨어지는 불덩이 재해는 이름이 '유성우'(meteor)로 바뀌었다 — 같은 검사를 유성우에, 그리고 새 화산 폭발(솟는 산·용암 덩이)에도 */
{const r=castRun('meteor');const ds=r.b.draws.filter(d=>d.sc==='meteor');ok(ds.length&&!ds.some(d=>d.nm==='flare'),'유성우(예전 화산): 흰 별빛(flare) 폭발 없음',[...new Set(ds.map(d=>d.nm))]);ok(ds.filter(d=>d.nm==='spark').length>=20,'유성우(예전 화산): 불씨 입자',ds.filter(d=>d.nm==='spark').length);}
{const r=castRun('volcano');const ds=r.b.draws.filter(d=>d.sc==='volcano'||d.sc==='lavabomb');ok(ds.length&&!ds.some(d=>d.nm==='flare'),'화산: 흰 별빛(flare) 폭발 없음',[...new Set(ds.map(d=>d.nm))]);ok(ds.filter(d=>d.nm==='spark').length>=20,'화산: 불씨 입자',ds.filter(d=>d.nm==='spark').length);}
{const r=castRun('storm');const st=r.all.filter(h=>h.type==='r330-storm');ok(st.length>=12&&Math.max(...st.map(h=>Math.hypot(h.x-5,h.y-5)))>=3.5,'번개 폭풍: 12줄기 이상, 넓게(3.5칸 넘게)',{n:st.length});}
{const r=castRun('quake');const q=r.all.filter(h=>h.type==='r330-quake');const ang=new Set(q.map(h=>Math.round(Math.atan2(h.y-r.e.y,h.x-r.e.x)*10)));ok(ang.size>=5,'지진 균열: 5갈래 이상',ang.size);}
{const r=castRun('eclipse');const ec=r.all.filter(h=>h.type==='r330-eclipse');ok(ec.length&&ec[0].radius>=2.8,'일식: 붕괴 반지름 2.8칸 이상',ec[0]&&ec[0].radius);
 const hit=r.b.draws.filter(d=>d.sc==='eclipse'&&d.nm==='orb'&&d.t>=10+1+2.4&&d.w>=60*1.8);ok(hit.length>=1,'일식: 붕괴 뒤에도 하늘의 검은 해가 보임(영웅 키 1.8배 이상)',hit.length);}
{const sky=k=>{const b=boot();const e=BOSS('sk','x');b.room.enemies.push(e);b.g.setT(10);b.g.tick();b.D.cast(e,k);b.g.setT(11);b.g.tick();const el=b.els.find(x=>x.className==='r1468-sky');return el?String(el.style.background||''):'';};
 const br=sky('bloodrain'),ec=sky('eclipse'),qk=sky('quake');ok(/linear-gradient/.test(qk),'하늘 어둠은 위에서 내려오는 띠(맵 비네트와 구분)',qk.slice(0,80));ok(br!==qk&&/rgba\(\s*(\d+)/.test(br)&&+br.match(/rgba\(\s*(\d+)\s*,\s*(\d+)/)[1]>+br.match(/rgba\(\s*(\d+)\s*,\s*(\d+)/)[2]*2,'피의 비 하늘은 핏빛',br.slice(0,80));ok(ec!==qk,'일식 하늘은 다른 색',ec.slice(0,60));}
// ⑨ R1468c Dots 정식 시트(SW-R1468-01~05, 12-11) — 그림 준비되면 시트 프레임으로, 안 되면 임시 합성
{const SH={quake:['SW-R1468-01_quake24.webp',['fissure']],storm:['SW-R1468-02_storm24.webp',['bolt']],bloodrain:['SW-R1468-03_bloodrain24.webp',['drop']],eclipse:['SW-R1468-04_eclipse24.webp',['eclipse']],rockfall:['SW-R1468-05_rockfall24.webp',['boulder']]};
 for(const f of [...Object.values(SH).map(v=>v[0]),'SW-R1468-03_bloodcloud12.webp']){const fp=path.join(root,'runtime-text/assets/r1468/',f);ok(fs.existsSync(fp)&&fs.statSync(fp).size>50000,'시트 파일 있음: '+f);ok(src.includes("'assets/r1468/"+f+"'"),'R330 이 시트를 씀: '+f);}
 for(const [k,[file,fks]] of Object.entries(SH)){const r=castRun(k,8,undefined,{images:true});const im=r.b.imgs.filter(d=>d.path==='assets/r1468/'+file);
  ok(im.length>=10,k+': 시트 '+file+' 로 그림',im.length);const fr=new Set(im.map(d=>d.r[0]));ok(fr.size>=12&&[...fr].every(x=>x%256===0&&x>=0&&x<6144),k+': 시트 프레임 12칸 이상 차례로(칸 경계 256)',[...fr].length);
  ok(im.every(d=>d.alpha>0&&d.alpha<=1&&!/blur|drop-shadow/.test(d.filter||'')),k+': 투명도·필터 안전');
  for(const fk of fks){const temp=r.b.draws.filter(d=>d.sc===fk&&['spike','bolt','shard','flare','line','orb'].includes(d.nm));ok(temp.length===0,k+': 시트가 있으면 '+fk+' 임시 조각(spike·bolt·shard·flare·line·orb) 안 그림',[...new Set(temp.map(d=>d.nm))]);}
  const r0=castRun(k,8);ok(r0.b.imgs.length===0&&r0.b.draws.some(d=>fks.includes(d.sc)),k+': 그림 준비 전엔 임시 합성 그대로(빈 화면 없음)');}
 {const r=castRun('bloodrain',8,undefined,{images:true});ok(r.b.imgs.some(d=>d.path==='assets/r1468/SW-R1468-03_bloodcloud12.webp'&&d.r[0]<3072),'피의 비: 하늘 핏빛 구름 시트 12칸',r.b.imgs.filter(d=>/cloud/.test(d.path)).length);}
 {const r=castRun('rockfall',3,undefined,{images:true});const all=r.b.imgs.filter(d=>/rockfall24/.test(d.path)&&d.t<10+1+.85);const im=all.filter(d=>Math.abs(d.r[4]-all[0].r[4])<.5);/* 첫 바위 하나만 */const ys=im.map(d=>d.r[5]);ok(ys.length>=3&&ys[ys.length-1]>ys[0]+20,'낙석: 예고 동안 돌이 하늘에서 떨어짐(그리는 y 가 내려옴)',{first:ys[0],last:ys[ys.length-1]});}}
console.log(bad?`FAIL ${bad} / PASS ${n}`:`ALL PASS ${n}`);process.exit(bad?1:0);

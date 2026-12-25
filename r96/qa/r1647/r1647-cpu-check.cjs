// R1647 보스 고유 스킬 그림 다듬기 — 실제 보스 표(R1346·R1464·R1642)와 새 표를 가짜 게임(r1640/world.cjs)에 올려 확인한다. 화면 검증 아님.
//  쓰기: node r96/qa/r1647/r1647-cpu-check.cjs [이름 정규식]   그림 자체의 규칙은 sheet-motion-check.py 가 본다.
const fs=require('fs'),path=require('path');const {world,C}=require('../r1640/world.cjs');
const R=path.join(__dirname,'../..'),NEW='boss-signature-r1647.js',HAVE=fs.existsSync(path.join(R,'client-source',NEW));
let pass=0,bad=0;const only=process.argv[2]?new RegExp(process.argv[2]):null;
const ok=(n,v,x)=>{if(v)pass++;else bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':'  → '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,400)));};
const T=(n,f)=>{if(only&&!only.test(n))return;try{f();}catch(e){ok(n+' (예외)',false,String(e.stack||e.message).slice(0,300));}};
// 사몽·역행·엔딩 보스 열일곱: 이름 → [모양, 화면에 뜨는 스킬 이름]. 밸런스와 이름은 그대로여야 한다
const DREAM={'코어 아래의 검은 뿌리':['line','솟는 뿌리'],'봉합부인':['spiral','꿰매는 바늘'],'순찰자':['chase','뒤따르는 발소리'],'검은 고리':['orbit','되감는 고리'],'교주의 인장':['cross','덧찍는 도장'],
 '상대 초인':['line','진동 블레이드'],'검은 명령선':['zigzag','꺾이는 명령선'],'페르소나':['zigzag','거울 분신'],'총지배인':['wall','선택지의 벽'],'백색 손님':['ring','얼어붙은 박수'],'재판관':['rain','의사봉'],
 '종이 왕':['wall','종이 성벽'],'첫 번째 나팔':['expand','겹친 나팔 소리'],'백색 사수':['chase','철갑 저격탄'],'스토리텔러':['rain','잉크 안개'],'일곱 번째 나팔':['spiral','이름을 빠는 나팔'],'미카엘라':['spiral','조여 오는 성벽']};
// 강재헌은 새로 그린 그림보다 예전 물결 고리가 더 잘 읽혀 그대로 둔다
const KEPT=['강재헌'];
// 이야기 보스: 보스 표 이름 → 다시 그린 그림. 예전 그림은 assets/r1642/ 에 같은 이름으로 있고, 새 그림을 못 받았을 때 대신한다
const STORY={'mb-dist03':'blood-footprint','l303-boss':'sleepless-eye','u203-boss':'white-gate','kair-elite-55':'black-sundial',
 // 2차(R1648) 마흔여섯: 예전 시트가 sheet-motion-check.py 규칙에 걸린 이야기 보스 전부
 'dist00-boss':'black-root','mb-dist02':'bog-burst','mb-dist06':'black-pillar','mb-ep1a08s':'surgeon-scalpel','mb-ep1a09':'memory-syringe','mb-ep1a10':'fallen-crown',
 'mb-ep1a11':'smiling-mask','mb-ep1b02':'snail-shell','mb-ep1b03':'mirror-shards','mb-ep1b04':'kitchen-pot','mb-ep1b08':'chapel-spears','u202-mid':'riot-press',
 'u204-mid':'struck-dogtag','u206-mid':'core-cables','l305-boss':'spiked-club','l301-boss':'six-blades','mb-kair04-v31231':'sand-scythe','mb-kair09-v31231':'clock-shatter',
 'blue-executor':'blue-signal','kair-great-01':'bone-ribs','kair-great-02':'split-wall','kair-great-03':'open-hour','kair-great-05':'mercy-palm','kair-great-06':'lifted-column',
 'k103-boss':'siren-wave','h103-boss':'ego-claw','c103-boss':'gold-gate','mb-hando01':'false-compass','mb-hando02':'silver-nail','mb-hando03':'mimic-blade',
 'mb-murder01':'wrong-way-car','mb-murder02':'vacant-room-key','murder04-mid':'causal-rings','c101-mid':'chip-plinth','c103-mid':'three-faces','c104-mid':'polar-wreck',
 'c105-mid':'bio-tank','c106-mid':'machine-gavel','kair-elite-51':'noon-bell','kair-elite-52':'frozen-second','kair-elite-54':'cracked-dial','kair-elite-56':'red-hour-hand',
 'kair-elite-57':'iron-numerals','kair-elite-58':'falling-clocktower','kair-elite-59':'blood-pendulum','kair-elite-60':'fog-hands',
 // R1650: 사용자가 맘몬 지역 제한을 풀어(2026-12-24 12:32Z) 셋을 더했다. 아래 모든 검사가 이 셋에도 걸린다
 'mb-ep1b06':'sealed-ledger','b06b-boss':'coin-coil','mb-ep1b06b':'frost-thorns'};
const OLD=['boss-gimmick-data-r1640.js','boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','boss-signature-r1642.js','samong-boss-dots-r1464-data.js','samong-boss-own-r1464.js'],ALL=HAVE?[...OLD,NEW]:OLD;
const api=x=>x.w.__STORYWORLD_BOSS_IDENTITY_R1346__,row=(x,id)=>api(x).table().find(r=>r.id===id),sheet=(x,id)=>{const s=row(x,id)?.sig;return s&&api(x).sheetOf(s.sheet);},lead=s=>Math.floor(s.n*.42)/s.fps;
const mk=(files=ALL,o={})=>{const x=world({canon:true,files,...o});x.run(.2);return x;};
const ids=Object.keys(DREAM).map(n=>'sm1464:'+n),sids=Object.keys(STORY),each=(f,l=ids)=>l.map(id=>{try{return f(id)?null:id.replace('sm1464:','');}catch(e){return id.replace('sm1464:','')+' '+e.message;}}).filter(Boolean),all=[...ids,...sids];
T('사몽 보스 그림',()=>{const x=mk(),was=mk(OLD);let b;
 ok('비교할 예전 줄이 열일곱 모두 있다(검사가 비지 않음)',ids.length===17&&ids.every(id=>/^assets\/r1464\//.test(sheet(was,id)?.path||'')));
 ok('사몽·역행·엔딩 보스 열일곱 모두 새로 그린 24칸 시트를 쓴다',!(b=each(id=>{const s=sheet(x,id);return s&&/^assets\/r1647\/[a-z0-9-]+\.webp$/.test(s.path)&&s.n===24&&s.cols===6&&s.cell===256&&s.py===200&&s.tail===12;})).length,b);
 ok('그림 파일이 저장소에 있다',!(b=each(id=>/r1647/.test(sheet(x,id).path)&&fs.existsSync(path.join(R,'runtime-text',sheet(x,id).path)),all)).length,b);
 ok('보스마다 그림이 다르다',new Set(all.map(id=>sheet(x,id)?.path).filter(p=>/r1647/.test(p||''))).size===all.length);
 ok('투명도 규칙(R1369)·등불·안개 규칙이 잘못 알아듣는 낱말을 파일 이름에 쓰지 않는다',!(b=each(id=>/r1647/.test(sheet(x,id).path)&&!/orbit|guard|aura|halo|shield|veil|cloak|hurt|heal|rain|mist|lantern|shrine|candle/i.test(sheet(x,id).path),all)).length,b);
 ok('모양과 스킬 이름은 그대로다',!(b=each(id=>{const s=row(x,id).sig,[shape,label]=DREAM[id.slice(7)];return s.shape===shape&&s.label===label;})).length,b);
 ok('터짐·장판·재해·설명 글도 예전 줄 그대로다(밸런스 불변)',!(b=each(id=>{const r=row(x,id),o=row(was,id);return r.sig.why===o.sig.why&&r.burst===o.burst&&JSON.stringify(r.r411)===JSON.stringify(o.r411)&&r.disaster===o.disaster&&r.own===o.own;},all)).length,b);
 ok('터지기까지의 시간이 예전과 같다(예고가 짧아지지 않음)',!(b=each(id=>Math.abs(lead(sheet(x,id))-lead(sheet(was,id)))<1e-9,all)).length,b);
 ok('새 그림마다 예전 그림이 대신할 그림으로 걸려 있다',HAVE&&!(b=each(id=>api(x).sheetOf(sheet(x,id).alt)?.path===sheet(was,id).path,all)).length,b);
 ok('닿는 순간의 키(tall)와 배율이 적혀 있다',!(b=each(id=>{const s=sheet(x,id);return s.tall>=.8&&s.tall<=3&&s.scale>=1.2&&s.scale<=2.6;},all)).length,b);
 ok('둘레로 번지는 스킬(첫 번째 나팔)은 하나씩 걸러 솟아 설 틈을 남긴다',HAVE&&sheet(x,'sm1464:첫 번째 나팔').keep===.5);
 ok('강재헌은 예전 물결 그림을 그대로 쓴다',HAVE&&KEPT.every(n=>JSON.stringify(row(x,'sm1464:'+n))===JSON.stringify(row(was,'sm1464:'+n))&&/r1464/.test(sheet(x,'sm1464:'+n).path)));
 ok('표에 없는 줄은 건드리지 않는다',HAVE&&!(b=api(was).table().filter(r=>!all.includes(r.id)&&JSON.stringify(row(x,r.id))!==JSON.stringify(r)).map(r=>r.id)).length,b);});
T('이야기 보스 그림',()=>{const x=mk(),was=mk(OLD);let b;ok('비교할 예전 줄이 쉰셋 모두 있다',sids.length===53&&!(b=each(id=>sheet(was,id)?.path==='assets/r1642/'+STORY[id]+'.webp',sids)).length,b);
 ok('다시 그린 24칸 시트를 쓴다',!(b=each(id=>{const s=sheet(x,id);return s&&s.path==='assets/r1647/'+STORY[id]+'.webp'&&s.n===24&&s.cols===6&&s.cell===256&&s.py===200&&s.tail===12;},sids)).length,b);
 ok('모양·이름·한 번에 솟는 자리 수는 그대로다',!(b=each(id=>{const s=row(x,id).sig,o=row(was,id).sig;return s.shape===o.shape&&s.label===o.label&&sheet(x,id).keep===sheet(was,id).keep;},sids)).length,b);});
T('차례와 끄기',()=>{const x=mk();x.run(2);let b;ok('게임이 돌아도 예전 줄로 되돌아가지 않는다',!(b=each(id=>/r1647/.test(sheet(x,id)?.path||''),all)).length,b);
 const I=x.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect?.();ok('모두 걸렸고 오류가 없다',I&&I.on===true&&I.drawn===all.length&&I.missing.length===0&&I.lastError===null,I);
 const off=mk(ALL,{store:{'storyworld.r1647.signature':'{"on":false}'}});ok('끄면 예전 그림으로 돌아간다',HAVE&&!(b=each(id=>/r1464/.test(sheet(off,id)?.path||''))).length&&!(b=each(id=>/r1642/.test(sheet(off,id)?.path||''),sids)).length,b);
 const s=x.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.set?.(false);ok('끄기 스위치가 저장된다',s?.on===false&&/false/.test(x.store.get('storyworld.r1647.signature')||''),s);
 const two=mk([...ALL,...(HAVE?[NEW]:[])]);ok('두 번 불려도 그대로다',HAVE&&!(b=each(id=>/r1647/.test(sheet(two,id)?.path||'')&&/r1464/.test(api(two).sheetOf(sheet(two,id).alt)?.path||''))).length,b);});
T('빠진 짝',()=>{if(!HAVE)return ok('새 표 파일이 있다',false);const a=mk(OLD.filter(f=>!/samong/.test(f)).concat(NEW));ok('사몽 표가 없어도 멈추지 않는다',a.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect().lastError===null,a.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect());
 const b=mk([NEW]);ok('보스 표가 아예 없어도 멈추지 않는다',b.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect().lastError===null&&b.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect().drawn===0);
 const c=mk(ALL,{store:{'storyworld.r1647.signature':'망가진 값'}});ok('저장값이 망가져도 켜진 채로 돈다',c.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect().on===true&&c.w.__STORYWORLD_BOSS_SIGNATURE_R1647__?.inspect().drawn===all.length);});
T('실제로 쏘기',()=>{const go=(n,o={})=>{const x=mk(ALL,{zone:'dist00',...o}),p=x.E.player,e=x.E.mk('donor',p.x+3,p.y,{cd:99,name:n});e.r1346Id=STORY[n]?n:'sm1464:'+n;x.E.hit(e,1);api(x).cast(e);x.run(.75);x.E.drawn.length=0;x.E.draw();return x;};
 const every=[...Object.keys(DREAM),...sids];let b=[];for(const n of every){const x=go(n),d=x.E.drawn.filter(q=>/r1647/.test(q.img||''));if(!d.length)b.push(n);}ok('모두 쏘면 새 그림이 화면에 그려진다',!b.length,b);
 b=[];for(const n of every){const x=go(n,{artReady:p=>!/r1647/.test(p)}),d=x.E.drawn.filter(q=>(STORY[n]?/r1642/:/r1464/).test(q.img||''));if(!d.length)b.push(n);}ok('새 그림을 못 받았으면 예전 그림으로 그린다(보이지 않는 공격 없음)',HAVE&&!b.length,b);
 const x=mk(ALL,{zone:'dist00',artReady:p=>!/r1647/.test(p)}),e=x.E.mk('donor',x.E.player.x+3,x.E.player.y,{cd:99,name:'봉합부인'});e.r1346Id='sm1464:봉합부인';x.E.hit(e,1);const P=sheet(x,'sm1464:봉합부인').path;let first=null,cast=null;
 x.run(20,E=>{if(first===null&&E.log.some(l=>l.k==='load'&&l.p===P))first=E.time;if(api(x).inspect().casts>0){cast=E.time;return false;}return true;});ok('그림을 처음 쓰기 3초 전에는 불러 둔다',/r1647/.test(P)&&first!==null&&cast!==null&&cast-first>=3,[P,first,cast]);});
T('한 줄이 탑처럼 쌓이지 않기',()=>{const LONG=['wall','line','zigzag'],U=1.118*1.25,bad=[],few=[];let n=0;const was=mk(OLD),SH=n=>DREAM[n]?.[0]||row(was,n).sig.shape,ID=n=>DREAM[n]?'sm1464:'+n:n;for(const name of [...Object.keys(DREAM),...sids])if(LONG.includes(SH(name)))for(const [dir,dx,dy] of [['왼쪽',-2.4,2.4],['오른쪽',2.4,-2.4],['위',-2.4,-2.4],['아래',2.4,2.4],['비스듬',-3.3,.4]]){
  const x=mk(),A=api(x),p=x.E.player,e=x.E.mk('donor',p.x+dx,p.y+dy,{cd:99,name});e.r1346Id=ID(name);A.cast(e);const i=A.inspect();if(!LONG.includes(i.lastShape))continue;n++;const h=(sheet(x,ID(name)).tall||0)*U,S=i.lastSpots.map(([a,b,d])=>({sx:a-b,sy:(a+b)*.5,d}));let w=9;
  for(let j=0;j<S.length;j++)for(let k=0;k<j;k++)if(Math.abs(S[j].d-S[k].d)<.5&&Math.abs(S[j].sx-S[k].sx)<1.1)w=Math.min(w,Math.abs(S[j].sy-S[k].sy)/Math.max(.01,h));if(!(h>0)||w<.46)bad.push([name,dir,+w.toFixed(2)]);if(S.length<2)few.push([name,dir]);}
 ok('어느 쪽에 서도 함께 솟는 그림끼리 겹쳐 탑이 되지 않는다('+n+'번 시전)',n>=15&&!bad.length,bad);ok('바로 위아래에서 짧게 뻗어도 두 곳 이상 솟는다',n>=15&&!few.length,few);});
// 한쪽을 보는 그림: 보스에게서 바깥으로 뻗어야 한다(심사 권고 2026-12-24). 1 = 시트가 오른쪽을 봄, -1 = 왼쪽을 봄
const FACE={'첫 번째 나팔':1,'검은 명령선':1,'재판관':1,'백색 사수':-1,'일곱 번째 나팔':-1,'l305-boss':1,'mb-kair04-v31231':-1,'blue-executor':-1,'mb-murder01':-1,'c106-mid':-1,'kair-elite-56':1,'mb-dist03':1};
// 글자로 읽는 그림: 뒤집으면 'XII' 가 'IIX' 로 보인다(R1648 게임 화면에서 찾음)
const READ={'kair-elite-57':'로마 숫자 XII'};
T('보는 쪽',()=>{const every=[...Object.keys(DREAM),...sids],ID=n=>DREAM[n]?'sm1464:'+n:n,shoot=(n,dx,dy,t=.75)=>{const x=mk(ALL,{zone:'dist00'}),p=x.E.player,e=x.E.mk('donor',p.x+dx,p.y+dy,{cd:99,name:n});e.r1346Id=ID(n);x.E.hit(e,1);api(x).cast(e);x.run(t);x.E.drawn.length=0;x.E.draw();const U=Math.hypot(...['x','y'].map(k=>x.E.pr(e.x+1,e.y)[k]-x.E.pr(e.x,e.y)[k]))*1.25;return {x,e,U,bx:x.E.pr(e.x,e.y).x,d:x.E.drawn.filter(q=>/r1647/.test(q.img||''))};};
 let bad=[],n=0,l=0,r=0;for(const name of Object.keys(FACE))for(const [dx,dy] of [[-2.4,2.4],[2.4,-2.4],[-3.2,.6],[.6,-3.2]]){const {d,bx,U}=shoot(name,dx,dy);for(const q of d){const off=q.mid-bx;if(Math.abs(off)<U*.35){if(q.flip)bad.push([name,'바로 위아래인데 뒤집힘']);continue;}n++;off<0?l++:r++;if(q.flip!==(Math.sign(off)!==FACE[name]))bad.push([name,Math.round(off),q.flip]);}}
 ok('한쪽을 보는 그림은 보스 왼쪽에서는 왼쪽, 오른쪽에서는 오른쪽을 본다('+n+'장: 왼쪽 '+l+', 오른쪽 '+r+')',l>=20&&r>=20&&!bad.length,bad.slice(0,8));
 bad=[];n=0;for(const name of every.filter(q=>!FACE[q]))for(const [dx,dy] of [[-2.4,2.4],[2.4,-2.4]]){const {d}=shoot(name,dx,dy);n+=d.length;if(d.some(q=>q.flip))bad.push(name);}ok('나머지 그림은 뒤집지 않는다('+n+'장)',n>=80&&!bad.length,bad);
 bad=[];n=0;for(const name of Object.keys(READ))for(const [dx,dy] of [[-2.4,2.4],[2.4,-2.4],[-3.2,.6],[.6,-3.2]]){const {d}=shoot(name,dx,dy);n+=d.length;if(d.some(q=>q.flip))bad.push([name,READ[name],dx,dy]);}ok('글자로 읽는 그림은 어느 쪽에서도 뒤집지 않는다('+n+'장)',n>=4&&!bad.length,bad);
 const back=shoot('첫 번째 나팔',2.4,-2.4);ok('뒤집어 그린 뒤 붓을 제자리로 돌려놓는다',back.d.some(q=>q.flip)&&back.x.E.mx[0]===1&&back.x.E.mx[1]===0,back.x.E.mx);
 // 안쪽 고리: 보스 몸에 붙어 솟는 것은 .8 배로 작게(심사 권고), 맞는 범위는 그대로
 const {x,e,d,bx}=shoot('첫 번째 나팔',-2.4,2.4),big=Math.max(0,...d.map(q=>q.wide)),small=d.filter(q=>Math.abs(q.wide-big*.8)<.5).length,same=d.filter(q=>Math.abs(q.wide-big)<.5).length;ok('첫 번째 나팔의 안쪽 고리만 .8 배로 그린다',small>=2&&same>=2&&small+same===d.length&&sheet(x,'sm1464:첫 번째 나팔').inner===.8,[small,same,d.length]);
 {const y=mk(ALL,{zone:'dist00'}),p=y.E.player,b=y.E.mk('donor',p.x+1.5,p.y,{cd:99,name:'첫 번째 나팔'});b.r1346Id='sm1464:첫 번째 나팔';y.E.hit(b,1);let hurt=false;for(let k=0;k<12&&!hurt;k++){const a=k*Math.PI/6;p.x=b.x+Math.cos(a)*1.5+.6*Math.cos(a+1.6);p.y=b.y+Math.sin(a)*1.5+.6*Math.sin(a+1.6);y.E.log.length=0;api(y).cast(b);y.run(.75);hurt=y.E.log.some(q=>q.k==='hurt');y.run(3);p.hp=p.maxHp||100;}ok('작게 그려도 맞는 범위는 그대로다',HAVE&&hurt);}
 bad=[];for(const name of every)if((sheet(x,ID(name)).face||0)!==(FACE[name]||0))bad.push([name,sheet(x,ID(name)).face||0]);ok('표에 적힌 쪽이 그림과 같다',!bad.length,bad);});
T('배포 연결',()=>{const html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8'),at=f=>html.indexOf('src="'+f)>=0?html.indexOf('src="'+f):html.indexOf(f+'"');
 ok('화면 파일이 사몽 보스 표 다음에 새 표를 부른다',at(NEW)>0&&at(NEW)>at('samong-boss-own-r1464.js')&&at(NEW)>at('boss-signature-r1642.js'),[at(NEW),at('samong-boss-own-r1464.js')]);
 const inp=fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8'),man=new Set(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>f.path));ok('배포 목록에 새 표가 들어 있다',inp.includes(NEW)&&man.has(NEW));
 const x=mk();let b;ok('배포 목록에 새 그림이 들어 있다',!(b=each(id=>/r1647/.test(sheet(x,id).path)&&man.has(sheet(x,id).path),all)).length,b);
 const pub=fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8');ok('공개 파일 확인 목록에 새 표가 들어 있다',pub.includes(NEW));
 const yml=fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8');ok('자동 검사가 이 검사 둘을 돌린다',yml.includes('qa/r1647/r1647-cpu-check.cjs')&&yml.includes('qa/r1647/sheet-motion-check.py'));
 const same=fs.existsSync(path.join(R,'runtime-text',NEW))&&HAVE&&fs.readFileSync(path.join(R,'runtime-text',NEW),'utf8')===C(NEW);ok('배포본과 원본이 같다',same);});
console.log(`\n${pass} 통과, ${bad} 실패`);process.exit(bad?1:0);

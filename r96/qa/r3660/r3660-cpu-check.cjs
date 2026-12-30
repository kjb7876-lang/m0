'use strict';
/* R3660 이야기의 문(무한생존 동쪽 일기토) 보스도 이야기 모드와 같은 새 3D 로(사용자 2026-12-30 "이야기문보스들도 다 3d몹으로 대체해 스토리모드보스연출그대로 나오게"). Node, GPU 없음.
 * 문의 보스 29명 하나하나를 실제 모델 파일로 세워 본다: 이야기 방과 같은 모델·같은 규칙(고른 적 없으면 3D, 2D 를 고르면 2D, 느린 기기), 그 문의 보스 모델 하나만 받기, 들어가기 전에 미리 받기, 다른 문·본진은 그대로.
 * 화면의 됨됨이와 연출의 때는 여기서 못 본다(film.mjs). */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{stage,ROOT}=require('../r1590/stage.cjs');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(c||x===undefined?'':' '+JSON.stringify(x).slice(0,300)));};
const rd=f=>fs.readFileSync(path.join(ROOT,'r96/client-source',f),'utf8'),KEY='storyworld.r1396.mob3d',ON={[KEY]:'on'},OFF={[KEY]:'off'},dt=1/60,BODY='body:b1';
const WING=rd('survival-wings-r1430.js'),EAST=vm.runInNewContext(WING.match(/const EAST=Object\.freeze\((\[\[.*?\]\])\.map/)[1]).map(r=>({id:r[0],name:r[1]}));
const door=(z,name,o={})=>({id:z,layer:'STORY',enemies:[],survivalR600:{duelR1430:true,roster:{normal:[],mid:null,boss:{name,nativeId:z+'-boss'},...o}}}),base=z=>({id:z,layer:'STORY',enemies:[],survivalR600:{roster:{normal:[]}}}),story=z=>({id:z,layer:'STORY',enemies:[]});
const side=(v,sides)=>S=>{S.W.__STORYWORLD_SURVIVAL_WINGS_R1430__={duelSide:()=>v,state:()=>{if(sides==='boom')throw Error('막힘');return {run:true,sides:sides||[]};},pure:{EAST}};};
async function look(kid,room,o={}){const S=await stage({kid,room,storage:o.storage||{},tier:o.tier,webdriver:o.webdriver,old3d:o.old3d});(o.prep||side('E'))(S);const e=o.foe===false?null:S.boss({name:o.name,x:0,y:0});let first=null;
 const step=()=>{if(e)return S.draw(dt,e,{});S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});return [];};
 for(let i=0;i<(o.frames||45);i++){const l=step();if(first==null&&e&&!l.includes(BODY))first=i;await new Promise(r=>setImmediate(r));}
 const l=step(),got=Object.keys(S.log.got).map(u=>u.replace(/^\.\//,'').replace(/\?.*$/,'')).sort();return {S,e,got,first,flat:!e||l.includes(BODY),shown:!!e&&!l.includes(BODY)&&!!S.card()?.visible,err:S.api.inspect().stats.errors};}
(async()=>{
 const S0=await stage({}),GLB=S0.api.kinds;ok(EAST.length===29,'문의 보스 29명',EAST.length);
 // ① 29명 모두: 이야기 방에서 쓰는 모델을 문에서도, 그 보스 것 하나만
 const KID={};for(const b of EAST){const s=await look('fallenKnight',story(b.id),{name:b.name}),id=Object.keys(GLB).find(k=>s.S.api.live(k)?.eid==='b1'),glb=GLB[id];KID[b.id]=id;ok(!!id&&fs.existsSync(path.join(ROOT,'r96/runtime-text',glb||'x')),b.name+': 이야기 모드의 새 3D 모델이 있다',id);if(!id)continue;
  const d=await look(id,door(b.id,b.name),{name:b.name});ok(d.shown&&!d.err,b.name+': 이야기의 문에서도 고른 적 없으면 새 3D',[d.got,d.err]);ok(d.got.length===1&&d.got[0]===glb,b.name+': 그 문의 보스 모델 하나만 받는다(같은 지역의 중간보스 것은 받지 않음)',d.got);
  const f=await look(id,door(b.id,b.name),{name:b.name,storage:OFF});ok(f.flat&&!f.got.length,b.name+': 2D 를 고른 사람에게는 2D, 모델도 받지 않음',f.got);}
 // ② 들어가는 순간부터 3D: 본진에서 그 문이 열려 있는 동안 미리 받아 둔다
 {const at=(i,o={})=>[{side:'E',i,open:true,avail:true,...o},{side:'S',i:0,open:false,avail:false}];
  for(const z of ['dist00','last301','kair05','cult04']){const i=EAST.findIndex(b=>b.id===z),b=EAST[i],id=KID[z],host=base('ep1a08'),q=await look(id,host,{foe:false,frames:90,prep:side(null,at(i))});ok(q.got.length===1&&q.got[0]===GLB[id]&&!q.err,b.name+': 문이 열린 본진에서 미리 받는다',q.got);
   const S=q.S;side('E')(S);S.W.room=door(z,b.name);const e=S.boss({name:b.name});let two=0;for(let k=0;k<12;k++){if(S.draw(dt,e,{}).includes(BODY))two++;await new Promise(r=>setImmediate(r));}ok(two<=2,b.name+': 들어가자마자 3D(등장 장면이 2D 로 시작하지 않는다)',two);}
  const none=async(m,o,prep)=>{const q=await look('rootkeeper',base('ep1a08'),{foe:false,frames:90,prep,...o});ok(!q.got.length&&!q.err,'미리 받지 않음: '+m,[q.got,q.err]);};
  await none('문이 닫혀 있을 때',{},side(null,at(0,{open:false})));await none('2D 를 고른 사람',{storage:OFF},side(null,at(0)));await none('느린 기기',{tier:0},side(null,at(0)));await none('문 상태를 못 읽을 때',{},side(null,'boom'));await none('차례가 끝났을 때',{},side(null,at(-1)));await none('차례 번호가 이상할 때',{},side(null,at(99)));await none('문 정보가 비었을 때',{},side(null,[null]));await none('자동 검사 브라우저',{webdriver:true},side(null,at(0)));
  const t=await look('rootkeeper',story('ep1a08'),{foe:false,frames:90,prep:side(null,at(0))});ok(!t.got.includes(GLB.rootkeeper),'이야기 방에서는 문을 묻지 않는다',t.got);}
 // ③ 경계와 회귀
 {const b=EAST.find(q=>q.id==='last301'),k='fallenKnight',go=(room,o={})=>look(k,room,{name:b.name,...o});
  {const q=await go(door('last301',b.name),{tier:0});ok(q.flat&&!q.got.length,'느린 기기(고른 적 없음): 이야기 모드처럼 2D',q.got);const w=await go(door('last301',b.name),{tier:0,storage:ON});ok(w.shown,'느린 기기라도 직접 3D 를 고르면 3D');}
  {const q=await go(door('last301',b.name),{webdriver:true});ok(q.flat&&!q.got.length,'자동 검사 브라우저(고른 적 없음)는 예전 화면',q.got);}
  {const q=await go(door('last301',b.name),{prep:side(null)});ok(q.shown,'어느 문인지 아직 모르는 순간에도 이야기 명단이면 3D');}
  {const q=await go(door('last301',b.name),{prep:side('S')}),w=await go(door('last301',b.name,{samongKey:'S-01'}),{prep:side(null)});ok(q.flat&&!q.got.length&&w.flat&&!w.got.length,'남쪽 문(사몽)에서는 이야기 보스 모델을 받지 않는다',[q.got,w.got]);}
  {const q=await go(base('last301'));ok(q.flat&&!q.got.length,'본진 물결은 예전 그대로',q.got);}
  {const q=await go(door('last301',b.name,{boss:null}));ok(!q.err&&(q.shown||q.flat),'명단에 보스가 비어도 오류 없음',q.err);const w=await go({...door('last301',b.name),survivalR600:{duelR1430:true}});ok(!w.err,'명단이 없어도 오류 없음',w.err);}
  {const q=await go(door('ep1a08','병원 심부의 집도의'),{name:'백의 안정화 감독'});ok(q.flat,'그 문의 보스가 아닌 이름은 바꾸지 않는다');}
  {const S=await stage({kid:k,room:door('last301',b.name)});side('E')(S);const e=S.boss({name:b.name});for(let i=0;i<30;i++){S.draw(dt,e,{});await new Promise(r=>setImmediate(r));}ok(!S.draw(dt,e,{}).includes(BODY),'3D 로 싸우는 중');S.master.toggle();S.draw(dt,e,{});ok(S.draw(dt,e,{}).includes(BODY)&&S.store[KEY]==='off','싸우다 단추를 누르면 이야기 모드처럼 2D 로');S.master.toggle();for(let i=0;i<30;i++){S.draw(dt,e,{});await new Promise(r=>setImmediate(r));}ok(!S.draw(dt,e,{}).includes(BODY)&&S.store[KEY]==='on','다시 누르면 3D 로');
   ok(S.api.act(e,'greet')!=null,'등장 장면의 제 큰 동작이 문에서도 이어진다');
   S.kill(e);let seen=0;for(let i=0;i<30;i++){S.after(dt);if(S.card()?.visible)seen++;}ok(seen>=28,'쓰러짐도 3D 로 끝까지',seen);}
  {const clone=await go(door('last301',b.name),{frames:30});const S=clone.S,c=S.boss({id:'b2',name:b.name+' · 분신',r61Clone:true,r61Summon:{owner:'b1'},x:2,y:0});let l=[];for(let i=0;i<30;i++){S.W.time+=dt;S.pump();const cmd=[...S.cmds(clone.e),...S.cmds(c)];S.r.render({time:S.W.time,commands:cmd});l=S.r.commands.drawn.map(q=>q.key);await new Promise(r=>setImmediate(r));}ok(!l.includes('body:b1')&&!l.includes('body:b2'),'보스의 분신도 3D',l);}}
 // ③-2 키: 문에는 일반 몹이 없어 2D 쪽 보스 배율(R1435)이 서지 않는다(실측: 이야기보다 최대 19% 작게 섬) → 이야기에서 다 자란 키 그대로, 거기서 잰 작은 값을 기록하지 않는다
 for(const z of ['dist00','kair09','kair10','last301']){const b=EAST.find(q=>q.id===z),k=KID[z],T=rd('boss3d-beat-r2655.js').match(new RegExp('\\b'+k+':([\\d.]+)[,}]')),want=T&&+T[1];ok(want>2,b.name+': 키 표에 있음',want);
  for(const h of [130,190,250]){const S=await stage({kid:k,room:door(z,b.name),tall:true});side('E')(S);const e=S.boss({name:b.name});let lo=9,hi=0;for(let i=0;i<360;i++){S.draw(dt,e,{h,ref:h});if(i<40)await new Promise(r=>setImmediate(r));const L=S.live();if(i>60&&L?.scale>0){const t=L.scale;lo=Math.min(lo,t);hi=Math.max(hi,t);}}
   const fit=+(rd('boss3d-atelier-r1590.js')+['a','b','c','d','e'].map(x=>rd('boss3d-kinds-'+x+'.js')).join('')).match(new RegExp('\\b'+k+':\\{name:[^\\n]*?fit:([\\d.]+)'))[1];ok(Math.abs(lo*fit/want-1)<.02&&Math.abs(hi*fit/want-1)<.02,b.name+': 2D 그림이 '+h+'px 여도 이야기의 키로 선다',[lo*fit,hi*fit,want]);ok(!S.store['storyworld.r2657.bossH'],b.name+': 문에서 잰 키를 이야기 기록에 섞지 않는다',S.store['storyworld.r2657.bossH']);
   if(h===190){for(let i=0;i<240;i++)S.draw(dt,e,{h:h*1.5,ref:h*1.5});const g=S.live().scale*fit/want;ok(g>1.35&&g<1.65,b.name+': 뒤 단계에서 몸이 정말 커지면 따라 커진다',g);}}}
 // ④ 2D·3D 단추와 옛 3D: 문에서도 이야기 모드와 같은 규칙
 {const load=(z,o={})=>{const store={...(o.ls||{})},win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>'E'}},c={window:win,navigator:{webdriver:false},location:{search:''},room:door(z,'x'),console,performance:{now:()=>1},setInterval:()=>({unref(){}}),localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(rd(f),c);return {M:win.__STORYWORLD_MOB3D_MASTER_R1396__,D:win.__STORYWORLD_MOB_DIM_R1385__};};
  for(const z of ['last301','last303','dist06']){const a=load(z),b=load(z,{ls:OFF});ok(a.M.want3d()&&a.M.showing()&&a.D.survival3d(),z+': 고른 적 없으면 3D, 단추 표시도 3D');ok(!b.M.want3d()&&!b.M.showing()&&!b.D.survival3d(),z+': 2D 를 골랐으면 2D');ok(a.M.toggle()===false&&!a.M.showing()&&a.M.toggle()===true&&a.M.showing(),z+': 단추가 문에서도 듣는다');ok(a.D.use('r1316','trash',false)===true,z+': 보스가 부른 몹도 3D');}
  const q=load('last301');q.M.prefer3d({zone:'last301',name:'타락천사 기사',replaces:'r1410:fallenKnight'});ok(q.D.use('r1410','fallenKnight',false)===false,'새 모델을 받는 동안 옛 3D 가 먼저 보이지 않는다(이야기 모드와 같게)');
  ok(!/이야기의 문 보스는 늘 2D/.test(rd('mob3d-master-r1396.js')),'설정 설명과 말풍선에 옛 규칙이 남지 않음');}
 // ⑤ 이름: 무한생존은 이름 끝 번호를 떼는데(R600) 대수문장 넷은 번호로만 갈린다 → 문에 세울 때 명단의 온이름으로
 {const m=WING.match(/const duelName=[^\n]*/);ok(!!m,'문에 세우는 이름 규칙이 있다');if(m){const f=vm.runInNewContext('('+m[0].replace(/^const duelName=/,'').replace(/;\s*(\/\*.*|\/\/.*)?$/,'')+')');
   ok(f('대수문장 01','대수문장')==='대수문장 01'&&f('대수문장 06','대수문장')==='대수문장 06','번호가 떼인 이름을 되돌린다',f('대수문장 01','대수문장'));ok(f('파란불','파란불')==='파란불'&&f('파란불 증원','파란불')==='파란불','번호가 아닌 것은 그대로');ok(f(null,'파란불')==='파란불'&&f(undefined,'')===''&&f('07','')==='','빈 값도 그대로');}
  ok(/e\.name=duelName\(src\.name,e\.name\)/.test(WING.split('function entered')[1]||''),'일기토 보스를 세울 때 쓴다');}
 for(const f of ['mob3d-master-r1396.js','boss3d-atelier-r1590.js','survival-wings-r1430.js'])ok(rd(f)===fs.readFileSync(path.join(ROOT,'r96/runtime-text',f),'utf8'),'배포본 같음 '+f);
 ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3660/r3660-cpu-check.cjs'),'CI 검사 줄');
 console.log(bad?`실패 ${bad}/${n}`:`R3660 통과 ${n}`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});

// R1643 사몽·역행·엔딩 대면 기믹과 보스전 연출 — 실제 구역 자료(samong-zones-r115)와 진행 코드를 가짜 게임(world.cjs)에 올려 확인한다. 화면 검증 아님.
const {world,C,CORE}=require('./world.cjs');
let pass=0,bad=0;const only=process.argv[2]?new RegExp(process.argv[2]):null;
const ok=(n,v,x)=>{if(v)pass++;else bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':'  → '+(typeof x==='string'?x:JSON.stringify(x))));};
const T=(n,f)=>{if(only&&!only.test(n))return;try{f();}catch(e){ok(n+' (예외)',false,String(e.stack||e.message).slice(0,300));}};
const ZF=['samong-zones-r115-data.js','samong-zones-r115.js'],OWN=['samong-boss-dots-r1464-data.js','samong-boss-own-r1464.js'];
/* 사몽 대면 구역 하나를 세운다. use 는 실제 R115 use, 기록 열기(record)만 흉내 */
function dream(id,o={}){
 const S={zone:id,zoneRead:[],zoneDone:[],zoneSolve:o.solve?{[id]:o.solve}:{},kills:0},log={rec:[],clear:0,use:0};let x;
 const SM={state:()=>S,episodes:[{title:'시험',host:'ep1b05'}],zones:{}};
 const zapi={boss:()=>x.E.room.enemies.find(e=>e.id===x.E.room.samongR103.boss)||null,record:p=>{log.rec.push(p.r115Stmt??p.id);if(o.scene)x.E.modal=true;return true;},addProp:p=>x.E.room.props.push(p),removeProp:p=>{x.E.room.props=x.E.room.props.filter(q=>q!==p);},clear:()=>{log.clear++;x.E.room.samongR103.portal={x:15,y:15};}};
 if(!o.noUse)SM.useProp=p=>{log.use++;if(o.refuse)return false;return x.w.__STORYWORLD_SAMONG_ZONES_R115__.use(p,zapi)===true;};
 x=world({layer:'DREAM',zone:'ep1b05',files:[...ZF,...CORE,...(o.own?OWN:[])],...o,win:{__STORYWORLD_SAMONG_R103__:SM,...(o.win||{})}});
 const Z=x.w.__STORYWORLD_SAMONG_ZONES_R115__,z=Z.zone(id),r=x.E.room;r.samongR103={ep:0,zone:id,stage:'ascent',bossUp:o.up!==false,boss:null,portal:null};r.engaged=o.up!==false;r.objective={x:3,y:27};
 r.exploration={samongR103:{dais:{x:15,y:15},exit:{x:3,y:3}},entry:{x:2,y:27},floorCells:[]};
 if(z.solve)Z.dress(r,{...z,rooms:[],clues:[],props:null},{});for(const p of r.props)p.path=p.path||'assets/x/workbench.webp';
 const e=x.E.mk('donor-boss',15,15,{name:z.boss?.name||z.lead?.name||o.name||'대면 보스',cd:99,samongBoss:true,samongR103:true});e.id='sm103:b';if(z.lead)r.samongR103.leadId=e.id;else r.samongR103.boss=e.id;
 const prev=x.w.__STORYWORLD_NAV_GOAL_R103__;void prev;x.E.player.x=o.px??15;x.E.player.y=o.py??18;x.E.player.maxHp=x.E.player.hp=1e6;
 const mk=i=>x.E.room.props.find(p=>p.r115Stmt===i),near=(p,d=1)=>{const a=Math.atan2(15-p.y,15-p.x);x.E.player.x=p.x+Math.cos(a)*d;x.E.player.y=p.y+Math.sin(a)*d;};
 const cut=(p,n=1)=>{near(p);for(let k=0;k<n;k++){x.E.player.attackCD=0;x.c.basicAttack?.(true);x.E.attack(true);x.run(.3);}};
 return {x,S,log,Z,z,r:()=>x.E.room,e,mk,near,cut,st:()=>Z.solveOf(z),solved:()=>Z.solveOf(z).stmt};}
const D0=world().data,ROWS=D0.DREAM||{};
const chapters=()=>{const x=world({files:ZF,win:{__STORYWORLD_SAMONG_R103__:{state:()=>null}}});return x.w.__STORYWORLD_SAMONG_ZONES_R115__.chapters;};
const zones=()=>{const x=world({files:ZF,win:{__STORYWORLD_SAMONG_R103__:{state:()=>null}}}),Z=x.w.__STORYWORLD_SAMONG_ZONES_R115__;return Object.values(Z.chapters).flat().filter(z=>z.solve||z.lead);};
T('표',()=>{const all=zones(),ids=all.map(z=>z.id),miss=ids.filter(i=>!ROWS[i]),extra=Object.keys(ROWS).filter(i=>!ids.includes(i));
 ok('보스가 나오는 사몽 구역 '+ids.length+'곳이 모두 표에 있다',ids.length===19&&!miss.length,miss);ok('그 밖에는 보스가 없는 두 에피소드의 고비(눈밭의 침대, 결말을 먹는 도시)뿐이다',extra.sort().join()==='sz115-RA-4,sz115-RD-6'&&extra.every(i=>ROWS[i].crowd),extra);
 const R=Object.entries(ROWS),act=R.filter(([,r])=>!r.hold);
 ok('동작은 베기·밟기·서기 셋뿐이다',act.length>0&&act.every(([,r])=>D0.VERBS[r.verb]&&(!r.book||r.book.every(b=>D0.VERBS[b.verb]))));
 ok('이름은 짧다(이름+동작 9자 안쪽)',act.length>0&&act.every(([,r])=>[r,...(r.book||[])].every(q=>(q.label+D0.VERBS[q.verb]).replace(/ /g,'').length<=9)),act.filter(([,r])=>[r,...(r.book||[])].some(q=>(q.label+D0.VERBS[q.verb]).replace(/ /g,'').length>9)).map(([i])=>i));
 ok('그림이 모두 있다',act.length>0&&act.every(([,r])=>[r,...(r.book||[])].every(q=>D0.ART[q.art])),act.filter(([,r])=>[r,...(r.book||[])].some(q=>!D0.ART[q.art])).map(([i])=>i));
 ok('글은 넣지 않는다(정본 글은 이미 단계마다 나온다)',R.length>0&&R.every(([,r])=>r.lines.every(l=>l===null)));
 ok('단계가 있는 구역은 steps, 버티기는 hold, 앞잡이 보스는 둘 다 아님',R.length>0&&all.every(z=>{const r=ROWS[z.id];return r&&(!!r.steps===!!(z.solve?.statements||[]).length)&&(!!r.hold===!!z.solve?.hold);}));
 ok('출석부가 있는 구역만 book 두 단계(펼치기 → 선 베기)',R.length>0&&all.every(z=>!!ROWS[z.id]?.book===!!z.solve?.book));
 ok('이야기 표는 그대로 52줄',Object.keys(D0.ROWS).length===52);
 const arts=act.filter(([,r])=>r.steps).map(([,r])=>r.art);ok('대면마다 물건이 다르다',arts.length>=15&&new Set(arts).size===arts.length,arts);});
T('보스를 만나기 전',()=>{const d=dream('sz115-S01-5',{up:false});const at=d.r().props.map(p=>[p.x,p.y]);d.x.run(1);const P=d.r().props.filter(p=>p.r115Stmt!=null);
 ok('표식 셋이 새 물건이 된다',P.length===3&&P.every(p=>p.r1640));ok('자리·차례·원문 열쇠는 그대로다',P.every((p,i)=>p.x===at[i][0]&&p.y===at[i][1]&&p.r115Stmt===i&&p.samongR103==='record'&&p.r105Record));
 ok('화살표를 걸지 않는다',!d.x.nav.goal());d.x.E.draw();const w=d.x.E.drawn;ok('새 그림이 흐리게 놓여 있고 이름은 없다',w.filter(q=>/teapot/.test(q.art||'')).length===3&&w.filter(q=>/teapot/.test(q.art||'')).every(q=>q.alpha<.7)&&!w.some(q=>/베기/.test(q.text||'')),w.slice(0,4));});
T('베기 단계',()=>{const d=dream('sz115-S01-5'),x=d.x;x.run(.5);const g=x.nav.goal(),m=d.mk(0);
 ok('화살표가 첫 표식을 짧은 이름으로 가리킨다',g&&Math.hypot(g.x-m.x,g.y-m.y)<.01&&/베기$/.test(g.label)&&g.label.length<=11,g);
 x.E.draw();const a=x.E.drawn.filter(q=>/teapot/.test(q.art||''));ok('지금 것만 또렷하다',a.filter(q=>q.alpha>=.95).length===1&&a.filter(q=>q.alpha<.7).length===2,a.map(q=>q.alpha));
 d.cut(d.mk(2),4);ok('차례가 아닌 표식은 베어지지 않는다',d.solved()===0&&d.mk(2)&&!d.log.use);
 d.cut(m,1);ok('한 번 베고는 풀리지 않는다',d.solved()===0);d.cut(m,1);const t0=x.E.time;ok('두 번 베면 보스가 멈추고 빈틈이 열린다',x.g.open(d.e)&&d.e.r1640Open>x.E.time+1);
 x.run(1.2);ok('물건이 부서지고 나서 원문 단계가 넘어간다',d.solved()===1&&d.log.rec.join()==='0'&&d.log.use===1,{s:d.solved(),rec:d.log.rec,use:d.log.use});
 ok('원문을 읽고 돌아와도 빈틈이 3초 남아 있다',d.e.r1640Open-x.E.time>2);x.E.player.x=15;x.E.player.y=18;const h=d.e.hp;x.E.hit(d.e,100);ok('빈틈 동안 피해가 1.25배다',Math.abs(h-d.e.hp-125)<1e-6,h-d.e.hp);
 x.run(1);ok('푼 물건은 치워진다',!d.mk(0)&&!!d.mk(1)&&!!d.mk(2));const g2=x.nav.goal();ok('화살표가 다음 표식으로 넘어간다',g2&&Math.hypot(g2.x-d.mk(1).x,g2.y-d.mk(1).y)<.01,g2);
 d.cut(d.mk(1),2);x.run(1.2);d.cut(d.mk(2),2);x.run(1.2);ok('셋을 모두 베면 한 번만 끝난다',d.log.clear===1&&d.e.hp===0&&d.log.rec.join()==='0,1,2',{c:d.log.clear,rec:d.log.rec});x.run(3);ok('끝난 뒤 화살표와 물건이 남지 않는다',!x.nav.goal()&&!d.r().props.some(p=>p.r1640)&&x.g.inspect().stats.errors===0,x.g.inspect());void t0;});
T('서기 단계',()=>{const d=dream('sz115-S04-14'),x=d.x;x.run(.5);const m=d.mk(0);d.near(m,.3);x.run(.8);ok('잠깐 선 것으로는 풀리지 않는다',d.solved()===0);x.run(.8);x.run(1);ok('1.2초 서면 풀린다',d.solved()===1,d.solved());
 ok('네 곳을 차례로 서면 끝난다',(()=>{for(let i=1;i<4;i++){d.near(d.mk(i),.3);x.run(2.6);}return d.log.clear===1;})(),d.solved());});
T('푼 직후 화살표',()=>{const d=dream('sz115-S01-5'),x=d.x;x.run(.5);const m=d.mk(0);d.cut(m,2);x.run(.25);const g=x.nav.goal();ok('부서지는 0.7초 동안 화살표가 옛 표식 이름으로 되돌아가지 않는다',d.solved()===0&&g&&/베기$/.test(g.label||'')&&Math.hypot(g.x-m.x,g.y-m.y)<.01,[d.solved(),g]);
 x.run(1);const h=x.nav.goal(),n=d.mk(1);ok('알린 뒤에는 바로 다음 표식',d.solved()===1&&h&&Math.hypot(h.x-n.x,h.y-n.y)<.01,h);});
T('시트 크기',()=>{const fs=require('fs'),path=require('path'),D=dream('sz115-S01-5').x.w.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,bad=[];let n=0;for(const [k,a] of Object.entries(D.ART)){const b=fs.readFileSync(path.join(__dirname,'../../runtime-text',a.path)),t=b.toString('latin1',12,16);
  const [w,h]=t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:t==='VP8L'?[1+(b.readUInt32LE(21)&0x3fff),1+(b.readUInt32LE(21)>>>14&0x3fff)]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];n++;if(w!==a.cell*a.cols||h!==a.cell*4)bad.push([k,w,h,a.cell]);}
 ok('물건 시트가 모두 표의 칸 크기 × 6칸 × 4줄이다(잘려 보이지 않는다)',n>=46&&!bad.length,[n,bad]);});
T('시간 제한 없음',()=>{const d=dream('sz115-RC-3'),x=d.x;x.run(60);ok('1분을 그냥 두어도 물건이 그대로 있고 벌이 없다',d.solved()===0&&!!d.mk(0)?.r1640&&!!d.mk(1)?.r1640&&!!x.nav.goal()&&x.g.inspect().stats.missed===0);
 d.e.hp=520;x.run(2);d.e.hp=400;x.run(2);ok('체력이 깎여도 다른 기믹이 끼어들지 않는다',d.r().props.filter(p=>p.r1640).length===2);});
T('C 키로 해도 된다',()=>{const d=dream('sz115-RC-3'),x=d.x;x.run(.5);x.w.__STORYWORLD_SAMONG_R103__.useProp(d.mk(0));ok('손으로 연 단계도 인정된다',d.solved()===1);x.run(.2);ok('그때도 물건이 부서지고 빈틈이 열린다',x.g.open(d.e)&&d.r().props.some(p=>p.r115Stmt===0&&p.r1640?.broke!=null));x.run(1.5);
 ok('두 번 넘어가지 않는다',d.solved()===1&&d.log.use===1&&!d.mk(0),{s:d.solved(),u:d.log.use});
 const q=dream('sz115-RC-3'),y=q.x;y.run(.5);q.cut(q.mk(0),2);y.w.__STORYWORLD_SAMONG_R103__.useProp(q.mk(0));y.run(1.5);ok('부서지는 사이에 C 를 눌러도 한 단계만 넘어간다',q.solved()===1,q.solved());});
T('이어 하기',()=>{const d=dream('sz115-M-1',{solve:{stmt:2,book:0,cut:0}}),x=d.x;x.run(.5);ok('이미 푼 표식은 조용히 치워진다',!d.mk(0)&&!d.mk(1)&&!!d.mk(2)?.r1640&&!!d.mk(3)?.r1640);const g=x.nav.goal(),m=d.mk(2);ok('화살표는 남은 첫 표식을 가리킨다',g&&Math.hypot(g.x-m.x,g.y-m.y)<.01,g);
 x.run(4);ok('지난 단계의 전환 연출과 빈틈을 다시 보여 주지 않는다',x.st.inspect().stats.phases===0&&!x.g.open(d.e),x.st.inspect().stats);});
T('끄기',()=>{const d=dream('sz115-S01-5'),x=d.x;x.run(.5);d.cut(d.mk(0),1);x.g.set(false);x.run(.3);const P=d.r().props.filter(p=>p.r115Stmt!=null);ok('끄면 원래 표식 셋으로 돌아온다',P.length===3&&P.every(p=>!p.r1640));ok('끈 동안 C 로 끝까지 갈 수 있다',(()=>{for(let i=0;i<3;i++)x.w.__STORYWORLD_SAMONG_R103__.useProp(d.mk(i));return d.log.clear===1;})());
 const q=dream('sz115-S01-5'),y=q.x;y.run(.5);q.cut(q.mk(0),2);ok('베자마자(원문이 열리기 전)',q.solved()===0);y.g.set(false);y.run(1.5);ok('그 순간 꺼도 표식이 사라져 막히지 않는다',!!q.mk(0)&&!q.mk(0).r1640,q.solved());
 y.g.set(true);y.run(.5);ok('다시 켜면 이어서 할 수 있다',!!q.mk(0)?.r1640&&!!y.nav.goal());
 const n=dream('sz115-S01-5',{noUse:true});n.x.run(1);ok('진행 문이 없는 옛 엔진에서는 손대지 않는다',n.r().props.every(p=>!p.r1640)&&n.x.g.inspect().stats.errors===0);});
T('거절',()=>{const d=dream('sz115-S01-5',{refuse:true}),x=d.x;x.run(.5);d.cut(d.mk(0),2);x.run(6);ok('진행이 거절돼도 표식이 남아 C 로 할 수 있다',!!d.mk(0)&&d.log.use<=4,d.log.use);ok('오류 없음',x.g.inspect().stats.errors===0,x.g.inspect().lastError);});
T('읽는 창',()=>{const d=dream('sz115-S01-5',{scene:true}),x=d.x;x.run(.5);d.cut(d.mk(0),2);x.E.modal=true;x.run(3);ok('다른 창이 열려 있으면 기다린다',d.solved()===0);x.E.modal=false;x.run(1.2);ok('닫히면 이어진다',d.solved()===1&&x.E.modal===true);x.E.modal=false;x.run(.1);ok('원문을 닫으면 빈틈이 남아 있다',d.e.r1640Open-x.E.time>2);});
T('출석부',()=>{const d=dream('sz115-S02-8'),x=d.x;x.run(.5);for(let i=0;i<3;i++){d.near(d.mk(i),.3);x.run(2.6);}ok('세 책상에 서면 얼굴이 갈라진다',d.solved()===3&&d.e.hp===0&&d.log.clear===0,d.solved());const b=()=>d.r().props.find(p=>p.r115Book);x.run(.3);
 ok('가운데 출석부가 새 그림으로 놓이고 화살표가 가리킨다',!!b()?.r1640&&!!x.nav.goal()&&Math.abs(x.nav.goal().x-15)<.01,x.nav.goal());d.near(b(),.3);x.run(2.4);ok('앞에 서면 펼쳐진다(출석부는 남는다)',d.st().book===1&&d.st().cut===0&&!!b(),d.st());x.run(.5);
 const g=x.nav.goal();ok('이제 검은 선을 벤다',/선 베기$/.test(g?.label||''),g);d.cut(b(),2);x.run(1.4);ok('선을 끊으면 끝난다',d.st().cut===1&&d.log.clear===1&&!b(),d.st());ok('오류 없음',x.g.inspect().stats.errors===0,x.g.inspect().lastError);});
T('버티기(13층 후원자)',()=>{const d=dream('sz115-S04-11',{solve:{stmt:0,book:0,cut:0,holdT:0}}),x=d.x;x.run(8);ok('물건도 화살표도 없다',!d.r().props.some(p=>p.r1640)&&!x.nav.goal());const n0=x.st.inspect().stats.phases;d.st().holdT=22.5;x.run(1);const n1=x.st.inspect().stats.phases;d.st().holdT=44.5;x.run(1);const n2=x.st.inspect().stats.phases;ok('22초와 44초에 전환 연출이 한 번씩',n0===0&&n1===1&&n2===2,[n0,n1,n2]);ok('체력이 깎여도 전환이 늘지 않는다',(()=>{d.e.hp=100;x.run(1);return x.st.inspect().stats.phases===2;})());});
T('모든 에피소드',()=>{const C=chapters(),none=Object.keys(C).filter(k=>!C[k].some(z=>ROWS[z.id]));ok('사몽·역행·엔딩의 모든 에피소드에 기믹이 하나 이상 있다',Object.keys(C).length>=15&&!none.length,none);});
T('보스 없는 고비',()=>{for(const [id,re] of [['sz115-RA-4',/교정선 베기$/],['sz115-RD-6',/명령문 베기$/]]){const d=dream(id),x=d.x,r=d.r(),need=d.z.goal.kills;r.samongR103.boss=null;r.samongR103.stage='survival';d.e.boss=false;d.e.samongBoss=false;d.e.x=17;d.e.y=17;const far=x.E.mk('far',27,27,{cd:99});far.hp=900;x.E.player.x=15;x.E.player.y=18;
  ok(id+' 목표는 처치 수다',need>0,d.z.goal);x.run(1);ok(id+' 처음에는 없다',!x.g.active()&&!r.props.some(p=>p.r1640));d.S.kills=Math.ceil(need*.3);x.run(1);ok(id+' 30% 때도 아직 없다',!x.g.active());
  d.S.kills=Math.ceil(need*.36);x.run(1.4);const a=x.g.active(),q=x.nav.goal();ok(id+' 3분의 1을 넘기면 물건 하나가 나오고 화살표가 가리킨다',!!a&&re.test(a.label)&&a.spots.length===1&&!!q&&Math.hypot(q.x-a.spots[0].x,q.y-a.spots[0].y)<.01,[a,q]);
  ok(id+' 이름 카드와 전환 연출은 없다',x.st.inspect().stats.cutins===0&&x.st.inspect().stats.phases===0,x.st.inspect().stats);const s=a.spots[0],k0=d.S.kills,n0=r.enemies.length;x.E.player.x=s.x+.9;x.E.player.y=s.y+.4;d.e.x=s.x+2;d.e.y=s.y+1;
  for(let k=0;k<3;k++){x.E.player.attackCD=0;x.E.attack(true);x.run(.3);}ok(id+' 세 번 베면 풀린다',!x.g.active()&&x.g.inspect().stats.solved===1,x.g.inspect().stats);ok(id+' 가까운 적이 멈추고 먼 적은 그대로다',x.g.open(d.e)===true&&x.g.open(far)===false);
  ok(id+' 처치 수와 적의 수는 건드리지 않는다',d.S.kills===k0&&r.enemies.length===n0);x.run(3.4);ok(id+' 3초 뒤 풀려나고 물건이 남지 않는다',!x.g.open(d.e)&&!r.props.some(p=>p.r1640)&&!x.nav.goal());
  d.S.kills=Math.ceil(need*.72);x.run(1.4);ok(id+' 70%를 넘기면 한 번 더',!!x.g.active()&&x.g.active().stage===2,x.g.active());d.S.kills=need;x.run(.3);ok(id+' 목표를 채우면 바로 치워진다',!x.g.active()&&!r.props.some(p=>p.r1640)&&!x.nav.goal());ok(id+' 오류 없음',x.g.inspect().stats.errors===0&&x.st.inspect().stats.errors===0,[x.g.inspect().lastError,x.st.inspect().lastError]);}
 const d=dream('sz115-RD-6'),x=d.x;d.r().samongR103.boss=null;d.S.kills=26;x.run(40);ok('그냥 두어도 벌이 없고 저절로 사라진다',x.E.player.hp>=x.E.player.maxHp*.999&&x.g.inspect().stats.missed>=1&&x.g.inspect().stats.solved===0,x.g.inspect().stats);
 const o=dream('sz115-RD-6'),y=o.x;o.r().samongR103.boss=null;y.g.set(false);o.S.kills=30;y.run(2);ok('끄면 나오지 않는다',!y.g.active()&&!o.r().props.some(p=>p.r1640));});
T('앞잡이 보스',()=>{for(const [id,re] of [['sz115-P-2',/뿌리 베기/],['sz115-S06-3',/케이블 베기/],['sz115-S06-18',/동력/]]){const d=dream(id),x=d.x;d.r().samongR103.stage='survival';x.E.hit(d.e,1);x.run(1);ok(id+' 싸움이 막 시작했을 때는 없다',!x.g.active());d.e.hp=640;x.run(1.4);const a=x.g.active();ok(id+' 체력 65%에서 나온다',!!a&&re.test(a.label),a);x.g.finish();ok(id+' 풀면 빈틈',x.g.open(d.e));}
 const m=dream('sz115-P-2'),y=m.x;for(let i=0;i<6;i++){const q=y.E.mk('mid'+i,15.5+i*.3,17,{boss:false,midboss:true,cd:99});q.hp=900;}y.run(4);ok('물결에 섞인 중간보스마다 이름 카드를 띄우지 않는다',y.st.inspect().stats.cutins<=1,y.st.inspect().stats.cutins);});
T('길잡이',()=>{for(const id of ['sz115-S01-5','sz115-S04-14','sz115-M-1','sz115-RE-3']){const d=dream(id,{guide:true}),x=d.x,n=d.z.solve.statements.length;x.E.guide=true;x.run(60,()=>{d.e.hp=Math.max(d.e.hp,d.log.clear?0:600);return !d.log.clear;});ok(id+' 길잡이가 스스로 '+n+'단계를 끝낸다',d.log.clear===1&&d.log.use===n,{s:d.solved(),u:d.log.use});}
 const c=dream('sz115-S02-8',{guide:true,cinema:true});c.x.E.guide=true;c.x.run(80,()=>!c.log.clear);ok('영화 모드로도 출석부까지 끝낸다',c.log.clear===1,c.st());
 const w=dream('sz115-S01-5',{guide:true,wall:[6,6,24,11.5],sealed:true});w.x.E.guide=true;w.x.run(30);ok('갈 수 없으면 억지로 풀지 않고 원래 길잡이에 맡긴다',w.log.use===0&&!!w.mk(0)&&w.x.g.inspect().stats.errors===0,{u:w.log.use});});
T('패링·저스트 회피',()=>{const d=dream('sz115-S01-5'),x=d.x;x.run(.5);const p=x.E.player;p.guard=true;p.parry=1;x.E.hurt(10,d.e);p.parry=1;x.E.hurt(10,d.e);x.run(1.2);ok('패링 두 번이면 첫 매듭이 풀린다',d.solved()===1,d.solved());});
T('연출',()=>{const d=dream('sz115-S01-5',{own:true,name:'봉합부인'}),x=d.x;x.E.hit(d.e,1);x.run(1.4);/* 몸이 한 번도 그려지지 않은 모의 화면이라 1.2초 기다린 뒤 뜬다 */const c=x.st.inspect();ok('만나면 이름 카드가 한 번 뜬다',c.stats.cutins===1&&c.cut?.name==='봉합부인',c.cut);x.run(3);d.cut(d.mk(0),2);x.run(1.5);ok('단계를 풀 때마다 전환 연출이 한 번',x.st.inspect().stats.phases===1);
 ok('글 상자는 쓰지 않는다',x.st.inspect().stats.captions===0);const I=x.w.__STORYWORLD_BOSS_IDENTITY_R1346__,s=I.spec(d.e);ok('그 보스의 스킬 시트를 쓴다',/r1464/.test(I.sheetOf(s?.sig?.sheet)?.path||''),s);
 const N=Object.keys(x.w.__STORYWORLD_SAMONG_BOSS_OWN_R1464__.SKILL);ok('고유 스킬 예고 이름은 짧은 이름이다(설명글이 아니다)',N.length>=18&&N.every(n=>{const l=I.spec({r1346Id:'sm1464:'+n,name:n})?.sig?.label;return l&&l.length<=9&&!/—|S-0/.test(l);}),N.map(n=>I.spec({r1346Id:'sm1464:'+n,name:n})?.sig?.label));
 const r=dream('sz115-S01-5',{reduced:true});r.x.E.hit(r.e,1);r.x.run(1.4);ok('모션 줄이기면 멈춘 카드',r.x.st.inspect().cut?.still===true);});
T('컷인 그림',()=>{const vm=require('vm');const go=(entry,o={})=>{const d=dream('sz115-S01-5',{px:o.left?18:12,py:15,win:{__STORYWORLD_MOB_DIR_ART_R1377__:{entryOf:()=>entry},...(o.big?{__STORYWORLD_BOSS_IDENTITY_R1346__:{register(){},addSheet(){},sheetByPath:p=>/skill/.test(p)?{path:p}:null}}:{})}}),x=d.x;d.e.hp=999;x.E.modal=true;
  vm.runInContext(`{const b=drawEnemy;drawEnemy=e=>{b(e);if(!e.boss)return;const q=project(e.x,e.y),m=${!!o.mirror};ctx.commands.push({kind:'image',owner:{kind:'enemy'},image:{id:'fx'},sourcePath:'assets/fx.webp',sourceRect:[0,0,64,64],points:[[q.x-5,q.y-20],[q.x+5,q.y-20],[q.x+5,q.y],[q.x-5,q.y]]},...(${!!o.big}?[['effect','assets/wall.webp'],['enemy','assets/r1464/skill.webp'],['enemy','assets/ghost.webp']].map(([k,p],i)=>({kind:'image',owner:{kind:k},r620Ghost:i===2,image:{id:p},sourcePath:p,sourceRect:[0,0,256,256],points:[[q.x-200,q.y-400],[q.x+200,q.y-400],[q.x+200,q.y],[q.x-200,q.y]]})):[]),{kind:'image',owner:{kind:'enemy'},image:{id:'real'},sourcePath:'assets/real.webp',sourceRect:[512,0,512,512],points:m?[[q.x+90,q.y-180],[q.x-90,q.y-180],[q.x-90,q.y+10],[q.x+90,q.y+10]]:[[q.x-90,q.y-180],[q.x+90,q.y-180],[q.x+90,q.y+10],[q.x-90,q.y+10]]});};}`,x.c);
  x.run(.1);x.E.modal=false;x.run(.1);x.E.draw();x.run(.2,()=>{x.E.draw();return !x.st.inspect().cut;});return x.st.inspect().cut;};
 const own={cell:512,foot:488,sheets:{atk_side:{path:'assets/donor-atk.webp',n:6},idle_side:{path:'assets/donor-idle.webp',n:4}}};
 ok('빌린 몸 틀이 아니라 화면에 실제로 그려진 그림을 쓴다',go(own)?.art==='assets/real.webp',go(own));ok('제 공격 시트로 그리는 보스는 그 시트를 쓴다',go({...own,sheets:{...own.sheets,walk_side:{path:'assets/real.webp',n:6}}})?.art==='assets/donor-atk.webp');
 ok('더 크게 그려진 스킬 그림(성벽)·잔상은 몸으로 보지 않는다',go(own,{big:true})?.art==='assets/real.webp',go(own,{big:true}));
 /* 보스가 영웅 오른쪽이면 화면에서 왼쪽을 본다: 뒤집어 그린 것이면 원화는 오른쪽, 그대로면 왼쪽 */
 const a=go(own,{mirror:true}),b=go(own,{mirror:false}),c=go(own,{left:true,mirror:false});ok('카드 안에서 늘 화면 가운데를 본다(원화 방향을 맞춘다)',a?.back===false&&b?.back===true&&c?.back===false,[a,b,c]);});
T('컷인 몸 크기',()=>{const f=D=>world().st.fit?.(...D),N=64,mk=g=>{const A=new Array(N*N).fill(0);for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(g(i/N,j/N))A[j*N+i]=255;return A;},near=(a,b)=>Math.abs(a-b)<.04;
 const man=f([mk((x,y)=>x>.42&&x<.58&&y>.5&&y<.95||x<.3&&y>.1&&y<.6),N,.5]);ok('옆으로 뻗은 불길이 더 높아도 머리 끝은 몸에서 잰다',man&&near(man.top,.5)&&near(man.bottom,.95),man);
 const coil=f([mk((x,y)=>x>.1&&x<.9&&y>.7&&y<.95),N,.5]);ok('바닥에 낮게 깔린 몸은 낮고 넓게 잰다',coil&&near(coil.top,.7)&&near(coil.right-coil.left,.8),coil);ok('빈 칸이면 재지 않는다',f([mk(()=>false),N,.5])===null);
 const P=world().st.place;const a=P?.({foot:.95*512,vis:.45*512,span:.5*512,mid:256,cx:256},300,220),b=P?.({foot:.95*512,vis:.25*512,span:.8*512,mid:256,cx:200},300,220);ok('선 몸은 머리가 카드 위쪽에 온다',a&&Math.abs(a.y-(220*.07-(.5*512)*a.s))<1&&a.s*.45*512>220,a);
 ok('낮고 넓은 몸은 카드 너비 안에 통째로 들어온다',b&&b.s*.8*512<=300&&b.y+.7*512*b.s>=0&&b.y+.95*512*b.s<=220&&b.cx===256,b);const m=b&&b.y+(.95-.125)*512*b.s;ok('낮고 넓은 몸은 이름 위, 카드 가운데 높이에 온다(이름 뒤로 가라앉지 않게)',m>220*.32&&m<220*.55,m);});
T('컷인 몸 크기: 마른 사람',()=>{const P=world().st.place,w=300,h=220,man={foot:.95*512,vis:.9*512,span:.3*512,mid:256,cx:256,top:.05*512},a=P(man,w,h);/* 2026-12-23 실제 화면: 강재헌·순찰자는 몸이 가늘어 다른 보스보다 훨씬 작게 보였다 → 머리는 그 자리에 두고 상체를 키운다 */
 ok('마른 사람도 카드 너비의 40%쯤을 채운다',a.s*man.span>=w*.4&&a.s*man.span<=w*.5,a.s*man.span/w);ok('머리는 카드 위쪽 안에 그대로 있다',a.y+man.top*a.s>=h*.02&&a.y+man.top*a.s<h*.14,(a.y+man.top*a.s)/h);
 const thin=P({...man,span:.1*512},w,h),base=P({...man,span:.6*512},w,h);ok('아주 가는 몸도 1.5배까지만 키운다',thin.s<=base.s*1.5+1e-6&&thin.s>base.s,thin.s/base.s);ok('보통 몸은 그대로다',Math.abs(base.s-h*1.22/man.vis)<1e-6,base);ok('너비를 모르면 그대로다',Math.abs(P({...man,span:undefined},w,h).s-h*1.22/man.vis)<1e-6);});
T('컷인 몸 크기: 표에서 온 그림',()=>{const vm=require('vm');/* 2026-12-23 미카엘라·페르소나: 한 번도 그려지지 않은 채 카드가 뜨면 R54 표의 칸을 쓰는데, 표의 보이는 키(180)가 칸 높이(128)보다 커서 카드 아래로 처졌다 */
 const go=late=>{const d=dream('sz115-S01-5',{px:12,py:15,artReady:()=>window.__art!==false,win:{__STORYWORLD_STORY_COMBAT_R54__:{frameFor:()=>({path:'assets/r380.webp',assetFrame:{sourceRect:[320,0,160,128],pivot:[84.5,113.5],visibleHeight:180}})}}}),x=d.x;d.e.hp=999;
  vm.runInContext(`{const mk=document.createElement;window.__cards=[];document.createElement=t=>{const el=mk(t);if(t==='canvas'){const N=()=>el.width||64,c=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='drawImage'?(im,...a)=>{if(el.width!==64)window.__cards.push([im?.path||'',a]);}:k==='getImageData'?()=>{const n=N(),D=new Uint8ClampedArray(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(i/n>.4&&i/n<.65&&j/n>=.2&&j/n<.9)D[(j*n+i)*4+3]=255;return {data:D};}:()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});el.getContext=()=>c;}return el;};}`,x.c);
  x.w.__art=!late;x.run(1.9,()=>{if(x.st.inspect().cut?.age>.3)x.w.__art=true;return true;});return x.w.__cards.filter(c=>/r380/.test(c[0])).pop();};
 for(const [n,late] of [['그림이 있을 때',false],['그림이 카드보다 늦게 올 때',true]]){const c=go(late),a=c?.[1],h=220,s=a&&a[7]/128,top=a&&a[5]+.2*128*s,full=a&&.7*128*s;ok('머리는 카드 위쪽에, 몸은 카드보다 크게 들어온다 · '+n,!!a&&top>=0&&top<h*.16&&full>h,[a,top,full]);}});
T('이야기 지역에는 영향 없음',()=>{const x=world({zone:'ep1b05'});const e=x.E.mk('b05-boss',17,15,{cd:99});x.E.hit(e,1);x.run(.5);e.hp=640;x.run(1.4);ok('이야기 층은 전과 같이 65%에서 나온다',!!x.g.active()&&x.g.active().zone==='ep1b05');
 const y=world({layer:'DREAM',zone:'ep1b05'});const q=y.E.mk('b05-boss',17,15,{cd:99});y.E.hit(q,1);q.hp=640;y.run(3);ok('표에 없는 사몽 방은 손대지 않는다',!y.g.active()&&y.st.inspect().stats.cutins===0);});
/* R1643c: 사몽 보스의 큰 패턴(분신·운석·촉수·장판)도 기믹이 막 나왔거나 빈틈인 동안에는 새로 시작하지 않는다. 진행 코드에서 그 함수만 떼어 돌린다 */
T('사몽 큰 패턴도 쉰다',()=>{const src=C('samong-r103.js'),m=src.match(/function bossPatterns\(b,dt\)\{[\s\S]*?\n(?= \/\/ R162)/);if(!m)return ok('패턴 함수를 찾는다',false);
 const run=(b,secs,from=0)=>{const E={time:from,room:{samongR103:{}},hazards:[],shots:0,at:[]};const f=new Function('E','b',`let uid=0;const VFX={},hazards=E.hazards,player={x:3,y:3},blocked=()=>false,fxPattern=()=>{},patternR162=()=>0,makeShot=()=>(E.shots++,{}),room=E.room;let time;const G=()=>E.time;${m[0].replace(/\btime\b/g,'G()')};return ()=>bossPatterns(b,.1);`)(E,b);
  let n=0;for(;E.time<from+secs;E.time=+(E.time+.1).toFixed(3)){f();const k=E.hazards.length+E.shots;if(k!==n){E.at.push(+E.time.toFixed(1));n=k;}}return E.at;};
 const free=run({id:'b',x:0,y:0,patternsR103:['ground']},14);ok('기믹이 없으면 전과 같은 때에 나온다(3초, 그다음 4.2초마다)',free.length===3&&Math.abs(free[0]-3)<.2&&Math.abs(free[1]-7.2)<.25&&Math.abs(free[2]-11.4)<.3,free);
 const quiet=run({id:'b',x:0,y:0,patternsR103:['ground'],r1640Quiet:8},14);ok('물건이 막 나온 동안(8초까지)에는 시작하지 않고, 끝나고 조금 뒤 다시 나온다',quiet.length>=1&&quiet[0]>8&&quiet[0]<9.2,quiet);
 const past=run({id:'b',x:0,y:0,patternsR103:['ground'],r1640Quiet:8},14,20);ok('지나간 표시는 박자를 바꾸지 않는다',past.length===3&&Math.abs(past[0]-23)<.2,past);
 const none=run({id:'b',x:0,y:0,patternsR103:[],r1640Quiet:8},14);ok('패턴이 없는 보스는 그대로 조용하다',none.length===0,none);});
T('물건이 나오면 큰 스킬이 쉰다',()=>{const d=dream('sz115-S01-5'),x=d.x;x.run(.5);const t0=x.E.time,q=+d.e.r1640Quiet||0;ok('첫 물건이 나오면 5초쯤 쉬라고 보스에게 적는다',q-t0>4&&q-t0<=5.01,+(q-t0).toFixed(2));
 x.run(6);ok('물건을 두고 기다려도 계속 쉬게 하지는 않는다',!(d.e.r1640Quiet>x.E.time),[d.e.r1640Quiet,x.E.time]);
 d.cut(d.mk(0),2);x.run(5);ok('다음 물건으로 넘어가면 다시 쉰다',d.e.r1640Quiet>q+5,[q,d.e.r1640Quiet]);
 const b=dream('sz115-S01-5'),y=b.x;y.run(.5);const q1=b.e.r1640Quiet;for(let k=0;k<4;k++){y.E.player.hp=0;y.run(.3);y.E.player.hp=1e6;y.run(1);}ok('같은 물건이 다시 잡혀도 쉬는 시간이 늘지 않는다(끝없이 미룰 수 없다)',b.e.r1640Quiet===q1,[q1,b.e.r1640Quiet]);
 const h=dream('sz115-S04-11');h.x.run(.5);ok('버티기 구역은 보스가 그대로 싸운다',!(h.e.r1640Quiet>h.x.E.time),h.e.r1640Quiet);});
/* R1643e: '세뇌당한 기억의 조각' 석상(R161)은 기록 곁 2.4칸에 선다. 대면 표식도 기록이라 석상이 물건 앞을 막아섰다. 화면에서 앞쪽(x+y 가 큰 쪽)으로 겹치는 자리는 고르지 않는다 */
T('석상이 물건 앞을 막지 않는다',()=>{const cells=[];for(let i=2;i<28;i++)for(let j=2;j<28;j++)cells.push([i,j]);const hides=(q,m)=>{const u=q.x-m.x,n=q.y-m.y,f=u+n;return f>0&&f<9&&Math.abs(u-n)<2.6;};
 let put=0,bad=[],near=0;const ids=Object.keys(ROWS).filter(i=>ROWS[i].steps);
 for(const id of ids)for(const key of ['a','b','c','d']){const d=dream(id,{files:[...ZF,...CORE,'samong-r161.js']}),r=d.r();r.samongR103.key=id+key;r.exploration.floorCells=cells;for(const p of r.props)if(p.r115Stmt!=null)p.samongR103='record';d.x.run(1.2);
  const q=r.props.find(p=>p.r161Sculpture),M=r.props.filter(p=>p.r115Stmt!=null);if(!q)continue;put++;if(M.some(m=>hides(q,m)))bad.push(id+key);if(M.some(m=>Math.hypot(m.x-q.x,m.y-q.y)<4.5))near++;}
 ok('석상은 여전히 방마다 하나 선다',put===ids.length*4,[put,ids.length*4]);ok('어느 구역에서도 물건 앞을 막지 않는다',!bad.length,bad);ok('그래도 기록 곁에 선다(4.5칸 안)',near>=put*.9,[near,put]);
 const o=dream('sz115-S01-5',{files:[...ZF,...CORE,'samong-r161.js']}),r=o.r();r.props=r.props.filter(p=>p.r115Stmt==null);r.props.push({id:'rec',x:20,y:9,samongR103:'record',label:'기록'});r.samongR103.key='plain';r.exploration.floorCells=cells;o.x.run(1.2);const q=r.props.find(p=>p.r161Sculpture);ok('대면 표식이 아닌 기록 곁은 전과 같다(약 2.4칸)',!!q&&Math.abs(Math.hypot(q.x-20,q.y-9)-2.4)<.35,q&&[q.x,q.y]);});
T('서는 물건 이름이 영웅 머리에 가리지 않는다',()=>{/* 2026-12-23 실제 화면(S02-8 낮은 책상): 그 자리에 서면 영웅 머리가 '책상 앞 서기'를 덮었다 → 서는 물건은 거기 선 영웅 머리(키 66px)보다 위에 이름을 쓴다. 가짜 게임의 배율은 1 */
 const label=(x,re)=>{x.E.drawn.length=0;x.E.draw();return x.E.drawn.filter(d=>d.text&&re.test(d.text)).pop();},low=[];let n=0;
 for(const id of ['sz115-S02-8','sz115-S04-14','sz115-S06-5','sz115-S07-3']){const d=dream(id,{px:4,py:26});d.x.run(.6);const m=d.mk(0),t=label(d.x,/서기$/);n++;if(!(t&&t.y+3<=d.x.E.pr(m.x,m.y).y-66))low.push([id,t?.text,t?.y,d.x.E.pr(m.x,m.y).y-66]);}
 for(const [z,r] of Object.entries(D0.ROWS)){if(r.verb!=='stand')continue;const x=world({zone:z}),e=x.E.mk(r.ids[0],17,15,{boss:true,cd:99});x.run(.1);e.hp=e.maxHp*.65;x.run(.9);const g=x.g.active?.(),o=x.E.room.props.find(p=>p.r1640);if(!o){low.push([z,'물건 없음']);continue;}e.x=o.x+9;e.y=o.y-9;const t=label(x,/서기$/),q=x.E.pr(g.spots[0].x,g.spots[0].y);/* 물건은 뒤로 조금 물러나 있고 영웅은 이 자리에 선다 */n++;if(!(t&&t.y+3<=q.y-66))low.push([z,t?.text,t?.y,q.y-66]);}
 ok('서는 물건 '+n+'곳의 이름이 모두 거기 선 영웅 머리보다 위다',n>=16&&!low.length,[n,low]);
 const d=dream('sz115-S02-8',{px:4,py:26}),x=d.x;x.run(.6);const m=d.mk(0),up=()=>label(x,/서기$/)?.y-x.E.pr(m.x,m.y).y,a=up();d.near(m,.3);x.run(.3);const b=up();ok('영웅이 와서 서도 이름이 튀지 않는다',Math.abs(a-b)<1,[a,b]);
 const c=dream('sz115-S01-5',{px:4,py:26});c.x.run(.6);const q=c.mk(0),t=label(c.x,/베기$/),A=D0.ART[ROWS['sz115-S01-5'].art];ok('베는 물건 이름은 물건 바로 위 그대로다',t&&Math.abs(c.x.E.pr(q.x+(A.off?.[0]||0),q.y+(A.off?.[1]||0)).y-t.y-A.top*Math.SQRT2*34-8)<1,[t?.y,c.x.E.pr(q.x,q.y).y]);});
T('컷인과 휴대폰 나침반',()=>{/* 2026-12-23 휴대폰(844×352) 실제 자리: 나침반은 단추가 아니라 div(8~84, 108~196)라서, 왼쪽 컷인(0~236, 99~239)이 그 밑에 깔려 보스 얼굴과 화살표가 겹쳤다. 사몽 대면은 늘 왼쪽에 뜬다 */
 const go=(nav,stage=[0,0,844,352],cut=[0,99,236,239])=>{const d=dream('sz115-S01-5',{px:12,py:15}),x=d.x,R={r1641Cut:cut,stage},box=([l,t,r,b])=>({left:l,top:t,right:r,bottom:b,width:r-l,height:b-t});Object.getPrototypeOf(x.doc.body).getBoundingClientRect=function(){return box(R[this.id]||(this===x.doc.body?R.stage:[0,0,0,0]));};x.doc.querySelectorAll=q=>/navCompassR100/.test(q)&&nav?[{getBoundingClientRect:()=>box(nav)}]:[];
  x.E.look(-1,1);x.run(1.2);const k=x.doc.getElementById('r1641Cut');return {side:x.st.inspect().cut?.side,left:k?.style.left||'',right:k?.style.right||'',err:x.st.inspect().lastError};};
 let r=go([8,108,84,196]);ok('왼쪽 컷인은 나침반 오른쪽에 선다(틈 8~24px)',r.side==='left'&&parseFloat(r.left)>=92&&parseFloat(r.left)<=108,r);
 r=go(null);ok('나침반이 없으면 예전 자리',r.side==='left'&&r.left==='',r);r=go([1190,64,1250,155],[0,0,1280,640],[0,179,358,410]);ok('PC 처럼 나침반이 반대쪽이면 예전 자리',r.side==='left'&&r.left==='',r);r=go([8,10,84,96]);ok('카드보다 위에 있는 나침반은 상관없다',r.left==='',r);ok('오류 없음',!r.err,r.err);});
T('안내 글이 물건 이름표와 같은 방법을 말한다',()=>{/* 2026-12-23 심사(8.41) 권고 1: 물건에는 '베기'·'앞 서기'라고 뜨는데 아래 안내는 '둘레의 표식에서 …(C)'라고 했다. 원문 서사가 아니라 조작 안내만 바꾼다 */
 const hint=(id,o={},pre)=>{const d=dream(id,o),x=d.x;x.run(.5);pre?.(d);x.E.toasts.length=0;x.E.room.r115FloorAt=undefined;d.e.hp=1;const z=d.Z.zone(id);d.Z.tick(x.E.room,z,.016,{boss:()=>d.e});return {t:x.E.toasts[x.E.toasts.length-1]||'',z};},bad=[],keep=[],off=[];let n=0;
 const ids=Object.keys(ROWS).filter(k=>ROWS[k].steps);
 for(const id of ids){const r=ROWS[id],{t,z}=hint(id),N=z.solve.statements.length,verb=r.verb==='cut'?/베(세요|어)/:/서(세요|서)/;n++;if(!verb.test(t)||/표식|둘레의|\(C\)|(^|[^A-Za-z])[CE]([^A-Za-z]|$)/.test(t)||!t.endsWith('(0/'+N+')'))bad.push([id,t]);
  const noun=r.label.split(' ').filter(w=>!/^(앞|곁)$/.test(w)).pop();if(!t.includes(noun))bad.push([id,'물건 이름 없음',noun,t]);
  const head=String(z.solve.hint||'').split(' · ')[0];if(head&&!/둘레의/.test(head)&&!t.includes(head.replace(/[.]$/,'')))keep.push([id,head,t]);
  const q=hint(id,{},d=>d.x.g.set(false)).t,c=hint(id,{coop:'host'}).t;if(!/둘레의/.test(q)||!/둘레의/.test(c))off.push([id,q,c]);}
 ok('대면 '+n+'구역 모두 베기인지 서기인지, 무엇에 하는지를 말한다',n===15&&!bad.length,bad);ok('안내의 앞 문장(그 보스가 왜 안 쓰러지는지)은 그대로다',!keep.length,keep);ok('기믹을 끄거나 협동이면 예전 안내 그대로다',!off.length,off);});
T('서는 물건은 옆으로 비켜 있다',()=>{/* 심사 권고 2: 서는 자리와 물건이 겹쳐 영웅이 물건의 3분의 1에서 절반을 가렸다. 영웅은 단상 쪽에서 다가오므로 물건을 단상 반대쪽 옆으로 민다. 표식(누르는 자리·화살표)은 그대로 */
 const near=[],far=[],moved=[];let n=0;
 for(const id of ['sz115-S02-8','sz115-S04-14','sz115-S06-5','sz115-S07-3']){const d=dream(id,{px:4,py:26}),x=d.x;x.run(.6);for(const p of x.E.room.props.filter(p=>p.r115Stmt!=null)){const s=p.r1640,q=x.E.pr(p.x,p.y),o=x.E.pr(p.x+s.ox,p.y+s.oy),c=x.E.pr(15,15),dx=o.x-q.x,dy=o.y-q.y;n++;
   if(Math.abs(dx)<18||Math.abs(q.x-c.x)>4&&Math.sign(dx)!==Math.sign(q.x-c.x)||dy>-12)near.push([id,p.r115Stmt,dx,dy]);if(Math.hypot(s.ox,s.oy)>1.2)far.push([id,s.ox,s.oy]);if(s.x!==p.x||s.y!==p.y)moved.push(id);}}
 ok('네 구역 '+n+'개 물건이 모두 단상 반대쪽 옆·뒤로 비켜 있다',n>=12&&!near.length,near);ok('그래도 자리에서 1.2칸 안이라 그 물건 앞에 선 것으로 보인다',!far.length,far);ok('서는 자리는 표식 자리 그대로다',!moved.length,moved);
 const d=dream('sz115-S01-5'),s=(d.x.run(.5),d.mk(0).r1640);ok('베는 물건은 표식 자리에 그대로 있다',s.ox===0&&s.oy===0,[s.ox,s.oy]);});
T('몹 무리 속에서도 물건이 먼저 보인다',()=>{/* 심사(8.41) 권고 4: S06-3 케이블·S06-18 동력 이음은 몹 여럿이 앞을 덮어 물건을 찾기 어려웠다. 지금 풀 물건을 앞에서 덮는 몹 그림만 옅게 하고, 때리려는 몹은 덜 옅게 한다 */
 const vm=require('vm'),go=(id,o={})=>{const d=dream(id),x=d.x;if(!o.boss)d.r().samongR103.boss=null;
  vm.runInContext(`{const b=drawEnemy;drawEnemy=e=>{b(e);const q=project(e.x,e.y);ctx.commands.push({kind:'image',owner:{kind:'enemy',id:'enemy:'+e.id},image:{id:e.id},sourcePath:e.id,style:{globalAlpha:.9},points:[[q.x-30,q.y-70],[q.x+30,q.y-70],[q.x+30,q.y],[q.x-30,q.y]]},{kind:'path',owner:{kind:'enemy',id:'enemy:'+e.id},tag:'bar:'+e.id,style:{globalAlpha:1}});};window.__al=()=>Object.fromEntries(ctx.commands.filter(c=>c.sourcePath||c.tag).map(c=>[(c.tag?'bar:':'')+(c.sourcePath||c.tag).split(':').pop(),c.style.globalAlpha]));}`,x.c);
  if(o.boss){d.e.hp=d.e.maxHp*.65;}else d.S.kills=26;x.run(1.6);const a=x.g.active();if(!a)return null;const s=a.spots[0];const put=(id,dx,dy,p={})=>{const m=x.E.mk(id,s.x+dx,s.y+dy,{cd:99,...p});m.hp=900;m.boss=!!p.boss;return m;};
  return {d,x,s,put,see:sec=>{x.run(sec,()=>{x.E.draw();return true;});x.E.draw();return x.w.__al();}};};
 for(const id of ['sz115-RD-6','sz115-RA-4']){const k=go(id);if(!k){ok(id+' 물건이 나온다',false);continue;}const f=k.put('front',.35,.45),b=k.put('behind',-.5,-.5),far=k.put('far',4,-4),h=k.put('hit',.2,.6);const still=()=>{f.x=k.s.x+.35;f.y=k.s.y+.45;b.x=k.s.x-.5;b.y=k.s.y-.5;far.x=k.s.x+4;far.y=k.s.y-4;h.x=k.s.x+.2;h.y=k.s.y+.6;h.attack={at:0};};
  const run=sec=>{let o;for(let i=0;i<sec*10;i++){still();o=k.see(.1);}return o;};let q=run(.8);ok(id+' 물건을 앞에서 덮는 몹만 절반 아래로 옅다',q.front>0&&q.front<=.46&&q.behind===.9&&q.far===.9,q);ok(id+' 때리려는 몹은 덜 옅다(공격이 읽히게)',q.hit>=.6&&q.hit<.9,q);ok(id+' 체력 막대는 그대로다',q['bar:front']===1,q);
  k.x.g.finish();q=run(1);ok(id+' 풀고 나면 제 진하기로 돌아온다',q.front===.9&&q.hit===.9,q);ok(id+' 오류 없음',!k.x.g.inspect().lastError,k.x.g.inspect().lastError);}
 const c=go('sz115-S06-3',{boss:true});if(!c)ok('케이블이 나온다',false);else{const e=c.d.e;let q;for(let i=0;i<8;i++){e.x=c.s.x+.3;e.y=c.s.y+.4;q=c.see(.1);}ok('보스 몸은 옅게 하지 않는다',q[e.id.split(':').pop()]===.9,q);
  const m=c.put('pop',.35,.45);const a=[];for(let i=0;i<6;i++){m.x=c.s.x+.35;m.y=c.s.y+.45;a.push(c.see(.05).pop);}ok('한 번에 툭 바뀌지 않고 서서히 옅어진다',a[0]>.6&&a[5]<a[0]&&a.every((v,i)=>!i||v<=a[i-1]+1e-9),a);/* 실제 화면: 네댓이 한자리에 겹치면 하나씩 .42 로 옅게 해도 쌓여서 물건이 다시 안 보였다 → 겹친 수만큼 더 옅게, 그래도 몹 하나하나는 보이게 */
  const pile=[m,...['p1','p2','p3'].map(n=>c.put(n,.35,.45))];let z;for(let i=0;i<10;i++){pile.forEach((e,j)=>{e.x=c.s.x+.3+j*.05;e.y=c.s.y+.45+j*.05;});pile[3].attack={at:0};z=c.see(.1);}const thru=['pop','p1','p2'].reduce((v,n)=>v*(1-z[n]),1);ok('셋이 겹쳐도 물건이 절반 가까이 비친다',thru>=.45,[+thru.toFixed(2),z]);ok('겹친 몹도 하나하나는 보이고, 때리려는 몹은 더 또렷하다',z.p1>=.18&&z.p3>=.45&&z.p3>z.p1*1.8,z);
  pile.slice(1).forEach(e=>{e.x+=6;e.y-=6;e.attack=null;});c.x.g.set(false);for(let i=0;i<3;i++){m.x=c.s.x+.35;m.y=c.s.y+.45;q=c.see(.1);}ok('끄면 손대지 않는다',q.pop===.9,q);}});
T('휴대폰에서 보스 이름 줄이 체력 막대와 겹치지 않는다',()=>{/* 심사 권고 5: 844×352 에서 보스가 위쪽에 서면 머리 위 이름 줄이 보스 체력 막대 뒤로 반쯤 들어가 글자가 겹쳐 보였다. 막대에 같은 이름이 있으니 겹친 줄은 쉰다 */
 const vm=require('vm'),UI={stage:[0,0,844,352],bossbar:[272,8,572,69]};const go=(top,ui=UI)=>{const d=dream('sz115-S01-5'),x=d.x,old=x.doc.getElementById,rect=id=>()=>({left:ui[id][0],top:ui[id][1],right:ui[id][2],bottom:ui[id][3],width:ui[id][2]-ui[id][0],height:ui[id][3]-ui[id][1]});x.E.size(844,352,.8);x.doc.body.getBoundingClientRect=rect('stage');x.doc.getElementById=id=>id==='stage'?x.doc.body:ui[id]?{id,getBoundingClientRect:rect(id)}:old.call(x.doc,id);
  x.run(.3);x.E.draw();const y0=vm.runInContext('ctx.commands.find(c=>c.kind==="text"&&c.text==='+JSON.stringify(d.e.name)+').point',x.c),k=x.E.pr(1,1).y-x.E.pr(0,0).y,kx=x.E.pr(1,0).x-x.E.pr(0,0).x,dx=(422-y0[0])/kx/2,dy=(top-y0[1])/k;d.e.x+=dx+dy;d.e.y+=-dx+dy;
  const seen=()=>{for(let i=0;i<3;i++)x.E.draw();return vm.runInContext('ctx.commands.filter(c=>c.kind==="text"&&c.text==='+JSON.stringify(d.e.name)+').map(c=>[c.point[0],c.point[1],c.style?.globalAlpha??1])',x.c);};return {x,d,q:seen()};};
 let r=go(55);ok('막대와 겹치는 줄은 보이지 않는다',r.q.length===1&&Math.abs(r.q[0][1]-55)<3&&r.q[0][2]===0,r.q);ok('재 둔 이름 자리는 그대로 남아 이름표가 비켜 선다',Math.abs(r.x.g.nameLine(r.d.e)-55)<3,r.x.g.nameLine(r.d.e));r=go(140);ok('막대 아래에서는 그대로 보인다',r.q.length===1&&r.q[0][2]===1,r.q);r=go(55,{stage:UI.stage});ok('막대가 없으면 그대로 보인다',r.q.length===1&&r.q[0][2]===1,r.q);ok('오류 없음',!r.x.g.inspect().lastError);});
T('배선',()=>{const src=C('samong-r103.js');ok('R103 이 진행 문(useProp)을 연다',/useProp:/.test(src));const fs=require('fs'),path=require('path');ok('CI 가 이 검사를 돌린다',/r1643-cpu-check\.cjs/.test(fs.readFileSync(path.join(__dirname,'..','..','..','.github','workflows','pages.yml'),'utf8')));
 const RT=path.join(__dirname,'..','..','runtime-text');for(const f of ['boss-gimmick-data-r1640.js','boss-gimmick-r1640.js','boss-stage-r1641.js','samong-r103.js','samong-boss-own-r1464.js'])ok('배포 사본이 같다 '+f,(()=>{try{return fs.readFileSync(path.join(RT,f),'utf8')===C(f);}catch(_){return false;}})());});
console.log(pass+'/'+(pass+bad)+' 통과');process.exitCode=bad?1:0;

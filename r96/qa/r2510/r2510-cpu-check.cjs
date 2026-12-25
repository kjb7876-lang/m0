// R2510 보스 기믹을 풀어야 이기는 규칙 — 모의 세계 검사(화면·실제 승률 검증 아님). 실행: node r96/qa/r2510/r2510-cpu-check.cjs [묶음 이름 정규식]
const {world,C}=require('../r1640/world.cjs');
const only=process.argv[2]?new RegExp(process.argv[2]):null;let pass=0,total=0;
const ok=(n,c,x)=>{total++;if(c)pass++;else console.log('  실패 · '+n+(x!==undefined?' → '+(JSON.stringify(x)||String(x)).slice(0,400):''));};
const T=(n,f)=>{if(only&&!only.test(n))return;console.log('['+n+']');try{f();}catch(e){total++;console.log('  실패 · 예외 '+String(e?.stack||e).slice(0,500));}};
const near=(a,b,d=1e-6)=>Math.abs(a-b)<=d,TIER=['easy','normal','hard','nightmare'];
const M=x=>x.w.__STORYWORLD_GIMMICK_MUST_R2510__;
/* 보스 옆에서 싸움을 시작한다. 보스는 스스로 때리지 않고(cd 99) 영웅은 매 틱 회복 */
function fight(tier,o={},boss={}){const x=world({zone:'dist00',...o}),row=x.data.ROWS[o.zone||'dist00'];if(tier)x.E.room.difficultyR63=tier;x.e=x.E.mk(row.ids[0],18,15,{cd:99,...boss});x.keep=E=>{E.player.hp=E.player.maxHp=1e6;};x.keep(x.E);x.E.hit(x.e,1);x.run(.1);x.e.hp=640;x.run(1,x.keep);return x;}
const took=(x,v=10,e=x.e)=>{const h=e.hp;x.E.hit(e,v);const d=h-e.hp;e.hp=h;return d;};
/* 물건이 있는 동안 n번째 벌이 올 때까지 */
const untilPulse=(x,n,max=16)=>{let c=0;const t=x.run(max*n,E=>{x.keep(E);return !((x.g.active()?.n??0)>=n||(!x.g.active()&&++c>1));});return t;};
const kindZone=(k,x=world({}))=>Object.keys(x.data.ROWS).find(z=>x.data.ROWS[z].verb==='cut'&&x.data.ROWS[z].n===1&&!x.data.ROWS[z].at&&M(x)?.kindOf(z)===k);

T('표',()=>{const x=world({}),m=M(x);ok('규칙 파일이 있다',!!m);if(!m)return;const zones=[...Object.keys(x.data.ROWS),...Object.keys(x.data.MORE)];
 const bad=zones.filter(z=>!['ward','mend','rage'].includes(m.kindOf(z)));ok('이야기 보스 '+zones.length+'곳 모두 벌이 정해져 있다',!bad.length&&zones.length===53,[zones.length,bad]);
 for(const k of ['ward','mend','rage'])ok(k+' 을 쓰는 보스가 열 곳 이상',zones.filter(z=>m.kindOf(z)===k).length>=10,zones.filter(z=>m.kindOf(z)===k).length);
 const R=TIER.map(t=>m.RULES[t]);ok('난이도 넷',R.every(Boolean));for(let i=1;i<4;i++)ok(TIER[i]+' 은 '+TIER[i-1]+' 보다 단단하고 벌이 크다',R[i].take<R[i-1].take&&R[i].mend>R[i-1].mend&&R[i].rage>R[i-1].rage&&R[i].floor<R[i-1].floor,R[i]);
 ok('모르는 난이도 값은 보통으로 본다',m.tierOf('??')==='normal'&&m.tierOf(undefined)==='normal'&&m.tierOf('constructor')==='normal');});

T('물건이 있는 동안 단단하다',()=>{let last=1.01;for(const t of TIER){const x=fight(t),a=x.g.active();ok(t+' 물건이 나온다',!!a);const k=took(x)/10;ok(t+' 받는 피해가 줄고, 난이도가 높을수록 더 준다('+k.toFixed(2)+')',k<last-.05&&k>0,k);last=k;
  const o=x.E.mk('other',19,15,{boss:false,cd:99});ok(t+' 곁의 다른 적은 그대로',near(took(x,10,o),10));x.g.finish();x.run(.05,x.keep);ok(t+' 풀면 빈틈: 받는 피해 1.5배',near(took(x),15),took(x));x.run(3.2,x.keep);ok(t+' 빈틈이 끝나면 원래대로',near(took(x),10),took(x));}
 const b=fight('hard');b.e.hp=700;const y=world({zone:'dist00'});y.E.room.difficultyR63='nightmare';y.e=y.E.mk('dist00-boss',18,15,{cd:99});y.E.hit(y.e,1);y.e.hp=700;y.run(1);ok('경계: 물건이 나오기 전(체력 70%)에는 그대로',!y.g.active()&&near(took(y),10));});

T('쉬움: 만회할 수 있다',()=>{const x=fight('easy');x.run(10.5,x.keep);ok('12초 전에는 남아 있다',!!x.g.active());x.run(2,x.keep);ok('12초가 지나면 스스로 사라진다',!x.g.active()&&x.g.inspect().stats.missed===1);ok('다음 기믹까지 화살표도 원래대로',x.E.nav()===null);x.run(9,x.keep);ok('벌은 잠깐뿐: 9초 뒤에는 평소대로 맞고',near(took(x),10),took(x));ok('체력은 최대의 5% 넘게 돌아오지 않는다',x.e.hp<=690,x.e.hp);
 x.run(12,x.keep);ok('20초쯤 뒤에 한 번 더 나온다',!!x.g.active());
 /* 끝까지 하나도 안 풀어도 진행된다 */const y=fight('easy');let t=0;t=y.run(400,E=>{y.keep(E);if(!(y.e.hp>0))return false;y.E.hit(y.e,1000/60/80);});/* 1초에 최대 체력의 1.25% */ok('기믹을 하나도 안 풀어도 쓰러뜨릴 수 있다('+t.toFixed(0)+'초)',!(y.e.hp>0)&&y.g.inspect().stats.solved===0&&t<90,[t,y.e.hp]);});

T('보통부터: 풀 때까지 남는다',()=>{for(const t of ['normal','hard','nightmare']){const x=fight(t);x.run(60,x.keep);const a=x.g.active();ok(t+' 1분을 버텨도 물건이 그대로 있다',!!a&&a.n>=3,a);ok(t+' 화살표가 계속 가리킨다',!!x.E.nav());const k=took(x)/10;x.g.finish();x.run(3.3,x.keep);ok(t+' 늦게라도 풀면 단단함이 걷힌다',k<.75&&near(took(x),10),[k,took(x)]);ok(t+' 오류 없음',x.g.inspect().stats.errors===0&&M(x).inspect().stats.errors===0,[x.g.inspect().lastError,M(x).inspect().lastError]);}});

T('벌: 더 단단해짐',()=>{const z=kindZone('ward');for(const t of ['normal','hard','nightmare']){const x=fight(t,{zone:z}),k=[took(x)/10];for(let n=1;n<=3;n++){untilPulse(x,n);k.push(took(x)/10);}ok(t+' 벌마다 더 단단해진다',k[1]<k[0]&&k[2]<=k[1]&&k[3]<=k[2],k);x.run(120,x.keep);const f=took(x)/10;ok(t+' 바닥 아래로는 안 내려간다',f>=M(x).RULES[t].floor-1e-9&&f>0,f);}});
T('벌: 상처가 아묾',()=>{for(const t of TIER){const x=fight(t,{zone:kindZone('mend')}),h=x.e.hp;untilPulse(x,1);const up=(x.e.hp-h)/x.e.maxHp;ok(t+' 벌이 오면 체력이 돌아온다('+(up*100).toFixed(0)+'%)',near(up,M(x).RULES[t].mend,1e-6),up);x.run(200,x.keep);ok(t+' 경계: 아무리 버텨도 체력 80%를 넘겨 채우지 않는다',x.e.hp<=x.e.maxHp*.8+1e-6,x.e.hp);}
 const y=fight('nightmare',{zone:kindZone('mend')});y.e.hp=950;y.run(14,y.keep);ok('이미 80%가 넘으면 깎이지도 않는다',y.e.hp>=950,y.e.hp);const n=fight('normal',{zone:kindZone('mend')}),h=n.e.hp;n.run(120,n.keep);ok('보통은 물건 하나에 벌이 세 번까지',near((n.e.hp-h)/n.e.maxHp,M(n).RULES.normal.mend*3,1e-6),(n.e.hp-h)/n.e.maxHp);});
T('벌: 공격이 거세짐',()=>{const z=kindZone('rage'),pain=(x,src)=>{const p=x.E.player;p.invincible=0;p.guard=false;const h=p.hp;x.E.hurt(100,src);const d=h-p.hp;p.hp=h;return d;};for(const t of ['normal','hard','nightmare']){const x=fight(t,{zone:z});ok(t+' 벌이 오기 전에는 그대로',near(pain(x,x.e),100));untilPulse(x,1);const a=pain(x,x.e);ok(t+' 벌이 오면 보스가 더 아프게 때린다',near(a,100*(1+M(x).RULES[t].rage),1e-6),a);const o=x.E.mk('other',19,15,{boss:false,cd:99});ok(t+' 다른 적의 공격은 그대로',near(pain(x,o),100));ok(t+' 보스가 쏜 것도 거세다',near(pain(x,{owner:x.e.id}),a));x.run(200,x.keep);const f=pain(x,x.e);ok(t+' 끝없이 세지지는 않는다',f<=100*(1+M(x).RULES[t].rageMax)+1e-6&&f>=a,f);x.g.finish();x.run(.1,x.keep);ok(t+' 풀면 원래대로',near(pain(x,x.e),100));}});

T('벌의 간격',()=>{const x=fight('hard'),seen=[];x.g.on(q=>{if(q.type==='pulse')seen.push([x.E.time,q.n,q.kind]);});x.run(40,x.keep);ok('벌이 고르게 온다',seen.length===3&&seen.every((q,i)=>!i||near(q[0]-seen[i-1][0],M(x).RULES.hard.every,.05)),seen);
 const y=fight('hard');y.run(5,y.keep);const u=y.g.active().until-y.E.time;y.E.player.x=2;y.e.x=28;y.run(6,y.keep);const v=y.g.active()?y.g.active().until-y.E.time:null;ok('보스에게서 멀리 물러나 있는 동안은 시간이 안 간다',v!==null&&near(u,v,.2),[u,v]);
 const w=fight('hard');w.E.storyScene={part:'x'};const u2=w.g.active().until;w.E.storyScene=null;w.E.modal=true;w.run(20);w.E.modal=false;ok('창이 떠 있는 동안은 시간이 안 간다',w.g.active()?.until===u2&&w.g.active().n===0);});

T('벌이 오면 보스가 몸짓을 한다(새 3D 보스)',()=>{const calls=[],x=fight('hard',{win:{__STORYWORLD_BOSS3D_R1590__:{act:(e,k)=>{calls.push([e.id,k]);return {dur:1};}}}});ok('벌이 오기 전에는 부르지 않는다',calls.length===0,calls);x.run(26,x.keep);ok('벌마다 한 번씩 포효',calls.length===2&&calls.every(c=>c[0]===x.e.id&&c[1]==='roar'),calls);
 const y=fight('hard',{win:{__STORYWORLD_BOSS3D_R1590__:{act:()=>null}}});y.run(14,y.keep);ok('3D 가 꺼져 있어도 벌은 온다',y.g.active()?.n===1&&M(y).inspect().stats.errors===0);});

T('닿을 수 없는 물건',()=>{/* 물건이 나온 뒤에 길이 막힌다(닫히는 문, 무너진 바닥) */for(const t of ['normal','nightmare']){const x=fight(t),s={...x.g.active().spots[0]};x.w.__shut=[s.x-1,s.y-1,s.x+1,s.y+1];x.run(7,x.keep);const a=x.g.active(),q=a?.spots[0];ok(t+' 닿을 수 없게 되면 갈 수 있는 자리로 옮긴다',!!q&&Math.hypot(q.x-s.x,q.y-s.y)>1&&x.E.path(x.E.player,q).length>0,[s,q]);const p=x.E.room.props.filter(v=>v.r1640);ok(t+' 물건 그림도 함께 옮긴다',p.length===1&&Math.hypot(p[0].x-p[0].r1640.ox-q.x,p[0].y-p[0].r1640.oy-q.y)<1e-6);}
 const y=fight('nightmare');y.w.__shut=[-9,-9,99,99];y.run(8,y.keep);ok('둘 자리가 하나도 없으면 물건을 치우고 단단함도 걷는다',!y.g.active()&&near(took(y),10),y.g.active());y.w.__shut=null;y.run(8,y.keep);ok('자리가 생기면 다시 나온다',!!y.g.active());
 const z=fight('hard');z.e.x=26;z.e.y=26;z.E.player.x=25;z.E.player.y=24;const o={...z.g.active().spots[0]};z.run(5,z.keep);const q=z.g.active()?.spots[0];ok('싸움이 멀리 옮겨 가면 물건도 따라온다',!!q&&Math.hypot(q.x-25,q.y-24)<9,[o,q]);});

T('여러 개짜리 물건',()=>{const x=fight('hard',{zone:'dist01'}),a=x.g.active();ok('두 개가 나온다',a?.spots.length===2,a);const s=a.spots[0];x.E.player.x=s.x+.6;x.E.player.y=s.y;x.run(3,E=>{x.keep(E);E.attack(true);return x.g.active()?.left===2;});ok('하나를 부숴도 아직 단단하다',x.g.active()?.left===1&&took(x)<5,x.g.active());const r=x.g.active().spots.find(v=>!v.done);x.w.__shut=[r.x-1,r.y-1,r.x+1,r.y+1];x.run(7,x.keep);const b=x.g.active();ok('남은 하나만 옮긴다(부순 것은 그대로 부서진 것)',b&&b.left===1&&b.spots.filter(v=>v.done).length===1,b);});

T('정리',()=>{const x=fight('nightmare');untilPulse(x,1);x.E.hit(x.e,1e9);x.run(.2,x.keep);ok('그래도 쓰러뜨리면 바로 걷힌다',!x.g.active()&&x.E.nav()===null&&!x.E.room.props.some(p=>p.r1640&&p.r1640.broke==null));
 const y=fight('hard',{zone:kindZone('rage')});untilPulse(y,2);const old=y.e;y.E.room={id:'dist02',layer:'STORY',difficultyR63:'hard',enemies:[old],props:[],engaged:false,objective:{x:5,y:5}};y.E.zone='dist02';y.run(.2,y.keep);ok('지역을 떠나면 벌도 남지 않는다',!y.g.active()&&near(took(y,10,old),10));
 const z=fight('hard');untilPulse(z,2);z.e.hp=z.e.maxHp;z.run(.2,z.keep);ok('보스가 다시 가득 차면 처음부터',!z.g.active()&&near(took(z),10));
 const w=fight('easy',{zone:kindZone('ward')});untilPulse(w,1);w.run(.1,w.keep);ok('쉬움의 벌은 사라진 뒤 잠깐 남는다',!w.g.active()&&took(w)<10);w.E.time=w.E.time-30;w.run(.1,w.keep);ok('불러오기로 시간이 되돌아가면 남은 벌도 없다',near(took(w),10),took(w));});

T('벌이 없는 곳',()=>{const c=world({zone:'dist00',cinema:true});c.E.room.difficultyR63='nightmare';c.e=c.E.mk('dist00-boss',18,15,{cd:99});c.E.hit(c.e,1);c.run(.1);c.e.hp=640;c.E.guide=false;c.run(1);ok('영화 모드: 이야기 흐름이 정한 싸움이라 단단해지지 않는다',!!c.g.active()&&near(took(c),10),took(c));c.run(13);ok('영화 모드: 12초 뒤 예전처럼 사라진다',!c.g.active()&&near(c.e.hp,640));
 const d=world({zone:'dist00',store:{'storyworld.r2510.must':'{"on":false}'}});d.E.room.difficultyR63='nightmare';d.e=d.E.mk('dist00-boss',18,15,{cd:99});d.E.hit(d.e,1);d.run(.1);d.e.hp=640;d.run(1,E=>{E.player.hp=1e6;});ok('끄면 예전 규칙(벌 없음)',!!d.g.active()&&near(took(d),10));
 for(const m of ['host','guest']){const x=fight('hard',{coop:m});ok('협동('+m+')에는 기믹이 없으니 벌도 없다',!x.g.active()&&near(took(x),10));}});

T('길잡이',()=>{for(const t of TIER)for(const z of ['dist00','dist01','dist05','dist03']){const x=fight(t,{zone:z,guide:true});const s=x.run(20,E=>{x.keep(E);return !x.g.inspect().stats.solved;});ok(t+' '+z+' 길잡이가 스스로 푼다('+s.toFixed(1)+'초)',x.g.inspect().stats.solved===1&&x.g.inspect().stats.forced===0,x.g.inspect().stats);}});

T('결과: 난이도마다 풀 때와 안 풀 때',()=>{/* 이 세계의 숫자일 뿐 실제 승률이 아니다. 초당 최대 체력 2% 로 때리고, 광폭화처럼 30% 아래에서 초당 .6% 가 낫는 보스 */const go=(tier,solve,zone)=>{const x=fight(tier,{zone});let at=null;const t=x.run(300,E=>{x.keep(E);if(!(x.e.hp>0))return false;const a=x.g.active();if(solve&&a){at??=E.time;if(E.time-at>3){x.g.finish();at=null;}}E.hit(x.e,x.e.maxHp*.02/60);if(x.e.hp>0&&x.e.hp<x.e.maxHp*.3)x.e.hp+=x.e.maxHp*.006/60;});return x.e.hp>0?Infinity:t;};
 for(const k of ['ward','mend','rage']){const z=kindZone(k),r=TIER.map(t=>[go(t,true,z),go(t,false,z)]);console.log('  '+k,JSON.stringify(TIER.map((t,i)=>t+' '+r[i].map(v=>v===Infinity?'못 깸':v.toFixed(0)+'초').join('/'))));
  ok(k+' 제때 풀면 어느 난이도에서도 1분 안에',r.every(v=>v[0]<60),r);ok(k+' 쉬움은 안 풀어도 깨진다(1.6배 안)',r[0][1]<r[0][0]*1.6,r[0]);ok(k+' 보통은 안 풀면 1.3배 넘게 걸리지만 깨진다',r[1][1]>r[1][0]*1.3&&r[1][1]<300,r[1]);ok(k+' 어려움은 안 풀면 5분 안에 못 깬다',r[2][1]===Infinity,r[2]);ok(k+' 악몽은 안 풀면 5분 안에 못 깬다',r[3][1]===Infinity,r[3]);}});

T('벌 글자(1차 심사)',()=>{const x=fight('hard',{zone:kindZone('mend')});ok('벌이 오기 전에는 머리 위 글자가 없다',M(x).sign()===null);untilPulse(x,1);const q=M(x).sign();ok('벌이 오면 보스 머리 위에 띄울 글자',q&&q.e===x.e&&/아문다 \+8%/.test(q.text),q);x.run(2,x.keep);ok('잠깐 뒤 사라진다',M(x).sign()===null);untilPulse(x,2);ok('다음 벌에 다시',!!M(x).sign());x.g.finish();x.run(.05,x.keep);ok('풀면 바로 지운다(빈틈과 겹치지 않는다)',M(x).sign()===null);
 const y=fight('normal');took(y);const s1=M(y).sign();ok('물건이 나온 뒤 처음 때리면 한 번 단단하다',s1&&/단단하다/.test(s1.text),s1);y.run(2,y.keep);took(y);ok('같은 물건에서는 되풀이하지 않는다',M(y).sign()===null);
 const st=C('boss-stage-r1641.js');ok('무대가 그 글자를 빈틈 다음 차례로 그린다',/MUST_R2510__\.sign/.test(st)&&st.indexOf("'빈틈',left/all")<st.indexOf('MUST_R2510__.sign'));});

T('줄의 재질',()=>{const pic=z=>{const x=fight('hard',{zone:z});x.run(1,x.keep);x.E.draw();return x.E.drawn.map(d=>d.img||d.art||'').filter(v=>/r2510/.test(String(v)));};const D=kindZone;const a=pic('dist00'),b=pic('u206');ok('뿌리·살이 있는 곳은 힘줄',a.length>0&&a.every(v=>/tether\.webp/.test(v)),a);ok('기계가 나오는 곳은 검은 전선',b.length>0&&b.every(v=>/tether-cable\.webp/.test(v)),b);});

T('줄 끝이 보스 몸 뒤로 들어간다',()=>{/* 떠 있는 보스는 발 자리에 줄이 끝나면 몸 앞으로 삐져나와 보인다 */const x=fight('hard',{zone:'u206'});x.run(1,x.keep);const q=x.w.__STORYWORLD_BOSS_GIMMICK_R1640__.active(),s=q.spots[0],TI=x.E.pr(1,0).x-x.E.pr(0,0).x;
 for(const [n,dx,dy] of [['왼쪽',3,0],['오른쪽',-3,0],['위',0,3],['아래',0,-3],['아주 가까이',.9,.2],['멀리',7,2]]){x.e.x=s.x+dx;x.e.y=s.y+dy;x.E.draw();const tip=x.w.__STORYWORLD_GIMMICK_MUST_R2510__.inspect().tip,f=x.E.pr(x.e.x,x.e.y);ok(n+': 끝이 발보다 .5~1.8칸 위',tip&&f.y-tip.y>=TI*.5&&f.y-tip.y<=TI*1.8,[tip,f,TI]);ok(n+': 끝이 몸 폭 안',tip&&Math.abs(tip.x-f.x)<=TI*1.1,[tip,f,TI]);}});

T('무한의 탑: 불려 나온 몹(R2511)',()=>{/* 탑 보스는 체력 75·50·25% 에서 몹을 부른다(R1489). 그 몹이 살아 있는 동안 보스가 단단하고, 다 쓰러뜨리면 빈틈 */
 const tower=(floor,o={})=>{const x=world({zone:'last303',win:{__STORYWORLD_TOWER_R1431__:{state:()=>({floor})}},...o});x.e=x.E.mk('last303-boss',18,15,{cd:99});x.e.towerR1431=true;x.E.hit(x.e,1);x.run(.1,x.keep);x.add=()=>{const q=x.E.mk('add',19,16,{boss:false,cd:99});q.towerR1431=false;q.towerAddR1489=true;return q;};return x;};
 const x=tower(12);ok('부르기 전에는 그대로',near(took(x),10),took(x));const a=x.add(),b=x.add();x.run(.1,x.keep);const k=took(x)/10;ok('몹이 살아 있으면 단단하다('+k.toFixed(2)+')',k<=.4&&k>0,k);ok('불려 나온 몹이 받는 피해는 그대로',near(took(x,10,a),10));
 const n=M(x).notice();ok('무엇을 해야 하는지 안내한다',n&&/몹/.test(n.todo),n);a.hp=0;a.deadRecorded=true;x.run(.1,x.keep);ok('하나만 쓰러뜨리면 아직 단단하다',near(took(x)/10,k),took(x));b.hp=0;b.deadRecorded=true;x.run(.1,x.keep);ok('모두 쓰러뜨리면 빈틈: 1.5배',near(took(x),15),took(x));ok('안내가 사라진다',M(x).notice()===null);x.run(3.2,x.keep);ok('빈틈이 끝나면 원래대로',near(took(x),10),took(x));
 const lo=tower(5);lo.add();lo.run(.1,lo.keep);const kl=took(lo)/10;ok('1~10층은 덜 단단하다('+kl.toFixed(2)+')',kl>k+.1&&kl<1,kl);
 const off=tower(12,{store:{'storyworld.r2510.must':'{"on":false}'}});off.add();off.run(.1,off.keep);ok('끄면 예전 그대로',near(took(off),10));
 const st=tower(12);st.e.towerR1431=false;st.add();st.run(.1,st.keep);ok('탑 보스가 아니면 상관없다',near(took(st),10));
 const nw=tower(12);const c=nw.add();nw.run(.1,nw.keep);took(nw);c.hp=0;nw.E.room={id:'dist02',layer:'STORY',enemies:[nw.e],props:[],engaged:false,objective:{x:5,y:5}};nw.E.zone='dist02';nw.run(.1,nw.keep);ok('경계: 층을 떠나면 빈틈도 단단함도 남지 않는다',near(took(nw),10),took(nw));});

T('화면에서 읽히기',()=>{const x=fight('hard');x.run(1,x.keep);x.E.draw();const texts=()=>x.E.drawn.filter(d=>d.text).map(d=>d.text);ok('물건 이름과 할 일',texts().some(t=>/굵은 뿌리 베기/.test(t)),texts());ok('물건과 보스를 잇는 줄을 프레임 시트로 그린다',x.E.drawn.some(d=>/r2510/.test(d.img||d.art||'')),x.E.drawn.filter(d=>d.img||d.art).map(d=>d.img||d.art).slice(0,8));
 const n=M(x).notice();ok('보스 체력 줄 안내: 무엇을 해야 하고 못 하면 어떻게 되는지',n&&/굵은 뿌리/.test(n.todo)&&/아문|아물/.test(n.cost)&&n.left>0&&n.left<=12,n);x.g.finish();x.run(.1,x.keep);ok('풀면 안내가 사라진다',M(x).notice()===null);
 const f=fight('hard',{win:{__STORYWORLD_FIRST_BOSS_R2460__:{owns:()=>true}}});f.run(1,f.keep);f.E.draw();ok('첫 보스 무대가 뿌리를 직접 그리면 줄은 쉰다',!f.E.drawn.some(d=>/r2510/.test(d.img||d.art||'')));
 const src=C('gimmick-must-r2510.js');ok('새 키를 듣지 않는다',!!src&&!/keydown|keyup|keys\.has/.test(src));});
console.log('R2510 CPU '+pass+'/'+total+' 통과');if(pass!==total)process.exitCode=1;

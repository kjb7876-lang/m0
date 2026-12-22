// R1546 CPU 검사: 윤서하 '겹친 시간'(R949)은 부른 서하가 다른 영웅으로 바뀌면 그 자리에서 걷힌다.
//  배경: SW-0027 화면 검사(hero-summon-v1/browser.mjs:538)가 가끔 실패했다. 앞 단계 서하가 확률로 부른 평행세계 영웅·시계가
//  영웅을 바꾼 뒤에도 7초 동안 새 영웅을 따라다니며 어깨 빛을 덮었다. 환도 만다라·슬레이어 격자·헌터 분대는 이미 영웅이 바뀌면 걷힌다.
// 가짜 엔진은 R949 검사의 것을 그대로 떼어 쓴다(같은 조건에서 견주려고). 못 떼면 실패한다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n);}};
const F='seoha-epoch-r949.js',src=fs.readFileSync(path.join(R,'client-source',F),'utf8');
ok('runtime copy matches source',src===fs.readFileSync(path.join(R,'runtime-text',F),'utf8'));
ok('CI runs this check',/qa\/r1546\/r1546-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8')));
const old=fs.readFileSync(path.join(R,'qa','r949','r949-cpu-check.cjs'),'utf8'),i0=old.indexOf(" const HIDS=["),i1=old.indexOf(" let g=env();");
if(i0<0||i1<i0)throw Error('R949 fixture moved');
const {env,mob,step,A,heroHit}=new Function('vm','src','F','C','ok',old.slice(i0,i1)+'\nreturn {env,mob,step,A,heroHit};')(vm,src,F,f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),ok);
const start=(kind,opt)=>{const g=env('seoha',opt);A(g).qaForce(kind);g.room.enemies.push(mob('a',12,10));heroHit(g,'a');return g;};
const live=g=>A(g).inspect().active!==null,hits=g=>g.hits.filter(h=>h.s&&h.s.r949).length;
for(const kind of ['heroes','arbelia','collapse']){
 // 정상 경로: 서하로 있는 동안은 끝까지 간다
 let g=start(kind);step(g,130,.05);ok(kind+': still running at 6.5s while Seoha stays',live(g));
 step(g,14,.05);ok(kind+': ends by itself after 7s',!live(g)&&g.room.props.length===0);
 for(const to of ['hwando','hunter','michaela']){
  g=start(kind);step(g,10,.05);ok(kind+'→'+to+': running before the swap',live(g));
  g.player.hero=to;step(g,1,.05);
  ok(kind+'→'+to+': cancelled on the first tick after the swap',!live(g)&&g.room.props.length===0&&A(g).inspect().acts===0&&A(g).inspect().stats.cancels===1);
  const n=hits(g),b=g.basics.length;step(g,80,.05);ok(kind+'→'+to+': no later damage or summoned attack',hits(g)===n&&g.basics.length===b&&!live(g)&&A(g).inspect().stats.errors===0);
 }
 // 경계: 바뀐 직후(첫 틱 전) · 바꿨다 돌아와도 대기(14초)를 건너뛰지 않는다
 g=start(kind);g.player.hero='hwando';step(g,1,.05);ok(kind+': swap before the first tick cancels too',!live(g));
 g.player.hero='seoha';A(g).qaForce(kind);step(g,10,.05);heroHit(g,'a');ok(kind+': swapping back does not skip the cooldown',!live(g)&&A(g).inspect().stats.procTotal===1);
}
// 회귀: 배치 영웅(R720)처럼 서하 몸이 따로 부른 것은 조종 영웅이 바뀌어도 그대로다
{const g=env();g.room.enemies.push(mob('a',12,10));
 vm.runInContext("var __real=player;var __body={...player,id:'body',x:14,y:10};Object.defineProperty(__body,'r720Ally',{value:true});player=__body;",g);A(g).qaForce('collapse');heroHit(g,'a');vm.runInContext('player=__real;player.hero="hwando"',g);
 step(g,10,.05);ok("another Seoha body's effect survives the player's swap",live(g)&&A(g).inspect().active.kind==='collapse');}
console.log(`\nR1546 CPU: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);

// R1786 계산 검사: '내 위치' 흰 타원(feet-r143)은 조종 영웅 발밑에 하나만. 배치(R720)·소환(R949·R952·R1157) 영웅 몸(r720Ally) 발밑에는 깔지 않는다.
//  이 몸들은 player 자리에 잠깐 끼워져 drawHero 를 '바깥 부름'으로 탄다 → R1785 의 안쪽 부름 막기로는 걸러지지 않았다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
function world({prefs=null,mode='off',throwOnce=false}={}){const log=[];let boom=throwOnce;
 const ctx={save(){},restore(){},beginPath(){},stroke(){log.push('ring@'+this.at);},ellipse(x,y){this.at=x+','+y;}};
 const sb={window:{__STORYWORLD_COOP_SIM_R62__:{mode:()=>mode}},localStorage:{getItem:()=>prefs,setItem(){}},document:{getElementById:()=>null},Math,Object,JSON,
  started:true,modal:false,zoom:1,ctx,project:(x,y)=>({x:x*10,y:y*10}),player:{hero:'hwando',x:1,y:2,hp:10},draw(){},
  drawHero(){log.push('body@'+sb.player.hero);if(boom){boom=false;throw new Error('그리기 실패');}}};
 vm.createContext(sb);vm.runInContext(C('feet-r143.js'),sb);
 // 실제 코드(R720·R949·R952·R1157)와 같은 길: 표지를 숨은 속성으로 붙인 몸을 player 자리에 끼우고 drawHero 를 부른다
 const mk=(hero,x,y)=>{const b={hero,x,y,hp:10};Object.defineProperty(b,'r720Ally',{value:true,enumerable:false});return b;};
 const as=(b,fn)=>{const p=sb.player;sb.player=b;try{return fn();}finally{sb.player=p;}};
 return {sb,log,mk,as,rings:()=>log.filter(s=>s.startsWith('ring@')),api:sb.window.__STORYWORLD_FEET_R143__};}
{const w=world();w.sb.drawHero();ok('정상: 조종 영웅 발밑에 하나, 몸보다 먼저',w.log.join()==='ring@10,20,body@hwando',w.log);}
{const w=world(),a=w.mk('slayer',5,5);w.as(a,()=>w.sb.drawHero());ok('배치·소환 영웅 몸: 타원 없음, 몸은 그대로 그린다',w.log.join()==='body@slayer',w.log);}
{const w=world(),L=['seoha','neon','michaela','lauren','hunter','slayer','gunner','hwando'].map((h,i)=>w.mk(h,i+3,i+4));
 for(const b of L.slice(0,4))w.as(b,()=>w.sb.drawHero());w.sb.drawHero();for(const b of L.slice(4))w.as(b,()=>w.sb.drawHero());
 ok('경계: 한 프레임에 배치 넷 → 조종 → 소환 넷이어도 타원은 조종 영웅 발밑 하나',w.rings().join()==='ring@10,20'&&w.log.filter(s=>s.startsWith('body@')).length===9,w.log);}
{const w=world(),base=w.sb.drawHero;let inner=false;const a=w.mk('ego',7,7);w.sb.drawHero=function(){base();if(!inner){inner=true;w.as(a,()=>base());inner=false;}};
 w.sb.drawHero();w.sb.drawHero();ok('경계: 조종 영웅 다음에 바로 동료를 그려도, 다음 프레임에 조종 영웅 타원이 다시 나온다',w.rings().join()==='ring@10,20,ring@10,20',w.log);}
{const w=world({throwOnce:true}),a=w.mk('neon',4,4);try{w.as(a,()=>w.sb.drawHero());}catch(_){}w.sb.drawHero();ok('경계: 동료 그리기가 실패해도 다음 조종 영웅 타원은 나온다',w.rings().join()==='ring@10,20',w.log);}
{const w=world();w.sb.player.hp=0;w.sb.drawHero();const d=w.rings().length;const c=world({mode:'duo'});c.sb.drawHero();const o=world({prefs:'{"ring":false}'});o.sb.drawHero();
 ok('회귀: 쓰러짐·협동·끄기에서는 예전처럼 타원 없음',d===0&&c.rings().length===0&&o.rings().length===0,[d,c.rings(),o.rings()]);}
{const w=world(),b={hero:'hwando',x:1,y:2,hp:10,r720Ally:false};w.as(b,()=>w.sb.drawHero());ok('회귀: 표지가 거짓이면 조종 영웅으로 본다',w.rings().length===1&&w.api.inspect().stats.errors===0,w.log);}
for(const [f,re] of [['hero-defense-r720.js',/defineProperty\(b,'r720Ally',\{value:true/],['seoha-epoch-r949.js',/defineProperty\(b,'r720Ally',\{value:true/],['hunter-squad-r952.js',/defineProperty\(b,'r720Ally',\{value:true/],['ego-summon-r1157.js',/defineProperty\(b,'r720Ally',\{value:true/]])ok('배치·소환 몸 표지가 그대로 있다: '+f,re.test(C(f)));
ok('실행본이 원본과 같다: feet-r143.js',fs.readFileSync(path.join(R,'runtime-text','feet-r143.js'),'utf8')===C('feet-r143.js'));
ok('배포 검사에 들어 있다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1786/r1786-cpu-check.cjs'));
console.log(`R1786 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);

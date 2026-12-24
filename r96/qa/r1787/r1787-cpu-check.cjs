// R1787 계산 검사: 조종 영웅이 페르소나일 때 3D 로 바꿀 '2D 몸'은 R1113 이 바꿔 끼운 그림(r1113)이다. 더 큰 이펙트 그림을 몸으로 고르지 않는다.
//  렌더러를 감싸는 차례가 켤 때마다 달라(R409 테두리·R1113 몸 바꾸기가 저마다 시간을 재며 감쌈) 테두리가 나중이면 몸 경로가 'r409:outline:…' 로 덮인다.
//  다른 영웅은 테두리 경로 끝의 영웅 이름(hero:슬레이어 …)으로 몸과 보호막 돔이 함께 빠진다. 페르소나는 그 이름이 라우렌이라 못 찾아 같은 규칙이 안 먹었다.
//  그러면 이름으로 못 찾아 '테두리 친 것 중 가장 큰 그림'을 골랐고, 오라 시트(4969)가 몸(3855)보다 커서 2D 몸이 3D 위에 남았다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),SRC=fs.readFileSync(path.join(R,'client-source','hwando-3d-r1302.js'),'utf8');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const a=SRC.indexOf('const commandArea='),b=SRC.indexOf('let caught=null',a);
const load=hero=>{const sb={HERO:hero,URL,WeakSet,Math,Number,String,Array,Infinity,decodeURIComponent,document:{baseURI:'https://x.test/m0/'}};vm.createContext(sb);vm.runInContext(SRC.slice(a,b)+';this.pick=heroCommands;this.nested=nestedCommands;this.main=typeof mainBody==="function"?mainBody:null;',sb);return sb;};
const box=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
const cmd=(tag,w,h,o={},own={})=>({tag,kind:'image',mutable:false,points:box(w,h),...o,owner:{kind:'hero',id:'hero:2',x:5,y:5,...own}});
const out=(tag,w,h,o,own)=>cmd(tag,w,h,{sourcePath:'r409:outline:hero:7:0,0,512,512:20:hero:lauren',r409Outlined:'hero',...o},own);
const swapped={r1113:true},fx={r1113tint:true,sourcePath:'r409:outline:hero:5:160,160,160,160:8:hero:lauren'};
const tags=(sb,list,hint)=>[...sb.pick(list,hint)].map(c=>c.tag).join();
const main=(sb,list,hint)=>{const L=sb.pick(list,hint);return sb.main?sb.main(L)?.tag:[...L].reduce((a,c)=>area(c)>area(a)?c:a).tag;};const area=c=>c.points[2][0]*c.points[2][1];
const P=load('persona'),HINT={x:5,y:5,id:'hero:2'};
// 잰 값: 몸 3855, 오라 시트 4969 (공개판 13a3831d 와 같은 코드, 라우렌 → 페르소나)
{const L=[out('돔',71,70,fx),out('몸',50,77,swapped)],both=t=>t.split(',').sort().join()==='돔,몸';
 ok('정상: 테두리가 나중인 판 — 더 큰 돔이 있어도 3D 자리는 바꿔 끼운 몸에서 얻는다',main(P,L)==='몸'&&main(P,[...L].reverse())==='몸'&&main(P,L,HINT)==='몸',[main(P,L),main(P,[...L].reverse()),main(P,L,HINT)]);
 ok('정상: 몸과 돔을 함께 뺀다(다른 아홉 영웅과 같음)',both(tags(P,L))&&both(tags(P,L,HINT)),tags(P,L));}
{const L=[cmd('몸',50,77,{...swapped,sourcePath:'r1113:assets/r1173/persona-walk-side.webp:6'})];
 ok('회귀: 테두리가 먼저인 판(몸에 테두리 없음)도 몸 하나',tags(P,L)==='몸'&&main(P,L)==='몸',tags(P,L));}
{const L=[out('배치 영웅 몸',90,120,{sourcePath:'r409:outline:hero:9:0,0,256,256:9:hero:slayer'},{id:'r720:1',x:9,y:9}),out('몸',50,77,swapped)];
 ok('경계: 옆에 더 큰 배치 영웅이 서 있어도 조종 영웅 몸만 뺀다',tags(P,L)==='몸'&&main(P,L)==='몸',tags(P,L));}
{const L=[out('스킬 탄',200,200,{...swapped,r1113tint:true}),out('몸',50,77,swapped)];
 ok('경계: 바꿔 끼운 스킬 탄(r1113 이면서 색칠됨)은 몸이 아니다',main(P,L)==='몸',main(P,L));}
{const L=[cmd('빛',90,90,{sourcePath:'assets/r100/sig-aura-red.webp',r1113tint:true}),out('몸',50,77,swapped)];
 ok('경계: 테두리 없는 영웅 이펙트(오라)는 지우지 않는다',tags(P,L)==='몸',tags(P,L));}
{const c=out('분신',50,77,swapped);P.nested.add(c);const L=[c,out('수묵 분신',50,77,swapped,{r945Clone:true}),out('뒷모습',50,77,swapped,{r350:true}),out('몸',50,77,swapped)];
 ok('회귀: 분신·수묵 분신·가림 유령은 여전히 지우지 않는다',tags(P,L)==='몸',tags(P,L));}
{const L=[out('돔',71,70,fx),out('라우렌 몸',60,60,{})];
 ok('경계: 페르소나 그림을 아직 못 받아 라우렌 몸이 그려지는 첫 순간에도 돔을 몸으로 고르지 않는다',main(P,L)==='라우렌 몸'&&tags(P,L).includes('라우렌 몸'),[main(P,L),tags(P,L)]);
 ok('회귀: 테두리 친 그림이 하나뿐이면 그것을 고른다',tags(P,[out('하나',60,60,{})])==='하나'&&tags(P,[out('하나',60,60,fx)])==='하나');
 ok('경계: 영웅 그림이 없으면 빈 목록',tags(P,[])===''&&tags(P,[cmd('적',50,77,{},{kind:'enemy'})])==='');}
for(const h of ['lauren','slayer','ego']){const S=load(h),L=[cmd('이펙트',90,90,{sourcePath:'assets/r1027/barrier.webp'}),cmd('몸',50,77,{sourcePath:'assets/r130/'+h+'/idle-e.webp'},{bodyPath:'assets/r130/'+h+'/idle-e.webp'})];
 ok('회귀: '+h+' 는 예전처럼 몸 경로로 고른다',tags(S,L)==='몸',tags(S,L));}
{const S=load('lauren'),L=[out('이펙트',71,70,{}),out('몸',50,77,{r1113:true})];ok('회귀: 다른 영웅의 고르기는 그대로다(이름이 붙은 것 모두, 가장 큰 것이 몸)',tags(S,L)==='이펙트,몸'&&main(S,L)==='이펙트',[tags(S,L),main(S,L)]);}
ok('실행본이 원본과 같다: hwando-3d-r1302.js',fs.readFileSync(path.join(R,'runtime-text','hwando-3d-r1302.js'),'utf8')===SRC);
ok('배포 검사에 들어 있다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1787/r1787-cpu-check.cjs'));
console.log(`R1787 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);

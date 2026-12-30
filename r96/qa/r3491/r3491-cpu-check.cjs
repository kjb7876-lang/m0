// R3491 판으로 세운 몹(표의 card:true)이 나타난 지 0.5초 뒤부터 2D 원화의 1.5~1.8배로 커졌다(학생 145→265 화소 칸).
//  원인: 처음 재는 값(sizeFrom)은 '몸 키'인데, 자리 잡은 크기를 따라가는 R2813 settleSize 는 '칸 전체'를 재어 둘을 견주었다 → 둘 다 몸 키로 잰다.
//  정상 = 2D 와 같은 키에 머묾, 2D 가 바뀌면 그만큼만 따라감 / 경계 = 옛 그림으로 어림한 몹·값이 빠진 판 / 회귀 = 판이 아닌 몹은 예전 셈 그대로(r2813)
const fs=require('fs'),path=require('path'),assert=require('assert'),{world,room0}=require('../mob3d/lib.cjs').tools;let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
const ROOT=path.resolve(__dirname,'../../..'),src=fs.readFileSync(ROOT+'/r96/client-source/mob-3d-hf-r1410.js','utf8'),A=world({room:room0('dist05')}).win.__STORYWORLD_MOB3D_R1410__,f=A.sizeFrom,g=A.settleSize,P=50;
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],quad=h=>[[0,0],[h,0],[h,h],[0,h]],row=(p,u)=>({sourcePath:p,points:quad(u*P)}),near=(a,b,e,m)=>ok(Math.abs(a/b-1)<=e,`${m}: ${a} ≠ ${b}`);
// 게임에 실린 판 몹 모두: GLB 에 적힌 몸 키로
const cards=[...src.matchAll(/^ (\w+):\{glb:'([^']+)',name:'([^']+)',.*card:true/gm)].map(m=>{const b=fs.readFileSync(ROOT+'/r96/runtime-text/'+m[2]),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));return {kind:m[1],name:m[3],card:(j.nodes||[]).map(o=>o.extras?.card).find(Boolean)};});
ok(cards.length>=1,'판 몹 '+cards.length);// 판을 거리장 모델로 하나씩 바꾸는 중이라 몇 종인지는 재지 않는다(R3831·R3832, 사용자 12-30 13:41Z)
const run=(i,k,card,sec,h,{t0=1,pose='idle'}={})=>{for(let q=0;q<sec*60;q++){const t=t0+q/60;i.pose=pose;g(i,[row('a/idle.webp',h(t-t0))],P,k,t,card);}};
for(const {kind,name,card} of cards){ok(card?.px>0,name+' 판 값');const K={size:/idle/},born=u=>{const i={hs:[],born:0,pose:'idle'};for(let q=0;q<8;q++)f(i,[row('a/idle.webp',u)],P,K,card,q,()=>.55);i.cellU=med(i.cs);return i;};
 const body=u=>u*card.px*200/512*(card.fit||1);
 {const i=born(4.5);near(i.targetU,body(4.5),1e-6,name+' 처음 키');run(i,K,card,3,()=>4.5);near(i.targetU,body(4.5),.001,name+' 3초 뒤에도 2D 와 같은 키');near(i.cellU,body(4.5),.001,name+' 배율 값도 그대로');}
 {const i=born(5.1);run(i,K,card,3,t=>t<.4?5.1-.6*t/.4:4.5);near(i.targetU,body(4.5),.012,name+' 2D 가 자리 잡으면 그 크기로');}
 {const i=born(4.5);run(i,K,card,2,()=>5.4,{pose:'attack'});near(i.targetU,body(4.5),1e-6,name+' 공격 중에는 재지 않음');}}
// 경계
{const card=cards[0].card,K={size:/idle/},i={hs:[],born:0,pose:'idle'};for(let q=0;q<8;q++)f(i,[row('a/idle.webp',4)],P,K,card,q,()=>.55);i.cellU=med(i.cs);const u=i.targetU;run(i,K,{px:NaN},2,()=>5.4);ok(i.targetU===u,'몸 키를 모르는 판은 손대지 않음');i.guess=true;run(i,K,card,2,()=>5.4,{t0:9});ok(i.targetU===u,'옛 그림으로 어림한 몹은 새 원화를 기다림');}
// 회귀: 판이 아닌 몹은 칸 전체로
{const K={size:/idle/},i={hs:[],born:0,pose:'idle'};for(let q=0;q<8;q++)f(i,[row('a/idle.webp',4)],P,K,undefined,q,()=>.55);i.cellU=med(i.cs);run(i,K,undefined,3,()=>4.6);near(i.cellU,4.6,.012,'판이 아닌 몹');}
// 게임이 정말 판 값을 넘기는가
ok(/settleSize\(i,rows,[^;]*kinds\[i\.kind\]\?\.card\)/.test(src)||/settleSize\([^;]*\.card\)/.test(src),'부르는 자리에서 판 값을 넘김');
ok(fs.readFileSync(ROOT+'/r96/runtime-text/mob-3d-hf-r1410.js','utf8')===src,'배포본 같음');ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r3491/r3491-cpu-check.cjs'),'CI 검사 줄');
console.log('R3491 cpu-check PASS '+n);

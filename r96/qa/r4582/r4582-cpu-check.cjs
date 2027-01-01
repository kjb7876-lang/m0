// R4582 기억의 기록 창 — 순수·자산 검사
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let bad=0,n=0;const ok=(k,v,d)=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+k+(d===undefined?'':' — '+JSON.stringify(d).slice(0,300)));};
const src=rd('client-source/windows-r4581.js'),w={},D={readyState:'loading',addEventListener(){},getElementById:()=>null,documentElement:{classList:{contains:()=>false}}};
vm.runInContext(src,vm.createContext({window:w,document:D,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},console,performance,setTimeout,requestAnimationFrame(){}}));
const {lead,split,voice}=w.__STORYWORLD_WINDOWS_R4581__.pure;
ok('첫 문장만 뽑음',lead(['문이 열리자 썩은 냄새가 밖으로 밀려 나왔다. 거실 바닥엔 페트병이 있었다.'])==='문이 열리자 썩은 냄새가 밖으로 밀려 나왔다.');
ok('첫 문장이 짧으면 다음 문장까지',lead(['내 이름은 윤서하. 내가 살던 세계에서는 명령을 입력했다. 끝.'])==='내 이름은 윤서하. 내가 살던 세계에서는 명령을 입력했다.');
ok('단계 이름만 적힌 마디는 건너뜀',lead(['제5단계 — 잔인한 구원','문이 닫혔고 아무도 말하지 않았다. 나는 기다렸다.'])==='문이 닫혔고 아무도 말하지 않았다.');
ok('줄바꿈은 빈칸으로, 길이를 늘려 달라면 더',lead(['그런데\n이상하게도 정원이 남아 있었다. 창에는 성상들이 비쳤다. 셋째.'],30)==='그런데 이상하게도 정원이 남아 있었다. 창에는 성상들이 비쳤다.');
ok('따옴표로 끝나는 문장, 마침표 없는 글, 빈 글',lead(['“누구 없습니까, 거기 아무도?” 나는 물었다.'])==='“누구 없습니까, 거기 아무도?”'&&lead(['마침표 없는 글'])==='마침표 없는 글'&&lead([])===''&&lead(null)===''&&lead([null,''])==='');
ok('소수점에서 문장을 자르지 않음',lead(['체온은 36.5도였고 그는 잠들어 있었다. 끝.'])==='체온은 36.5도였고 그는 잠들어 있었다.');
ok('부 이름 가르기',split('제1부 — 마지막 수호자 EGO').join('|')==='제1부|마지막 수호자 EGO'&&split('서장').join('|')==='|서장'&&split(null).join('|')==='|');
ok('대표 화자: 절반을 넘어야 함',voice(['가','가','나'])==='가'&&voice(['가','나'])===''&&voice(['가'])==='가'&&voice([])===''&&voice(['','',''])==='');
// 기억이 있는 지역(정본 차례)마다 줄에 쓸 작은 사진이 있는지
const order=rd('runtime-text/index.html').match(/"portalOrder":(\[[^\]]*\])/),zones=order?JSON.parse(order[1]).filter(z=>z!=='hub'&&z!=='village'):[];
ok('기억이 있는 지역의 작은 사진이 모두 있음',zones.length>=60&&zones.every(z=>fs.existsSync(path.join(R,'runtime-text/assets/r4180/map',z+'.webp'))),[zones.length,zones.filter(z=>!fs.existsSync(path.join(R,'runtime-text/assets/r4180/map',z+'.webp')))]);
const yml=fs.readFileSync(path.resolve(R,'../.github/workflows/pages.yml'),'utf8');ok('CI 에서 돌게 되어 있음',yml.includes('qa/r4582/r4582-cpu-check.cjs'));
console.log(`R4582 cpu: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);

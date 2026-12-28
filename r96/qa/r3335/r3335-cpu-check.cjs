// R3335 모바일·PC UI 최적화 — CPU 검사: 연결, 생존 윗줄 줄이기, 표시 글 모아 쓰기.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..');let bad=0,n=0;const ok=(k,v,d='')=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+k+(d!==''?' — '+JSON.stringify(d):''));};
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return'';}},F='ui-fit-r3335.js',src=rd('client-source/'+F),html=rd('runtime-text/index.html');
ok('모듈이 있음',src.length>0);const at=s=>html.split('\n').indexOf('<script src="./'+s+'"></script>');ok('기술 칸(R2300) 뒤에 한 줄로 한 번',at(F)>at('hud-craft-r2300.js')&&html.split(F).length===2,[at('hud-craft-r2300.js'),at(F)]);
for(const f of ['runtime-manifest.json','runtime-inputs.json'])ok(f+' 에 있음',rd(f).includes(F));ok('공개 확인 목록에 있음',fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8').includes(F));
ok('화면 전체 :has 를 쓰지 않음',!/(?:html|body|:root)[^\s{},]*:has\(/.test(src.replace(/\/\*[\s\S]*?\*\//g,'')));ok('Node.prototype 을 바꾸지 않음',!/(?:Node|Element|HTMLElement|DOMTokenList)\.prototype\s*[.\[]?\w*\s*=[^=>]|defineProperty\((?:Node|Element|HTMLElement|DOMTokenList)\.prototype/.test(src));
const m=/\/\*pure\*\/([\s\S]*?)\/\*end\*\//.exec(src);const S=m?vm.runInNewContext(m[1]+';shortLine'):()=>'';const L='무한 생존 · 본진 방어 · 악마화 나무의 정원 · 물결 1 떼몰이 · 몰려오는 적 · 둥지 4/4 · 처치 1';
ok('있는 말은 뺌',S(L,'악마화 나무의 정원')==='물결 1 떼몰이 · 몰려오는 적 · 둥지 4/4 · 처치 1',S(L,'악마화 나무의 정원'));ok('지역이 다르면 지역 이름은 남김',S(L,'다른 곳').startsWith('악마화 나무의 정원 · 물결 1'));
ok('강화 대기 글은 그대로',S(L+' · 강화 2 대기(9초)','악마화 나무의 정원').endsWith('강화 2 대기(9초)'));ok('회차가 있으면 회차는 남김',S('무한 생존 2회차 · 처치 3','')==='무한 생존 2회차 · 처치 3');ok('무한의 탑 글은 그대로',S('무한의 탑 · 3층 · 뿌리의 문지기 · 처치 2','x')==='무한의 탑 · 3층 · 뿌리의 문지기 · 처치 2');
ok('다 빠지면 원래 글',S('무한 생존 · 본진 방어','')==='무한 생존 · 본진 방어');ok('빈 글·없는 값에 안전',S('','')===''&&S(null,null)==='');
ok('작은 가로 휴대폰의 왼쪽 그림·목록은 폭 560 이상에서만(세로에서 글자판이 올라와 낮아져도 안 나옴)',/@media \(min-width:560px\) and \(max-width:760px\) and \(max-height:520px\)\{[^\n]*r2293Art/.test(src));
// 닫힌 창은 크기를 재지 않는다: 창이 닫혔는지 보는 줄이 재는 줄보다 앞
const hf=rd('client-source/hero-fit-r1240.js');const hp=hf.slice(hf.indexOf('function heroPanel('));ok('영웅 창 맞춤: 닫힘을 먼저 봄',hp.indexOf("contains('hidden')")>0&&hp.indexOf("contains('hidden')")<hp.indexOf('visible(P)'));
const nc=rd('client-source/narrative-corner-r1141.js');const po=nc.slice(nc.indexOf('const panelOpen='));ok('서사 상자: 닫힘을 먼저 봄',po.indexOf("contains('hidden')")>0&&po.indexOf("contains('hidden')")<po.indexOf('vis(p)'));
console.log(`R3335 cpu: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);

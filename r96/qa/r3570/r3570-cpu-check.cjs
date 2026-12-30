// R3570 버튼과 창 모양 통일 — CPU 검사: 연결, 빠진 컷신 화면, 남은 옛 모양.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..');let bad=0,n=0;const ok=(k,v,d='')=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+k+(d!==''?' — '+JSON.stringify(d):''));};
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return'';}},F='ui-one-shape-r3570.js',src=rd('client-source/'+F),html=rd('runtime-text/index.html'),lines=html.split('\n'),at=s=>lines.indexOf('<script src="./'+s+'"></script>');
ok('모듈이 있음',src.length>0);ok('보스 스킬 창(R3422) 뒤에 한 줄로 한 번',at(F)>at('boss-skill-window-r3422.js')&&html.split(F).length===2,[at('boss-skill-window-r3422.js'),at(F)]);
for(const f of ['runtime-manifest.json','runtime-inputs.json'])ok(f+' 에 있음',rd(f).includes(F));
ok('공개 확인 목록에 있음',rd('../scripts/verify-r96-public.py').includes(F));ok('자동 검사(pages.yml)에 있음',rd('../.github/workflows/pages.yml').includes('r96/qa/r3570/r3570-cpu-check.cjs'));
ok('화면 전체 :has 를 쓰지 않음',!/:has\(/.test(src));
// 건너뛰기 단추를 가진 화면은 모두 한 표에 있어야 한다(새 컷신을 만들고 빠뜨리면 여기서 걸린다)
const list=(/CINE=Object\.freeze\(\[([^\]]*)\]/.exec(src)||[,''])[1].match(/\w+/g)||[],miss=[];
for(const f of fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')&&f!==F)){const t=rd('client-source/'+f);if(!/skip[\s\S]{0,80}건너뛰기 ▸|'건너뛰기',\(\)=>finish/.test(t))continue;const id=(/root\.id=['"](\w+)['"]/.exec(t)||/\.id\s*=\s*['"](r\d+\w*|introR\d+)['"]/.exec(t)||[])[1];if(!id||!list.includes(id))miss.push(f+':'+id);}
ok('건너뛰기 단추가 있는 화면이 모두 표에 있음',list.length>=10&&!miss.length,miss);
const bs=rd('client-source/boss-skill-window-r3422.js');ok('보스 스킬 창에 알약 단추가 없음',!/§ \.chip'[^)]*border-radius:20px/.test(bs)&&/§ \.chip'[^)]*border-radius:3px 5px 3px 6px\/5px 3px 6px 3px/.test(bs));
const uc=rd('client-source/ui-craft-r2293.js'),sk=(/function skip\(q\)\{[^\n]*/.exec(uc)||[''])[0],SK=(/const SKIP=\[[^\n]*/.exec(uc)||[''])[0],fake=(cls,has)=>({classList:cls,querySelector:s=>s.split(',').map(x=>x.trim()).filter(x=>has.includes(x)).map(x=>'<'+x+'>')[0]||null});
const sees=(cls,has)=>{try{return vm.runInNewContext(SK+';'+sk+';skip(q)',{q:Object.assign(fake(cls,has),{classList:Object.assign([...cls],{contains:c=>cls.includes(c)})})});}catch(e){return String(e);}};
ok('글만 든 창(사몽 기록·진료기록)은 한지로',sees([],['.storyText'])===false,sees([],['.storyText']));ok('이야기 창은 비켜 감',sees(['r255-doc'],['.storyText'])===true);ok('첫 화면·쓰러짐 창은 비켜 감',sees([],['#campaignNew54'])===true&&sees([],['#reviveHome'])===true&&sees(['r2066m'],[])===true);ok('보통 창은 한지로',sees([],[])===false);
const hj=rd('client-source/ui-hanji-r1086.js');ok('글자 대비는 눈에 보이는 색(채움색)으로 잰다',/webkitTextFillColor/.test(hj));
console.log(`R3570 cpu: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);

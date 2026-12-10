// R1463 CPU check: 사몽 S-04 '13층 후원자'(sz115-S04-11, 강재헌 이길 수 없는 대면) 버티기 25초 → 66초(사용자 12-10 "13층 66초 버텨야 하게끔").
// 생성기·생성 데이터(client-source·runtime-text)·R162 개편 뒤 값·다른 버티기 구역 회귀를 본다. 런타임 판정은 r1463-browser.mjs.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const parse=src=>{const m=src.match(/Object\.freeze\((\{.*\})\);\s*$/s);return JSON.parse(m[1]);};
const D=parse(C('samong-zones-r115-data.js')),DR=parse(RT('samong-zones-r115-data.js'));
const all=d=>Object.values(d.chapters).flat();
const z=all(D).find(q=>q.id==='sz115-S04-11');
ok('S04-11 is still the 13층 후원자 confront with no statements',z&&z.kind==='confront'&&z.title==='13층 후원자'&&!(z.solve.statements||[]).length,z&&{kind:z.kind,title:z.title});
ok('S04-11 hold is 66 s (client-source)',z&&z.solve.hold===66,z?.solve?.hold);
ok('runtime-text data copy is identical',RT('samong-zones-r115-data.js')===C('samong-zones-r115-data.js'));
// 경계: 65·67 이 아니라 정확히 66, 숫자형
ok('hold is the number 66, not 65/67/"66"',z&&typeof z.solve.hold==='number'&&z.solve.hold!==65&&z.solve.hold!==67);
// 다른 서사 값은 그대로
ok('floor 0.6 · hint · unlock · done text unchanged',z&&z.solve.floor===.6&&z.solve.hint==='강재헌은 여기서 쓰러지지 않습니다 · 버티세요.'&&z.solve.unlock==='이길 수 없는 대면 · 버티면 아래로 떨어집니다'&&z.solve.done==='능력을 빼앗긴 채 아래층으로 떨어집니다.',z?.solve);
// R162 개편(진술 없는 대면은 버티기를 남김) 뒤에도 66
const reshape=q=>{if(q.kind==='confront'&&q.solve?.hold&&(q.solve.statements||[]).length){const sv={...q.solve};delete sv.hold;return {...q,solve:sv};}return q;};
ok('after the R162 reshape S04-11 still holds 66 s',z&&reshape(z).solve.hold===66);
// 생성기도 66 이고, 다시 돌리면 같은 데이터가 나온다(손으로 고친 데이터가 아님)
const py=fs.readFileSync(path.join(ROOT,'scripts','build-samong-zones.py'),'utf8');
ok('generator sets 13층 후원자 hold 66',/Z\('13층 후원자'[\s\S]{0,200}'hold': 66,/.test(py)&&!/Z\('13층 후원자'[\s\S]{0,200}'hold': 25,/.test(py));
{const tmp=path.join(os.tmpdir(),'r1463-zones.js');let same=false,err='';try{cp.execFileSync('python3',[path.join(ROOT,'scripts','build-samong-zones.py'),path.join(R,'client-source','samong-text-r103.js'),tmp],{stdio:'pipe'});same=fs.readFileSync(tmp,'utf8')===C('samong-zones-r115-data.js');}catch(e){err=String(e).slice(0,200);}
 ok('regenerating from the generator reproduces the data file byte for byte',same,err);}
// 회귀: 다른 구역 수·버티기 값은 그대로(108 구역, S-04 14 구역, 다른 대면 버티기 없음)
ok('zone counts unchanged (108 total, S-04 = 14)',all(D).length===108&&D.chapters['S-04'].length===14,{n:all(D).length,s4:D.chapters['S-04']?.length});
const holds=all(D).filter(q=>q.solve?.hold).map(q=>q.id+':'+q.solve.hold);
ok('S04-11 is the only confront with a hold (no other zone gained one)',JSON.stringify(holds)==='["sz115-S04-11:66"]',holds);
ok('combat hold goals elsewhere untouched (S04-7 35, S04-13 40)',all(D).find(q=>q.id==='sz115-S04-7')?.goal?.hold===35&&all(D).find(q=>q.id==='sz115-S04-13')?.goal?.hold===40);
// 런타임은 데이터 값을 읽는다(25·66 을 코드에 박지 않음)
const src=C('samong-zones-r115.js');
ok('hold tick compares holdT against z.solve.hold (no literal)',/s\.holdT>=z\.solve\.hold/.test(src)&&/'\s*\/\s*'\+z\.solve\.hold\+'초'/.test(src));
// CI 연결
ok('pages.yml runs this check',/qa\/r1463\/r1463-cpu-check\.cjs/.test(fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8')));
const pass=checks.filter(c=>c.pass).length;for(const c of checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));
console.log(`R1463 ${pass}/${checks.length}`);if(pass!==checks.length)process.exit(1);

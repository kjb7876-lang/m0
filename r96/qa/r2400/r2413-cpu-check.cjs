// R2413 R2400번대에서 새로 만든 기술·타격 그림이 미리 풀 목록(R1714)에 빠짐없이 있나 — CPU 검사(화면 검증 아님)
// 폴더를 훑어 견주므로, 앞으로 이 폴더들에 그림을 더하고 목록을 잊으면 붉어진다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),read=p=>fs.readFileSync(path.join(R,p),'utf8');let good=0,all=0;
const ok=(n,r)=>{all++;const p=r===true;good+=p;console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+JSON.stringify(r).slice(0,900)));};
const c={console,setInterval(){},performance:{now:()=>0},localStorage:{getItem:()=>null}};c.window=c;vm.createContext(c);vm.runInContext(read('client-source/decode-ahead-r1714.js'),c);
const FX=c.__STORYWORLD_DECODE_AHEAD_R1714__.FX,HEROES=Object.keys(FX).filter(k=>k!=='all'),dir=d=>fs.readdirSync(path.join(R,'runtime-text/assets',d)).filter(f=>f.endsWith('.webp')).map(f=>'assets/'+d+'/'+f);
// 이름에 영웅이 없는 그림의 주인
const OWNER={'assets/r2405/veil-dark.webp':'neon','assets/r2405/veil-tox.webp':'neon','assets/r2408/rose-pillar.webp':'michaela'};
// EGO·페르소나는 환도·라우렌 틀로 놀 때만 쓰므로 모두에게 미리 풀게 하지 않는다
const LATER=/\/hit-(ego|persona)\.webp$/,owner=p=>OWNER[p]||(p.includes('/r2402/')?'all':HEROES.find(h=>path.basename(p,'.webp').split('-').includes(h)));
const list=['r2400','r2401','r2402','r2405','r2406','r2408'].flatMap(dir).filter(p=>!LATER.test(p));
ok('그림마다 주인을 안다',list.length>=43&&!list.some(p=>!owner(p))||[list.length,list.filter(p=>!owner(p))]);
for(const h of ['all',...HEROES]){const miss=list.filter(p=>owner(p)===h&&!FX[h].includes(p));ok(h+': 새 그림이 모두 목록에 있다',!miss.length||miss);}
ok('다른 영웅의 목록이나 공통 목록에 섞이지 않았다',(b=>!b.length||b)(list.filter(p=>Object.keys(FX).some(k=>k!==owner(p)&&FX[k].includes(p)))));
ok('재해 그림(r2403)은 그 방에서만 쓰므로 넣지 않는다',!Object.values(FX).flat().some(p=>p.includes('/r2403/')));
console.log(`R2413 CPU ${good}/${all}`);process.exitCode=good===all?0:1;

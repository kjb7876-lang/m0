// R2946 CPU 검사: 요즘 사람으로 다시 그린 악성 사념체 열한 명(R1462·R1463 의 표는 그대로, era-cast-r2935.js 가 그림만 바꿔 건넨다).
//  ① 열한 명의 시트 열둘(정지 한 장 포함)이 모두 있고 옛 시트와 크기가 같다. ② 옛 주소를 부르면 새 그림을 받는다. ③ 고유 스킬 그림과 다른 사념체는 그대로다.
//  ④ 표가 부르는 주소가 하나도 빠지지 않는다(표를 실제로 읽어 견준다). ⑤ 칸 크기 보정표(R1472)는 옛 주소로 찾으므로 표의 주소가 그대로여야 한다. ⑥ 배포 목록에 들어 있다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),art=p=>path.join(R,'runtime-text',p),has=p=>fs.existsSync(art(p));
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
const WHO={'r1462/sn08':'백태강','r1462/sn09':'한시우','r1462/sn13':'도겸','r1462/sn14':'의목사','r1462/sn15':'서윤','r1462/sn19':'백재인','r1462/sn20':'서문철','r1463/ts02':'지연','r1463/ts05':'아린','r1463/ts07':'지수','r1463/ts09':'태경'};
const SHEET={idle_side4:4,walk_side6:6,walk_up4:4,walk_down4:4,atk_side6:6,atk_up6:6,atk_down6:6,hit_side3:3,death_side6:6,skill_cast_side8:8,body:1};
function size(f){const b=fs.readFileSync(f),t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3),(b[20]&16)>0];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+(v>>14&0x3fff),(v>>28&1)>0];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,false];}
class HTMLImageElement{setAttribute(k,v){this['@'+k]=v;}get src(){return this._;}set src(v){this._=String(v);}}
const W={Math,String,Number,Array,Object,JSON,Map,Set,RegExp,URL,HTMLImageElement,console};W.window=W.globalThis=W;vm.createContext(W);
for(const f of['mob-dir-art-r1377-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','era-cast-r2935.js'])vm.runInContext(rd('client-source/'+f),W);
const get=u=>{const i=new HTMLImageElement();i.src=u;return i.src;},inputs=rd('runtime-inputs.json'),man=rd('runtime-manifest.json');
let total=0;
for(const [d,who] of Object.entries(WHO)){const to='assets/r2935/'+d.slice(6)+'/';
 for(const [f,c] of Object.entries(SHEET)){const o=`assets/${d}/${f}.webp`,want=to+f+'.webp',at=`${who} ${f}: `;
  ok(get(o)===want,at+'옛 주소를 부르면 새 그림',get(o));ok(get('./'+o+'?v=3')==='./'+want+'?v=3',at+'앞뒤에 붙은 말은 그대로');ok(get('https://cdn.example/m0/'+o)==='https://cdn.example/m0/'+want,at+'온전한 주소도');
  ok(has(o),at+'옛 파일은 지우지 않음');ok(has(want),at+'새 파일이 있다');if(!has(want))continue;
  const a=size(art(o)),b=size(art(want));ok(b[0]===512*c&&b[1]===512&&b[2],at+`${c}칸, 투명 바탕`,b);ok(a[0]===b[0]&&a[1]===b[1],at+'옛 시트와 크기가 같다',[a,b]);ok(!fs.readFileSync(art(o)).equals(fs.readFileSync(art(want))),at+'그림이 바뀌었다');
  const s=fs.statSync(art(want)).size;total+=s;ok(s<620000,at+'620 KB 안',s);ok(inputs.includes(want)&&man.includes(want),at+'배포 목록에 있다');}
 const fx=`assets/${d}/skill_fx8.webp`;ok(has(fx)&&get(fx)===fx,who+' 고유 스킬 그림은 그대로',get(fx));}
ok(total<24e6,'열한 명을 모두 더해 24 MB 안',total);
// 다시 그리지 않은 사념체(요즘 상복의 은서 TS-12 를 포함해)는 그대로
const dirs=[...fs.readdirSync(art('assets/r1462')).map(k=>'r1462/'+k),...fs.readdirSync(art('assets/r1463')).map(k=>'r1463/'+k)].filter(k=>/\/(sn|ts)\d\d$/.test(k)&&!WHO[k]);ok(dirs.length>=20&&dirs.includes('r1463/ts12'),'견줄 다른 사념체',dirs.length);
for(const k of dirs)for(const f of['idle_side4','atk_side6','body']){const u=`assets/${k}/${f}.webp`;ok(get(u)===u,u+' 는 그대로',get(u));}
// 표가 부르는 주소
const A=rd('client-source/thoughtform-r1462.js'),B=rd('client-source/thoughtform-tower-r1463.js'),F=[...A.matchAll(/\['(\w+)','(\w+)',(\d)\]/g)].map(m=>m[2]);ok(F.length===10&&F.every(f=>SHEET[f]),'표의 시트 이름 열 가지를 모두 다시 그렸다',F);
for(const [d,who] of Object.entries(WHO)){const S=d.startsWith('r1462')?A:B;ok(S.includes(`dir:'assets/${d}/'`),who+': 표의 주소는 옛 주소 그대로(칸 크기 보정표가 그 주소로 찾는다)');ok(new RegExp(who+'[^\']* 악성 사념체').test(S),who+': 이름 그대로');}
console.log(`${fail?'FAIL':'ALL PASS'} r2946 ${n-fail}/${n}`);process.exit(fail?1:0);

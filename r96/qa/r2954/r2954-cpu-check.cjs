// R2954 — 이어 가는 길의 표·등록·끄기 검사(빌드 없이). 실제 진행은 r2954-play-check 가 본다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../../..'),checks=[];
const ok=(n,p,d)=>{checks.push(!!p);if(!p)console.log('FAIL '+n+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));},read=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return'';}};
const src=read('r96/client-source/boss-passage-r2954.js'),html=read('r96/runtime-text/index.html');
ok('소스가 있다',src.length>0);ok('배포본과 같다',src&&src===read('r96/runtime-text/boss-passage-r2954.js'));
ok('index.html 에 한 번, 장면(R2953) 뒤에 실린다',html.split('boss-passage-r2954.js').length===2&&html.indexOf('boss-passage-r2954.js')>html.indexOf('boss-scenes-r2953.js'));
for(const f of ['r96/runtime-inputs.json','r96/runtime-manifest.json','scripts/verify-r96-public.py'])ok(f+' 에 있다',read(f).includes('boss-passage-r2954.js'));
if(!src){console.log(`R2954 0/${checks.length}`);process.exit(1);}
const make=(store={},driver=false)=>{const ctx={console,performance:{now:()=>0},navigator:{webdriver:driver},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);return ctx.__STORYWORLD_PASSAGE_R2954__;};
const A=make(),{ROWS,KINDS,curve}=A.pure;
// 정본에서 쓰러짐·끌려감·깨어남으로 바로 이어지는 곳만
const want={dist06:'ep1a08',ep1a09:'ep1a09b',ep1a09b:'ep1a10',ep1a10:'ep1a11',ep1b06:'ep1b06b',ep1b07:'ep1b08',ep1b09:'restEp1b',last301:'last302',last303:'restLast3',murder01:'murder02',murder02:'murder04',murder03:'cult01'};
ok('고른 열두 곳과 다음 지역이 표와 같다',JSON.stringify(Object.fromEntries(Object.entries(ROWS).map(([k,v])=>[k,v.to])))===JSON.stringify(want),Object.keys(ROWS));
const order=[...read('r96/client-source/story-order-r853.js').matchAll(/'([a-z]+[A-Za-z0-9]*)'/g)].map(m=>m[1]);
for(const [z,r] of Object.entries(ROWS)){ok(z+' 그림 종류가 있다',KINDS.includes(r.kind),r.kind);ok(z+' 길이는 2~5초',r.sec>=2&&r.sec<=5,r.sec);ok(z+' 까닭(정본 구절)이 적혀 있다',typeof r.why==='string'&&r.why.length>5);}
{const canon=JSON.stringify(read('story-source/hapil-canon-r122-final.txt')),flat=(canon+read('r96/client-source/story-canon-r106-data.js')).replace(/\\n|\s/g,'');for(const [z,r] of Object.entries(ROWS))ok(z+' 까닭이 정본에 그대로 있다',flat.includes(r.why.replace(/\s/g,'')),r.why);}
ok('어두워짐은 0에서 시작해 1로 끝나고 되돌아가지 않는다',curve(0)===0&&curve(1)===1&&Array.from({length:50},(_,i)=>curve(i/49)).every((v,i,a)=>!i||v>=a[i-1]));
ok('기본은 켜짐, 자동 검사 브라우저에서는 꺼짐',A.inspect().on===true&&make({},true).inspect().on===false);
{const s={},B=make(s);B.set(false);ok('끄기가 저장되고 다음에도 꺼져 있다',B.inspect().on===false&&make(s).inspect().on===false);B.set(true);ok('다시 켤 수 있다',make(s,true).inspect().on===true);}
ok('판정·보상·저장 글은 건드리지 않는다',!/\b(damage|gainXP|gainResonance|points)\s*[+*-]?=/.test(src)&&!/progress\s*[\[.][^;]{0,40}=(?!=)/.test(src));ok('새 키를 쓰지 않는다',!/keydown|keyup/.test(src));
// 빛에 예민한 사람: 화면을 덮는 빛은 1초에 3번 넘게 바뀌지 않는다(심사 2026-12-26). 곱게 부서지는 모래알·빗금(crack)은 화면 밝기를 바꾸지 않아 뺀다
{const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);return i<0||j<0?'':src.slice(i,j);},hz=t=>[...t.matchAll(/floor\(uS\*(\d+\.?\d*)\)/g)].map(m=>+m[1]);
 const crack=src.indexOf('uS*46.'),beds=cut('uM<5.5','uM<6.5'),slow=src.match(/float slow\(float n\)\{float t=uS\*(\d+\.?\d*);/);
 ok('병상 장면을 찾았다',beds.length>500&&crack>0,beds.length);ok('병상의 방 불빛·침대 불빛이 뚝뚝 바뀌지 않는다',hz(beds).length===0,hz(beds));ok('흔들리는 빛은 1초에 3번 아래',!!slow&&+slow[1]<3&&/lamp=[^;]*slow\(/.test(beds)&&/fl=slow\(/.test(beds),slow&&slow[1]);
 const rush=beds.match(/trav=uS\*(\d+\.?\d*)\+pow\(k,3\.\)\*(\d+\.?\d*)/),sec=ROWS.ep1b09.sec;ok('밀려오는 침대 줄도 1초에 3줄 아래로 지나간다',!!rush&&(+rush[1]+3*rush[2]/sec)/2.7<3,rush&&(+rush[1]+3*rush[2]/sec)/2.7);}
const n=checks.filter(Boolean).length;console.log(`R2954 ${n}/${checks.length} 통과`);process.exit(n===checks.length?0:1);

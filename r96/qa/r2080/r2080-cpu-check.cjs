/* R2080 보스가 나올 때 글이 겹치지 않게 — CPU 검사(가짜 화면, 실제 화면·휴대폰 미검증).
 *  ① 보스 등장 그림이 뜨면 지역 이름 카드는 바로 물러나고, 뒤늦게 다시 뜨지 않는다
 *  ② 휴대폰에서 싸움이 붙으면 이름 카드가 물러난다(되돌아온 체력 구슬과 겹치지 않게). PC 는 그대로
 *  ③ 보스 이름 뒤에 어둠이 한 겹 깔린다(그림 위, 글 아래)
 */
const fs=require('fs'),path=require('path'),Q=path.join(__dirname,'../r2069'),R=path.join(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,300));};
const all=fs.readFileSync(path.join(Q,'r2069-cpu-check.cjs'),'utf8'),i=all.indexOf('{const w=world();w.X.banner();');if(i<0)throw Error('R2069 검사의 앞부분을 못 찾음');
const make=new Function('require','__dirname','console',all.slice(0,i)+'\nreturn world;')(m=>require(m.startsWith('.')?path.join(Q,m):m),Q,{log(){}});
const world=(phone=false)=>{const w=make();if(phone)w.body.classList.add('mobile-live-r63');w.cut=v=>{w.E.r1641Cut={id:'r1641Cut',style:{visibility:v?'visible':'hidden'},querySelector:()=>null};};return w;};
for(const phone of [false,true]){const k=phone?'휴대폰: ':'PC: ';
 {const w=world(phone);w.cut(false);w.X.banner();w.run(400);ok(w.on(),k+'보스 그림이 없으면 이름 카드가 뜸');w.cut(true);w.run(50);ok(!w.on()&&w.foot(),k+'① 보스 등장 그림이 뜨면 바로 물러나고 아래 띠가 돌아옴');w.cut(false);w.run(4000);ok(!w.on(),k+'① 보스 그림이 지나간 뒤 다시 뜨지 않음');}
 {const w=world(phone);w.cut(true);w.X.banner();w.run(1500);ok(!w.on(),k+'① 보스 그림이 떠 있는 동안에는 새로 뜨지 않음');w.cut(false);w.run(3000);ok(!w.on(),k+'① 놓친 이름을 싸움 한가운데에 띄우지 않음');
  w.X.banner();w.run(100);ok(w.on(),k+'다음에 들어선 지역의 이름은 그대로 뜸');}
 {const w=world(phone);w.X.banner();w.run(400);w.X.room.engaged=true;w.run(50);ok(phone?!w.on():w.on(),k+(phone?'② 싸움이 붙으면 이름 카드가 물러남':'② 싸움이 붙어도 이름은 남음(예전 그대로)'));ok(w.foot(),k+'② 아래 띠·체력 구슬은 바로 돌아옴');}}
{const w=world(true);w.X.room.engaged=true;w.X.banner();w.run(800);ok(!w.on(),'휴대폰: ② 싸우며 들어서면 기다림');w.X.room.engaged=false;w.run(100);ok(w.on(),'휴대폰: ② 싸움이 끝나면 뜸');}
{const w=world(true);w.X.room.engaged=true;w.X.banner();w.run(26000);w.X.room.engaged=false;w.run(100);ok(!w.on(),'휴대폰: ② 25초 넘게 싸웠으면 뒤늦게 뜨지 않음');}
{const w=world();w.api.set(false);w.cut(true);w.run(300);ok(w.api.inspect().stats.errors===0,'끈 채로도 오류 없음');}
const hud=fs.readFileSync(path.join(R,'client-source/first-hud-r2069.js'),'utf8'),m=/\[H\+'#r1641Cut b::before','([^']+)'/.exec(hud)||/\[H\+'#r1641Cut b::before',`([^`]+)`/.exec(hud);
ok(m&&/content:""/.test(m[1])&&/position:absolute/.test(m[1])&&/z-index:-1/.test(m[1])&&/radial-gradient/.test(m[1])&&/pointer-events:none/.test(m[1]),'③ 보스 이름 뒤에 번지는 어둠 한 겹',m&&m[1]);
ok(/\[H\+'#r1641Cut b','isolation:isolate/.test(hud),'③ 어둠은 그림 뒤로 숨지 않고 글 바로 아래에 놓임');
const y=fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8');ok(y.includes('r96/qa/r2080/r2080-cpu-check.cjs'),'자동 검사에 들어 있음');ok(fs.readFileSync(path.join(R,'runtime-text/first-hud-r2069.js'),'utf8')===hud,'배포 사본이 원본과 같음');
console.log(`R2080 cpu ${n-bad}/${n}`);process.exit(bad?1:0);

'use strict';
// R2863: 불려 나온 몹(무한생존 '출현 둥지 · …', 중간보스의 '… · 분신', '… 증원')도 이름표만 다를 뿐 같은 몹이다 → 3D 모델을 고르는 이름이 본디 몹과 같아야 한다.
// 이름을 다듬는 함수를 실제 소스에서 꺼내 돌린다. node r96/qa/r2860/r2863-summoned-mob-name-check.cjs
const fs=require('fs'),path=require('path'),vm=require('vm');const dir=path.join(__dirname,'../../client-source');
let n=0,bad=0;const ok=(v,name,got)=>{n++;if(v)console.log('PASS',name);else{bad++;console.log('FAIL',name,got===undefined?'':JSON.stringify(got));}};
const files=fs.readdirSync(dir).filter(f=>/^mob-3d-.*\.js$/.test(f)&&/const (?:fullName|baseName)=n=>/.test(fs.readFileSync(path.join(dir,f),'utf8')));
ok(files.length>=10,'몹 3D 덧씌우기를 모두 찾음',files);
const MOBS=['뿌리 추적자','악마화 나무의 침식 근위','중앙이주 코어','기억·꿈의 문지기'];
for(const f of files){const src=fs.readFileSync(path.join(dir,f),'utf8'),lines=src.split('\n').filter(l=>/^const (?:fullName|exactName|baseName)=n=>/.test(l));
 const c=vm.createContext({});vm.runInContext(lines.map(l=>l.replace(/^const /,'var ')).join('\n'),c);
 for(const fn of ['baseName','exactName'])if(typeof c[fn]==='function'){const g=c[fn],miss=[];
  for(const m of MOBS)for(const v of [m,'출현 둥지 · '+m,'중간보스 · '+m,'중간보스 · '+m+' · 분신',m+' · 분신',m+' 증원',m+' 후속 증원',m+' 추격대',m+' · 짙은 형상'])if(g(v)!==m)miss.push([v,g(v)]);
  ok(!miss.length,f+' '+fn+': 불려 나온 몹의 이름이 본디 몹과 같음',miss.slice(0,3));
  ok(g('')===''&&g(null)===''&&g('출현 둥지')==='출현 둥지'&&g('분신')==='분신'&&g('무의 분신')==='무의 분신','경계 '+f+' '+fn+': 빈 이름·이름 자체가 분신인 몹은 그대로',[g(''),g(null),g('출현 둥지'),g('무의 분신')]);}
 if(typeof c.fullName==='function'){ok(c.fullName('중간보스 · 뿌리 추적자')==='중간보스 · 뿌리 추적자','회귀 '+f+': 중간보스 그림이 따로 있는 이름은 앞말을 지킴');ok(c.fullName('출현 둥지 · 뿌리 추적자')==='뿌리 추적자',f+' fullName: 둥지 앞말을 뗌',c.fullName('출현 둥지 · 뿌리 추적자'));ok(c.fullName('중간보스 · 뿌리 추적자 · 분신')==='중간보스 · 뿌리 추적자',f+' fullName: 분신 뒷말을 뗌',c.fullName('중간보스 · 뿌리 추적자 · 분신'));}
}
// 이름을 붙이는 쪽이 바뀌면 여기서 알아챈다
const html=fs.readFileSync(path.join(__dirname,'../../runtime-text/index.html'),'utf8'),wings=fs.readFileSync(path.join(dir,'survival-wings-r1430.js'),'utf8');
ok(html.includes("e.name=owner.name+' · 분신'"),'분신의 이름을 붙이는 자리가 그대로');ok(/출현 둥지 · /.test(wings),'둥지의 이름을 붙이는 자리가 그대로');
console.log(JSON.stringify({total:n,failed:bad}));process.exitCode=bad?1:0;

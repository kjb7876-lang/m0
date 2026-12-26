// R2178 렉: body 에 걸린 ':has()' 규칙 때문에 글씨 하나만 바뀌어도 화면 전체(요소 1,091개)의 모양을 다시 계산하던 것.
//  ① body·html 의 :has() 만 표식으로 바꾼다 ② 우선순위(무게)와 나머지 글은 그대로 ③ 조건이 바뀌면 번호도 바뀐다 ④ 나중에 붙는 CSS 도 본다. 실제 다시 계산 횟수는 r2178-browser.mjs
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..');
let bad=0;const ok=(v,m,d)=>{console.log((v?'PASS ':'FAIL ')+m+(v?'':'  '+JSON.stringify(d)));if(!v)bad++;};
const FILE=path.join(R,'client-source','css-has-r2178.js'),SRC=fs.existsSync(FILE)?fs.readFileSync(FILE,'utf8'):'';
const index=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
ok(/^<script src="\.\/css-has-r2178\.js"><\/script>$/m.test(index),'index.html 에 따로 한 줄로 실림');
if(!SRC){console.log('FAIL css-has-r2178.js 가 없음');process.exit(1);}
function world(rules,{store={},matches=()=>false,late}={}){const obs=[];
 const el=name=>({nodeName:name.toUpperCase(),a:{},getAttribute(k){return this.a[k]??null;},setAttribute(k,v){this.a[k]=String(v);},removeAttribute(k){delete this.a[k];},querySelector:q=>matches(name,q)?{}:null});
 const rule=t=>typeof t==='string'?{selectorText:t}:{cssRules:t.map(rule)},sheets=[{cssRules:rules.map(rule)},{get cssRules(){throw Error('다른 주소');}}];
 const w={console,document:{styleSheets:sheets,body:el('body'),documentElement:el('html')},localStorage:{getItem:k=>store[k]??null},MutationObserver:class{constructor(f){this.f=f;obs.push(this);}observe(t,o){this.o=o;}disconnect(){this.o=null;}}};w.window=w;vm.createContext(w);vm.runInContext(SRC,w);
 return {w,sheets,obs,rule,A:w.__STORYWORLD_CSS_HAS_R2178__,text:()=>sheets[0].cssRules.map(r=>r.selectorText)};}
const T=n=>'[data-has-r2178~="'+n+'"]';
// ① 무엇을 바꾸고 무엇을 두는가
const keep=['#modal:has(#reviveHome) #panel','.skill:has(> .cd:not(:empty)) > .label','header:has(#r313RegionLine) .brand','html.r2069:not(#_h) #panel:has(#reviveHome) h2','body:not(.m) .skill:has(> .cd) > kbd','body:has(> #x) p','#bodyguard:has(.x) i','.body:has(.x) i','html body .hud:is(.a,.b):has(.c)'];
{const {text,A}=world(keep);keep.forEach((s,i)=>ok(text()[i]===s,'그대로 둠: '+s,text()[i]));ok(A.inspect().conds.length===0&&A.inspect().errors===0,'지켜볼 조건 없음',A.inspect());}
{const cases=[
 ['body:has(#a.b) #c','body:is('+T(1)+',#a.b) #c'],
 ['body.x.y:has(#s) #h','body.x.y:is('+T(2)+',#s) #h'],
 ['body:has(#a.b) #c, body:has(.f) #c','body:is('+T(1)+',#a.b) #c, body:is('+T(3)+',.f) #c'],
 ['html.k:not(#_1) body:is(:has(#m:not(.hidden)), :has(#q)) #h','html.k:not(#_1) body:is(:is('+T(4)+',#m:not(.hidden)), :is('+T(5)+',#q)) #h'],
 ['html.k body:has(#m.r:not(.hidden) #p.d .t) :is(#n > *, #z)','html.k body:is('+T(6)+',#m.r:not(.hidden) #p.d .t) :is(#n > *, #z)'],
 ['html:has(.w) .v','html:is('+T(7)+',.w) .v'],
 ['body:has([title="a)b("]) i','body:is('+T(8)+',[title="a)b("]) i'],
 ['.z i, body:has(#q) b, #modal:has(#a) u','.z i, body:is('+T(5)+',#q) b, #modal:has(#a) u']];
 const {text,A,obs}=world(cases.map(c=>c[0]));cases.forEach((c,i)=>ok(text()[i]===c[1],'바꿈: '+c[0],text()[i]));
 ok(A.inspect().conds.length===8&&A.inspect().rules===8,'같은 조건은 번호 하나',A.inspect());
 ok(['childList','subtree','attributes'].every(k=>obs[0].o[k]===true)&&['class','id','title'].every(k=>obs[0].o.attributeFilter.includes(k))&&!obs[0].o.attributeFilter.includes('style'),'요소·class·id 와 조건 속 속성만 지켜봄(장면마다 바뀌는 style 은 안 봄)',obs[0].o);}
{const {text}=world([['body:has(#a) #c']]);ok(text()[0]===undefined,'@media 묶음 준비');const k=world([['body:has(#a) #c']]);ok(k.sheets[0].cssRules[0].cssRules[0].selectorText==='body:is('+T(1)+',#a) #c','@media 안의 규칙도 바꿈');}
// ③ 조건이 켜지고 꺼지면 번호도 따라간다
{let on=new Set(['body #a']);const {w,obs,A}=world(['body:has(#a) x','body:has(.f) x','html:has(#a) y'],{matches:(n,q)=>on.has(n+' '+q)}),B=w.document.body,H=w.document.documentElement,at=e=>e.getAttribute('data-has-r2178');
 ok(at(B)==='1'&&at(H)===null,'처음 상태를 바로 적음',[at(B),at(H)]);const n=A.inspect().writes;obs[0].f([]);ok(A.inspect().writes===n,'그대로면 다시 쓰지 않음(쓰면 또 전체 계산)');
 on=new Set(['body #a','body .f','html #a']);obs[0].f([{type:'attributes'}]);ok(at(B)==='1 2'&&at(H)==='3','여러 조건이 함께 켜짐',[at(B),at(H)]);on.clear();obs[0].f([{type:'attributes'}]);ok(at(B)===null&&at(H)===null,'꺼지면 표식도 없앰');}
// ④ 나중에 붙는 CSS
{const {w,obs,sheets,rule,A}=world(['p{}'],{matches:(n,q)=>q==='#late'});ok(A.inspect().conds.length===0,'처음엔 조건 없음');sheets.push({cssRules:[rule('body:has(#late) x')]});obs[0].f([{type:'childList',target:{nodeName:'HEAD'},addedNodes:[{nodeName:'STYLE'}]}]);
 ok(sheets[2].cssRules[0].selectorText.includes(T(1))&&w.document.body.getAttribute('data-has-r2178')==='1','나중에 붙은 style 도 바꾸고 바로 적음');
 sheets[2].cssRules=[rule('body:has(#late) z')];obs[0].f([{type:'childList',target:{nodeName:'STYLE'},addedNodes:[{nodeName:'#text'}]}]);ok(sheets[2].cssRules[0].selectorText==='body:is('+T(1)+',#late) z','style 의 글이 통째로 바뀌어도 다시 봄',sheets[2].cssRules[0].selectorText);}
// 끄기, 그리고 지켜보는 기능이 없는 브라우저
{const {text,obs}=world(['body:has(#a) x'],{store:{'storyworld.r2178.has':'off'}});ok(text()[0]==='body:has(#a) x'&&!obs.length,'끄면 아무것도 바꾸지 않음');}
{const w={document:{}};w.window=w;vm.createContext(w);vm.runInContext(SRC,w);ok(w.__STORYWORLD_CSS_HAS_R2178__.inspect().errors===0,'지켜볼 수 없는 환경에서는 조용히 지나감');}
console.log('\nR2178 '+(bad?bad+' FAILED':'ok'));process.exit(bad?1:0);

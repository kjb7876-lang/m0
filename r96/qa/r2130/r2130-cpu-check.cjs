// R2130 검의 길(환도 스킬트리) — 규칙만 따로 보는 검사(게임 없이). 배우기·되돌리기·점수·추천 길·저장 열쇠·손상된 저장.
const fs=require('fs'),path=require('path'),vm=require('vm');
const file=path.resolve(__dirname,'../../client-source/skill-tree-r2130.js');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
const end=()=>{const f=checks.filter(x=>!x).length;console.log(`R2130 cpu ${checks.length-f}/${checks.length} 통과`);process.exit(f?1:0);};
if(!fs.existsSync(file)){ok('skill-tree-r2130.js 가 있다',false);end();}
const store=new Map(),ctx={window:null,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},console};ctx.window=ctx;
vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{filename:'skill-tree-r2130.js'});
const T=ctx.__STORYWORLD_SKILL_TREE_R2130__,P=T?.pure;ok('모듈이 실린다',!!P);if(!P)end();
const N=P.NODES,ids=Object.keys(N),L=o=>[...o];
// ① 점수
ok('① 레벨 1 은 0점, 레벨 2 에 첫 점',P.pointsAt(1)===0&&P.pointsAt(2)===1);
ok('① 점수는 레벨을 따라 줄지 않고 12점에서 멈춘다',(()=>{let b=0;for(let l=1;l<=300;l++){const v=P.pointsAt(l);if(v<b||v>12)return false;b=v;}return b===12;})());
ok('① 이상한 레벨은 0점',[NaN,-5,undefined,null,'abc',0].every(v=>P.pointsAt(v)===0),[NaN,-5,undefined,null,'abc',0].map(v=>P.pointsAt(v)));
ok('① 무한대·아주 큰 레벨도 12점을 넘지 않는다',P.pointsAt(Infinity)<=12&&P.pointsAt(1e12)===12);
// ② 나무 모양
ok('② 자리는 스물네 곳, 갈래는 셋 + 이음·뿌리',ids.length===24&&new Set(ids.map(i=>N[i].branch)).size===5,ids.length);
ok('② 모든 자리에 이름·설명·위치·값이 있다',ids.every(i=>N[i].name&&N[i].text&&Number.isFinite(N[i].x)&&Number.isFinite(N[i].y)&&(N[i].cost===1||N[i].cost===2)));
ok('② 이름은 저마다 다르다',new Set(ids.map(i=>N[i].name)).size===24);
ok('② 전부 찍을 수는 없다(값의 합 > 12)',ids.reduce((s,i)=>s+N[i].cost,0)>=24);
ok('② 부모는 모두 있는 자리이고 스스로를 가리키지 않는다',ids.every(i=>[...(N[i].from||[]),...(N[i].all||[])].every(q=>q==='root'||(N[q]&&q!==i))));
ok('② 서로 막는 자리는 양쪽이 서로를 막는다',ids.every(i=>(N[i].not||[]).every(q=>(N[q].not||[]).includes(i)))&&ids.filter(i=>N[i].not?.length).length===6);
ok('② 자리끼리 겹치지 않는다(가로 1000·세로 620 판에서 52 이상)',ids.every((a,i)=>ids.slice(i+1).every(b=>Math.hypot(N[a].x-N[b].x,N[a].y-N[b].y)>=52)));
ok('② 끝자리(값 2)는 셋이고 대가를 적어 둔다',ids.filter(i=>N[i].cost===2).length===3&&ids.filter(i=>N[i].cost===2).every(i=>/대신/.test(N[i].text)));
// ③ 배우기
const can=(own,id,pts)=>P.canLearn(own,id,pts);
ok('③ 뿌리에 붙은 자리는 바로 배운다',can([],'i1',1).ok&&can([],'w1',1).ok&&can([],'k1',1).ok);
ok('③ 점수가 없으면 못 배운다',can([],'i1',0).why==='points');
ok('③ 이어지지 않은 자리는 못 배운다',can([],'i2',9).why==='path');
ok('③ 이미 배운 자리는 다시 못 배운다',can(['i1'],'i1',9).why==='owned');
ok('③ 서로 막는 자리는 하나만',can(['i1','i2','i3a'],'i3b',9).why==='not');
ok('③ 이음 자리는 양쪽을 다 배워야 열린다',can(['i1','i2'],'x1',9).why==='path'&&can(['i1','i2','w1'],'x1',9).ok);
ok('③ 끝자리는 2점',(()=>{const own=['i1','i2','i3a','i5'];return can(own,'i6',5).why==='points'&&can(own,'i6',6).ok;})(),can(['i1','i2','i3a','i5'],'i6',5));
ok('③ 모르는 자리·이상한 값',can([],'zz',9).why==='unknown'&&can([],undefined,9).why==='unknown'&&can([],'__proto__',9).why==='unknown'&&can([],'constructor',9).why==='unknown');
// ④ 되돌리기
ok('④ 끝에 달린 자리는 되돌린다',P.canForget(['i1','i2'],'i2').ok);
ok('④ 위에 다른 자리가 달려 있으면 못 되돌린다',P.canForget(['i1','i2'],'i1').why==='path');
ok('④ 이음 자리를 떠받치는 자리도 못 되돌린다',P.canForget(['i1','i2','w1','x1'],'w1').why==='path');
ok('④ 다른 길로 이어지면 되돌린다',P.canForget(['i1','i2','i4'],'i4').ok);
ok('④ 안 배운 자리',P.canForget(['i1'],'i2').why==='owned');
// ⑤ 손상된 저장
ok('⑤ 모르는 자리·끊긴 자리·서로 막는 자리·중복을 걸러 낸다',L(P.clean(['i1','zz','i2','i2','i3a','i3b','w2','k1',null,7],60)).join()==='i1,i2,i3a,k1',L(P.clean(['i1','zz','i2','i2','i3a','i3b','w2','k1',null,7],60)));
ok('⑤ 순서가 뒤섞여 있어도 이어지면 살린다',L(P.clean(['i2','i1'],60)).sort().join()==='i1,i2');
ok('⑤ 점수보다 많이 찍힌 저장은 점수만큼만',(()=>{const r=P.clean(['i1','i2','i3a','w1','w2','k1'],3);return P.spent(r)===P.pointsAt(3)&&P.spent(r)===2;})());
ok('⑤ 배열이 아니어도 빈 목록',[null,undefined,5,'i1',{}].every(v=>P.clean(v,60).length===0));
// ⑥ 추천 길
const plans=P.PLANS;ok('⑥ 추천 길은 셋',Object.keys(plans).length===3);
for(const k of Object.keys(plans)){const pl=plans[k],own=[];let good=true;for(const id of pl.order){const c=can(own,id,12);if(!c.ok){good=false;ok(`⑥ 「${pl.name}」 ${id} 에서 막힘`,false,c);}own.push(id);}
 ok(`⑥ 「${pl.name}」 순서대로 다 찍히고 12점을 꼭 맞춰 쓴다`,good&&P.spent(own)===12,P.spent(own));
 ok(`⑥ 「${pl.name}」 은 제 갈래의 끝자리까지 간다`,own.some(i=>N[i].cost===2&&N[i].branch===pl.branch));
 ok(`⑥ 「${pl.name}」 은 레벨마다 점수를 넘기지 않고 따라간다`,(()=>{for(let l=1;l<=60;l++){const s=P.follow([],k,l);if(P.spent(s)>P.pointsAt(l))return false;}return P.spent(P.follow([],k,60))===12;})());}
ok('⑥ 처음 석 점 안에 세 길 모두 싸우는 모양이 달라진다',Object.values(plans).every(pl=>Object.keys(P.modsOf(pl.order.slice(0,3))).length>=2));
ok('⑥ 이미 손으로 찍은 자리가 있어도 추천 길이 이어서 찍는다',(()=>{const s=P.follow(['k1'],'iai',12);return s.includes('k1')&&s.includes('i1')&&P.spent(s)<=P.pointsAt(12);})());
ok('⑥ 모르는 길이면 그대로',P.follow(['i1'],'zz',60).join()==='i1');
// ⑦ 바꾸는 값
const m=P.modsOf(['i1','i2','i3a','i5','i6']);
ok('⑦ 끝자리 「한 칼」 은 모든 기본 공격을 발검으로 바꾸고 간격을 늘린다',m.alwaysDraw===true&&m.drawInterval>1.4&&m.drawMult>1.4);
ok('⑦ 한 칼의 혼자 있는 적 피해는 지금의 0.95~1.3배',m.drawMult/m.drawInterval>=.95&&m.drawMult/m.drawInterval<=1.3,m.drawMult/m.drawInterval);
ok('⑦ 안 배우면 아무 값도 없다',Object.keys(P.modsOf([])).length===0);
ok('⑦ 숫자 값은 모두 유한한 양수',ids.every(i=>Object.values(N[i].mod||{}).every(v=>v===true||(typeof v==='number'&&Number.isFinite(v)&&v>0))));
// ⑧ 먹 터짐 피해
const b=P.burstDamage;
ok('⑧ 먹 터짐은 쓰러진 적의 체력을 따르되 공격력으로 위아래를 묶는다',b({maxHp:812,ap:72,boss:false})>=72*.6&&b({maxHp:812,ap:72,boss:false})<=72*5&&b({maxHp:1e9,ap:72,boss:false})===72*5&&b({maxHp:1,ap:72,boss:false})===72*.6);
ok('⑧ 보스에게는 쓰러진 적의 체력을 따르지 않는다',b({maxHp:1e9,ap:72,boss:true})<=72*.8);
ok('⑧ 이상한 값은 0',[{},{maxHp:NaN,ap:NaN},{maxHp:-5,ap:-5},undefined].every(v=>b(v)===0),[{},{maxHp:NaN,ap:NaN},{maxHp:-5,ap:-5},undefined].map(v=>b(v)));
// ⑨ 저장 열쇠
ok('⑨ 저장 열쇠는 엔진이 지키는 모양이다(r64: 로 시작)',ids.every(i=>/^r64:[A-Za-z0-9._:-]{1,220}$/.test(P.keyOf('hwando',i)))&&P.fromKeys({[P.keyOf('hwando','i1')]:true,'r64:other':true,[P.keyOf('hwando','zz')]:true},'hwando').join()==='i1');
// ⑩ 저작권·상징: 다른 게임 말을 쓰지 않는다
const txt=JSON.stringify(N)+JSON.stringify(plans);ok('⑩ 다른 게임의 이름을 쓰지 않는다',!/디아블로|패스 오브|엑자일|키스톤|소용돌이|휠윈드|헤럴드|부적술/i.test(txt));
ok('⑩ 설명에 화살표·긴 줄표·개발 용어가 없다',!/[→—]|mod|sheath|proc/i.test(ids.map(i=>N[i].name+N[i].text).join()));
end();

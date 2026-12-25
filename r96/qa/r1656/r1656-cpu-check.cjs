/* R1656 보스전 '빈틈'·스킬 이름이 눈에 들어오게 — CPU 검사(가짜 화면. 실제 GPU·휴대폰·자연 플레이 미검증).
 *  ① '빈틈'은 붓글씨로 더 크게, 글자 뒤에 먹 바탕을 깐다. 스킬 이름도 바탕을 깐다
 *  ② 위가 막혀(휴대폰 체력 막대) 글자가 보스 머리에 얹히면 영웅 반대쪽 옆으로 비켜 선다. 위가 비면 머리 위 그대로
 *  ③ 열린 순간 .35초 금빛이 한 번 번진다. 모션 줄이기·낮은 성능에서는 없다
 *  ④ 자리가 떨리지 않는다. 글자층이 없는 예비 화면에서도 글자와 줄은 뜬다
 *  ⑤ 쓰는 글자가 붓글씨 글꼴에 모두 있다
 */
const path=require('path'),fs=require('fs'),{world,C,R}=require('../r1640/world.cjs');let n=0,bad=0;
const ok=(m,c,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,300));};
const UI={stage:[0,0,844,352],bossbar:[272,8,572,69]};
function mk(o={}){const x=world({canon:true,zone:'dist00',defs:true,...o}),D=x.doc;/* 엔진의 글자층 */if(o.layer!==false){const L=D.createElement('div');L.id='phase1-labels';D.getElementById('stage').appendChild(L);}
 const e=x.E.mk('dist00-boss',17,15,{boss:true,cd:99});x.run(.1);
 if(o.phone){x.E.size(844,352,.8);const old=D.getElementById,rect=id=>()=>({left:UI[id][0],top:UI[id][1],right:UI[id][2],bottom:UI[id][3],width:UI[id][2]-UI[id][0],height:UI[id][3]-UI[id][1]});D.body.getBoundingClientRect=rect('stage');D.getElementById=id=>id==='stage'?D.body:UI[id]?{id,getBoundingClientRect:rect(id)}:old.call(D,id);}
 const open=(s=3)=>{e.r1640Open=x.E.time+s;e.r1640Span=s;},shot=()=>{x.E.drawn.length=0;x.E.draw();const i=x.E.drawn.findIndex(d=>d.text==='빈틈'||d.text==='검은 뿌리');return {t:x.E.drawn[i],i,m:D.getElementById('r1641Sign'),all:x.E.drawn};},at=m=>(/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(m?.style.transform||'')||[]).slice(1).map(Number),seen=m=>!!m&&m.style.visibility==='visible',px=m=>parseInt(m?.style['--h']||0);
 /* 머리를 화면 y 로 옮긴다 */const look=y=>{const q=x.E.pr(e.x,e.y),k=x.E.pr(1,1).y-x.E.pr(0,0).y;x.E.look((q.y-y)/k,(q.y-y)/k);};
 return Object.assign(x,{e,open,shot,look,at,seen,px,start:()=>{e.hp=e.maxHp*.99;x.run(.3);}});}
const go=f=>{try{f();}catch(e){ok('예외 없음',false,String(e.stack).slice(0,280));}};
const src=C('boss-stage-r1641.js');
go(()=>{const x=mk();x.start();ok('풀기 전에는 바탕도 없다',!x.seen(x.shot().m));x.open();x.run(.5);const s=x.shot(),q=x.E.pr(x.e.x,x.e.y);ok('① 빈틈이 머리 위에 하나 뜬다',s.t&&s.t.text==='빈틈'&&s.all.filter(d=>d.text==='빈틈').length===1&&Math.abs(s.t.x-q.x)<1&&s.t.y<q.y-60,[s.t,q]);
 ok('① 글자 바로 그 자리에 먹 바탕과 줄이 깔린다',x.seen(s.m)&&Math.abs(x.at(s.m)[0]-s.t.x)<.1&&Math.abs(x.at(s.m)[1]-s.t.y)<.1,[x.at(s.m),s.t]);ok('① 그 요소에 글자가 적히고 11px 엔진 글자는 비치지 않는다',s.m?.word?.textContent==='빈틈'&&s.t.alpha===0&&s.m.style['--i']==='#ffe9ae',[s.m?.word?.textContent,s.t.alpha]);ok('① 빈틈은 28px 이상 붓글씨',x.px(s.m)>=28,x.px(s.m));
 const bar=()=>+(/scaleX\(([\d.]+)\)/.exec(x.doc.getElementById('r1641Sign').fillBar.style.transform)||[])[1],a=bar();x.run(1);x.shot();const b=bar();ok('① 남은 시간만큼 줄이 줄어든다',a>b&&b>0&&a<1,[a,b]);x.run(2);ok('① 빈틈이 끝나면 바탕도 걷힌다',!x.seen(x.shot().m));
 x.open();x.run(.2);x.shot();x.E.modal=false;x.w.__STORYWORLD_BOSS_STAGE_R1641__.set?.(false);x.run(.1);const z=x.shot();ok('① 연출을 꺼도 글자와 바탕은 늘 함께 있거나 함께 없다',!!z.t===x.seen(z.m),[z.t,x.seen(z.m)]);});
go(()=>{const x=mk();x.start();x.st.announce(x.e,'검은 뿌리',x.E.time+.6);x.run(.1);const s=x.shot();ok('① 스킬 이름도 바탕 위에 뜬다',s.t?.text==='검은 뿌리'&&x.seen(s.m)&&x.px(s.m)>=22&&x.px(s.m)<30,[s.t,x.px(s.m)]);ok('③ 스킬 이름에는 금빛이 없다',!/x-pop/.test(s.m?.className||''));});
go(()=>{for(const [side,dx] of [['왼쪽',-1.5],['오른쪽',1.5]]){const x=mk({phone:true});x.start();x.E.player.x=x.e.x+dx;x.E.player.y=x.e.y-dx;x.look(110);x.open();x.run(.6);x.look(110);const s=x.shot(),q=x.E.pr(x.e.x,x.e.y),p=x.E.pr(x.E.player.x,x.E.player.y);
  ok('② 위가 막히면 옆으로 비켜 선다: 영웅이 '+side,s.t&&Math.abs(s.t.x-q.x)>30&&Math.sign(s.t.x-q.x)===-Math.sign(p.x-q.x),[s.t,q,p]);ok('② 그래도 체력 막대 아래에 있다',s.t&&s.t.y-14>=69&&s.t.x>30&&s.t.x<814,s.t);
  const xs=[];for(let i=0;i<30;i++){x.E.look(0,i%2?.02:-.02);x.run(1/60);xs.push(x.shot().t.x-x.E.pr(x.e.x,x.e.y).x);}ok('④ 옆자리에서 떨리지 않는다',Math.max(...xs)-Math.min(...xs)<1,xs.slice(0,6));}});
go(()=>{const x=mk({phone:true});x.start();x.look(290);x.open();x.run(.6);x.look(290);const s=x.shot(),q=x.E.pr(x.e.x,x.e.y);ok('② 휴대폰이라도 위가 비면 머리 위',s.t&&Math.abs(s.t.x-q.x)<1&&s.t.y<q.y-40,[s.t,q]);});
go(()=>{for(const [k,o,want] of [['보통',{},true],['모션 줄이기',{osReduced:true},false],['성능 낮음',{store:{'storyworld.r1043.perf7':'{"step":2}'}},false]]){const x=mk(o);x.start();x.open();x.run(.1);const s=x.shot();ok('③ 열린 순간 금빛이 번진다: '+k,x.seen(s.m)&&/x-pop/.test(s.m.className)===want,s.m?.className);}});
go(()=>{const x=mk({layer:false});x.start();x.open();x.run(.3);const s=x.shot();ok('④ 글자층이 없어도 글자는 뜬다',s.t?.text==='빈틈'&&s.t.alpha===1&&!s.m&&!x.st.inspect().lastError,x.st.inspect().lastError);});
{const vm=require('vm'),lit=/\/\*INK\*\/('(?:[^'\\]|\\.)*')\/\*END\*\//.exec(C('first-hud-r2069.js')),have=new Set(vm.runInNewContext(lit[1])),names=JSON.parse(fs.readFileSync(path.join(__dirname,'skill-names.json'),'utf8')),A=world({canon:true,files:['boss-gimmick-data-r1640.js','boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','boss-signature-r1642.js','boss-signature-r1647.js']}).w.__STORYWORLD_BOSS_IDENTITY_R1346__,all=[...new Set([...names,...A.table().map(s=>s.sig&&(s.sig.label||s.sig.why)).filter(Boolean)])],miss=all.filter(t=>[...t].some(c=>c!==' '&&!have.has(c)));
 ok('⑤ 스킬 이름과 빈틈의 글자가 붓글씨 글꼴에 다 있다',all.length>80&&names.includes('빈틈')&&!miss.length,[all.length,miss.slice(0,5)]);}
ok('바깥 글꼴·그림을 새로 부르지 않는다',!/https?:\/\//.test(src.replace(/\/\/.*$/gm,'')));
ok('배포 사본이 원본과 같다',fs.readFileSync(path.join(R,'runtime-text/boss-stage-r1641.js'),'utf8')===src);
ok('자동 검사에 들어 있다',fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1656/r1656-cpu-check.cjs'));
console.log(`R1656 cpu ${n-bad}/${n}`);process.exit(bad?1:0);

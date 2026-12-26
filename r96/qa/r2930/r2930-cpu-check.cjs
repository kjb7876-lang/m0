// R2930 CPU 검사: 천사의 가면과 의목사 후보생(ep1a11) 루시퍼 처치 뒤 침대 곁 인물 = 미카엘라.
//  사용자 2026-12-26 "교만루시퍼 잡고 나오는데 npc가 미카엘라가 아니라 남자의목사가나오는문제 개선"(11-26 R1341 결정이 병합되지 않은 PR #1043 에만 있었다).
//  정상(그림·흉상·이름·창·알림·목표) · 경계(칸 순환, 보스 전 단계, 시트 실제 크기) · 회귀(세이브 낱말, 옛 세이브, 다른 보스 뒤 인물, 정본에 적힌 사람과 일치).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'../..');let n=0;const J=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v,ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.deepStrictEqual(J(a),J(b),m);n++;};
const rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=rd('client-source/npc-r790.js');
const h791=rd('qa/r791/r791-cpu-check.cjs'),a=h791.indexOf('function world('),b=h791.indexOf("\n{const w=world();ok(w.api.zones()");ok(a>0&&b>a,'R791 검사 틀');
const world=new Function('vm','src','J','return '+h791.slice(a,b).trim())(vm,src,J);
const DIR='assets/r2930/npc/',SHEET=DIR+'michaela-seat6.webp',BUST=DIR+'michaela-bust.webp',NPC='room.props.find(p=>p.r790NPC)',draw=w=>{w.run(`drawProp(${NPC})`);return w.log().drawn.at(-1);};
// webp 크기(VP8X/VP8L/VP8)
function size(f){const d=fs.readFileSync(f),k=d.toString('latin1',12,16);if(k==='VP8X')return[1+d.readUIntLE(24,3),1+d.readUIntLE(27,3)];if(k==='VP8L'){const v=d.readUInt32LE(21);return[(v&16383)+1,((v>>>14)&16383)+1];}return[d.readUInt16LE(26)&16383,d.readUInt16LE(28)&16383];}
// ── 정상: 보스 뒤 ──
{const w=world({zoneId:'ep1a11'});w.run('tick(.1)');const p=w.run(NPC);ok(p,'보스 뒤 제단 곁에 선다');eq(p.r790NPC,'michaela','인물 종류');w.run('tick(2)');
 const xs=new Set();for(let i=0;i<24;i++){w.run('tick(.1)');const d=draw(w);eq(d.path,SHEET,'들판 그림 = 앉은 미카엘라');const r=d.frame.assetFrame.sourceRect;ok(r[0]%384===0&&r[0]>=0&&r[0]<2304&&r[1]===0&&r[2]===384&&r[3]===384,'칸 '+r);xs.add(r[0]);}ok(xs.size===6,'여섯 칸이 다 돈다 '+[...xs]);
 ok(!w.log().drawn.some(d=>/physician/.test(d.path)),'남자 그림이 한 번도 안 그려진다');
 w.run('updateHUD()');const q=w.run('__el.questText.textContent');ok(/미카엘라/.test(q)&&!/의목사/.test(q),'목표 글 '+q);
 w.run('interact()');const h=w.log().panel[0];ok(h.includes('<h2>미카엘라</h2>'),'창 이름');ok(h.includes('./'+BUST),'창 흉상');ok(!/physician|남자|<h2>의목사/.test(h),'남자 의목사 흔적 없음');ok(h.includes('이야기를 듣는다'),'답 그대로');
 w.run('__btn.npcTakeR790()');ok(w.api.taken(),'받음');ok(!w.log().toast.some(t=>/의목사/.test(t)),'알림에 의목사 없음 '+w.log().toast);eq(w.run('serializeSave().npcR790'),{version:1,rooms:{'STORY:ep1a11':{heardWorlds:true}}},'세이브 낱말 그대로');}
{const w=world({zoneId:'ep1a11'});w.run('tick(.1);player.x=5.5;player.y=8;interact()');const t=w.log().toast.at(-1)||'';ok(/미카엘라/.test(t)&&!/의목사/.test(t),'출구 문 알림 '+t);}
{const w=world({zoneId:'ep1a11'}),t=w.api.talk('ep1a11');eq(t.choices.filter(c=>c.ok).length,1,'맞는 답 하나');eq(t.choices.length,3,'답 셋');}
// ── 경계: 보스 전에는 없다 · 옛 세이브 ──
for(const ph of ['route','rally','door','doorStory','boss']){const w=world({zoneId:'ep1a11',phase:ph});w.run('tick(.1)');ok(!w.run('room.props.some(p=>p.r790NPC)'),ph+': 아직 없음');}
for(const ph of ['exitStory','done']){const w=world({zoneId:'ep1a11',phase:ph});w.run('tick(.1)');ok(w.api.taken(),ph+': 옛 세이브는 들은 것으로');eq(w.run(NPC).r790NPC,'michaela',ph+': 이어해도 미카엘라');eq(draw(w).path,SHEET,ph+': 이어해도 같은 그림');}
// ── 자리: 앞(화면 아래 = x+·y+)의 기둥·벽에 가리지 않는 자리(헤드리스 실측: 제단 앞 기둥 뒤에 앉아 몸이 안 보였다) ──
{const A=world({zoneId:'ep1a11'}).api.pure.around,c={x:15,y:13},free=()=>false,first=A(c,free);ok(Math.abs(first.x-(15+Math.cos(.35)*1.9))<1e-9,'빈 방이면 자리 순서 그대로');
 const pil={x:first.x+1.4,y:first.y+1.4},isB=(x,y,r)=>Math.abs(x-pil.x)<.5+r&&Math.abs(y-pil.y)<.5+r,hid=q=>{for(let d=.4;d<=2.5;d+=.1)if(isB(q.x+d,q.y+d,.2))return true;return false;};ok(hid(first),'검사 상황: 첫 자리는 가린다');
 const q=A(c,isB);ok(q&&!hid(q)&&!isB(q.x,q.y,.34),'기둥에 안 가리는 빈 자리 '+JSON.stringify(q));ok(Math.hypot(q.x-15,q.y-13)<=2.4,'그래도 제단 곁');
 // 실제 ep1a11 제단 방의 기둥 넷(헤드리스 blocked() 실측). 기둥은 화면에서 약 4.5칸 높이라 비스듬히 앞에 있어도 몸을 가린다.
 const PIL=[[11.5,9.5],[11.5,15.5],[20,16.5],[16.5,18.5]],real=(x,y,r)=>PIL.some(([a,b])=>Math.abs(x-a)<.5+r&&Math.abs(y-b)<.5+r),hides=q=>PIL.some(([a,b])=>{const d=((a-q.x)+(b-q.y))/2,s=((a-q.x)-(b-q.y))/2;return d>0&&d<5&&Math.abs(s)<.9;});
 ok(hides({x:16.785,y:13.652}),'검사 상황: 예전 자리는 오른쪽 앞 기둥이 가린다');const v=A(c,real);ok(v&&!hides(v),'실제 방: 어느 기둥에도 안 가린다 '+JSON.stringify(v));ok(Math.hypot(v.x-15,v.y-13)<=2.4,'실제 방: 제단 곁');
 {const s=((v.x-15)-(v.y-13))/2,u=-((v.x-15)+(v.y-13))/2;ok(!(u>.3&&Math.abs(s)<1),'제단 위 지명 글자(C · 기억의 전투)와 겹치지 않는다 s='+s.toFixed(2)+' u='+u.toFixed(2));}
 const all=(x,y)=>x>17.5||y>15.3;ok(A(c,all),'모든 자리가 조금씩 가려도 자리는 나온다');eq(A(c,()=>true),null,'다 막히면 없음');eq(A(null,free),null,'제단 없음');}
// ── 파일: 실제로 실리는 자산 ──
ok(rd('runtime-text/npc-r790.js')===src,'runtime-text 사본 같음');const man=rd('runtime-manifest.json'),inp=rd('runtime-inputs.json');
for(const [f,s] of [[SHEET,[2304,384]],[BUST,[512,512]]]){eq(size(path.join(R,'runtime-text',f)),s,f+' 크기');ok(man.includes('"'+f+'"')&&inp.includes('"'+f+'"'),f+' 빌드 목록');}
// ── 회귀: 다른 보스 뒤 인물과 정본 ──
const g={};vm.runInNewContext(rd('client-source/story-canon-r106-data.js'),{window:g});const canon=g.__STORYWORLD_STORY_CANON_R106__,find=o=>{const out={};(function f(v){if(!v||typeof v!=='object')return;if(typeof v.id==='string'&&v.blocks)out[v.id]=v.blocks.flatMap(b=>b.paras||[]).join('\n');Object.values(v).forEach(f);})(o);return out;},T=find(canon);
ok(/침대 곁을 보니 미카엘라가 앉아 있었다/.test(T.ep1a11),'정본: 침대 곁은 미카엘라');
for(const [z,kind,art,word] of [['ep1a10','medic','medic-idle6',/의료진에게 도움/],['last305','chief','GoblinFluteKing',/두목/]]){const w=world({zoneId:z});w.run('tick(.1)');eq(w.run(NPC).r790NPC,kind,z+' 인물 그대로');ok(draw(w).path.includes(art),z+' 그림 그대로');ok(word.test(T[z]),z+' 정본과 같은 사람');}
eq([...world().api.zones()].sort(),['ep1a10','ep1a11','ep1b05','last303','last305','murder04'],'서사 인물이 서는 지역 전부');
console.log('R2930 CPU 검사 통과: '+n+'개');

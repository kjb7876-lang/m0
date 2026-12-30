'use strict';
// R3957 강화 창 "자세히"에 남은 수식을 문장으로, 줄은 낱말 사이에서만. panels.json = R3955 까지 넣은 판에서 "자세히"와 접힌 칸을 모두 펴고 보인 글(새 게임 / 90레벨에 고루 배운 뒤 / 재능 창 / 사몽 안내 창).
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,900):'');}else console.log('ok  ',m);},eq=(a,b,m)=>ok(a===b,m,[a,b]);
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},cs=f=>rd(path.join(R,'client-source',f)),N='panel-plain-r3955.js',src=cs(N);
ok(rd(path.join(R,'runtime-text',N))===src,'사본 같음');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3957/r3957-cpu-check.cjs'),'CI 검사 줄');
const X={localStorage:{getItem:()=>null},NodeFilter:{SHOW_TEXT:4},console,document:{getElementById:()=>null}};X.window=X;X.MutationObserver=class{observe(){}};vm.createContext(X);vm.runInContext(src,X);
const say=X.__STORYWORLD_PANEL_PLAIN_R3955__.say,P=JSON.parse(rd(path.join(__dirname,'panels.json'))),all=[...new Set(Object.values(P).flat())];
// ── 1. 기술 카드: 배우기 전·배운 뒤·끝까지. 수치는 뜻이 같아야 한다 ──
const T=' · 단계마다 사거리·범위 +8% · 최대 7단계 · 2~7단계 비용 = 다음 단계².',L=k=>'아직 배우지 못해 쓸 수 없습니다. '+k+'점으로 배웁니다(자동 스킬레벨업이 Q→W→E→R 순서로 저절로 배움).';
eq(say(L(1)+T),'1점으로 배웁니다. 자동 스킬레벨업을 켜 두면 저절로 배웁니다. 단계마다 사거리와 범위가 8% 넓어집니다.','Q 배우기 전');
eq(say(L(2)+' · 피해 ×1.15 · 재사용 ×1.49'+T),'2점으로 배웁니다. 자동 스킬레벨업을 켜 두면 저절로 배웁니다. 단계마다 사거리와 범위가 8% 넓어집니다. 피해는 15% 크고, 다시 쓰는 시간은 49% 깁니다.','W 배우기 전');
eq(say('범위 ×1.16 → ×1.24.'+T),'사거리와 범위가 기본보다 16% 넓습니다. 다음 단계에서는 24%가 됩니다.','Q 셋째 단계');
eq(say('범위 ×1.51 → ×1.61. · 피해 ×1.5 · 재사용 ×1.95'+T),'사거리와 범위가 기본보다 51% 넓습니다. 다음 단계에서는 61%가 됩니다. 피해는 50% 크고, 다시 쓰는 시간은 95% 깁니다.','R 셋째 단계');
eq(say('범위 ×1.00 → ×1.08.'+T),'다음 단계에서 사거리와 범위가 8% 넓어집니다.','Q 첫 단계(0% 라고 적지 않는다)');
eq(say('범위 ×1.92 (최대). · 피해 ×1.5 · 재사용 ×1.95'+T),'사거리와 범위가 기본보다 92% 넓습니다. 끝까지 올렸습니다. 피해는 50% 크고, 다시 쓰는 시간은 95% 깁니다.','끝까지');
eq(say('범위 ×1.48 (최대). · 피해 ×1 · 재사용 ×1'+T),'사거리와 범위가 기본보다 48% 넓습니다. 끝까지 올렸습니다.','차이가 없으면 적지 않는다');
eq(say(L(2)+' · 피해 ×1.15 · 재사용 ×0.9'+T),'2점으로 배웁니다. 자동 스킬레벨업을 켜 두면 저절로 배웁니다. 단계마다 사거리와 범위가 8% 넓어집니다. 피해는 15% 크고, 다시 쓰는 시간은 10% 짧습니다.','다시 쓰는 시간이 줄어든 경우');
// 원문 틀은 코드에서 가져와 바뀌면 걸리게
{const s=cs('skill-growth-r663.js');for(const t of["'아직 배우지 못해 쓸 수 없습니다. '","점으로 배웁니다(자동 스킬레벨업이 Q→W→E→R 순서로 저절로 배움).'","' (최대)'","단계 · 2~7단계 비용 = 다음 단계².'"])ok(s.includes(t),'기술 카드 원문 틀 그대로: '+t);}
// ── 2. 특수 패시브 긴 글 ──
const PV=(a,i)=>a+' 지금 영웅의 '+i+'번째 확률 발동 패시브만 강화합니다(패시브 1·2·3 따로). 단계마다 그 갈래 확률이 오르고(영웅 합계 곡선 11.1%→77.7% 기준) 재발동 대기가 7%씩 줄며, 그만큼 고정 피해는 줄어 초당 기대 피해는 비슷합니다. 체력 비례 피해는 그대로. 비용 = 다음 단계(1~7점).',PT=' 그만큼 한 번의 피해는 줄지만, 적의 체력에 비례하는 피해는 그대로입니다.';
eq(say(PV('이 갈래 발동 확률 약 18% → 19.3% · 재발동 대기 ×1.00 → ×0.93.',1)),'터질 확률이 약 18%에서 19.3%로 오르고, 다시 터지기까지의 시간이 7% 짧아집니다.'+PT,'특수 패시브 0단계');
eq(say(PV('이 갈래 발동 확률 약 8.8% → 10.9% · 재발동 대기 ×0.79 → ×0.72.',2)),'터질 확률이 약 8.8%에서 10.9%로 오르고, 다시 터지기까지의 시간이 28% 짧아집니다. (지금 21%)'+PT,'특수 패시브 3단계');
eq(say(PV('이 갈래 발동 확률 약 77.7% (최대) · 재발동 대기 ×0.51.',3)),'터질 확률은 약 77.7%, 다시 터지기까지의 시간은 49% 짧습니다. 끝까지 올렸습니다.'+PT,'특수 패시브 최대');
ok(cs('passive-growth-r971.js').includes("번째 확률 발동 패시브만 강화합니다(패시브 1·2·3 따로). 단계마다 그 갈래 확률이 오르고"),'특수 패시브 원문 틀 그대로');
// ── 3. 나머지 수식 ──
eq(say('최대 체력 777 유지. 다음 단계: 받는 피해 약 6.5% 감소, 체력 50.3 회복.'),'다음 단계에서 받는 피해가 약 6.5% 줄고 체력을 50 회복합니다. 최대 체력은 777 그대로입니다.','깊어지는 생명');
eq(say('최대 체력 777 유지. 다음 강화: 받는 피해 약 3.9% 감소, 체력 30.3 회복. '),'다음 단계에서 받는 피해가 약 3.9% 줄고 체력을 30 회복합니다. 최대 체력은 777 그대로입니다. ','단단한 자아(뒤 칸 유지)');
eq(say('강화 비용 9점 (k단계 k²점)'),'강화 비용 9점','비용 뒤 수식');eq(say('강화 비용 1점 · 한 번만 구매'),'강화 비용 1점 · 한 번만 구매','한 번만 사는 것은 그대로');
eq(say('현재 누적 0 / 7 · 사몽 0.0초 · 대기 0초'),'지금까지 EGO를 0번 썼습니다.','사몽 안내 처음');eq(say('현재 누적 7 / 7 · 사몽 12.4초 · 대기 30초'),'지금까지 EGO를 7번 썼습니다. 사몽각성이 12.4초 남았습니다. 30초 뒤에 다시 깨어날 수 있습니다.','사몽 안내 깨어난 동안');
// ── 4. 전부 ──
const BAN=/[²∑]|[×=→]|\bk단계|[이그] 갈래|곡선|무한강화|상한 적용|순차 적용|독립형|STORY|DREAM|소유 플레이어|적용됩니다\. 별도|\d단계 비용/;
ok(all.length>150,'글을 충분히 모았다',all.length);{const b=all.filter(t=>BAN.test(say(t)));ok(!b.length,'수식과 도구 말투가 남지 않는다 '+b.length,b);}
ok(all.every(t=>say(say(t))===say(t)),'두 번 거쳐도 같다',all.filter(t=>say(say(t))!==say(t)));
{const ch=all.filter(t=>say(t)!==t).map(say).filter(Boolean);ok(ch.length>=40,'충분히 고쳤다',ch.length);const b=ch.filter(t=>/(해요|돼요|어요|예요)[.]?$| — |이\(가\)|합일몽세|몽세/.test(t));ok(!b.length,'합니다체, 줄표 없이',b);const long=ch.filter(t=>t.length>125);ok(!long.length,'한 덩어리가 길지 않다',long);}
// 카드의 잠금·비용을 읽는 코드가 기대는 말은 남아야 한다
for(const t of all.filter(t=>/강화 비용 \d+점|레벨 \d+ 해금|열립니다/.test(t))){const a=say(t),k=(t.match(/강화 비용 \d+점|레벨 \d+ 해금/)||[''])[0];if(k&&!a.includes(k)){ok(false,'비용·잠금 말이 남는다',[t,a]);break;}}
{const s=all.filter(t=>/^\d+ ?점|^[QWER] · |\d단계 \/ /.test(t)),b=s.filter(t=>say(t)!==t);ok(s.length>20&&!b.length,'카드 이름·단계는 그대로',b);}
{const K=[...(X.__STORYWORLD_PANEL_PLAIN_R3955__.keys2?.()||[])],S=new Set(all.map(t=>t.trim())),un=K.filter(k=>!S.has(k));ok(K.length>=20&&!un.length,'표의 글은 모두 창에 실제로 있는 글이다',un);const hit=[];for(const f of fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')&&!/panel-(plain|words)/.test(f))){const s=cs(f);for(const k of K)for(const q of["'",'"','`'])if(new RegExp('(includes|startsWith|===|indexOf)\\(?\\s*'+q+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(s))hit.push([f,k]);}ok(!hit.length,'이 글로 요소를 찾는 코드가 없다',hit);}
// ── 5. 줄은 낱말 사이에서만 ──
ok(/#panel\{word-break:keep-all;overflow-wrap:(break-word|anywhere)\}/.test(src),'창 전체 줄바꿈 규칙');
// ── 5-2. 종이 위 카드 이름 옆 '스킬 연출' 꼬리표: 노란 글씨라 종이에서 안 읽혔다(대비 1.2). 4.5 이상 ──
{const m=/#panel \.card\.upgrade\.r102Skill strong::after\{([^}]+)\}/.exec(src),c=/color:#([0-9a-f]{6})/i.exec(m?.[1]||'')?.[1],lum=h=>{const v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];},cr=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05);};
 ok(!!c&&cr(c,'d9c9a3')>=4.5,'꼬리표가 종이 위에서 읽힌다',c&&cr(c,'d9c9a3'));ok(!!m&&!/✦/.test(m[1])&&/white-space:nowrap/.test(m[1]),'별표 없이 한 덩어리로');}
// ── 5-3. 합계 줄이 둘(R169 뒤 값 / R62 옛 값)이라 숫자가 서로 달랐다: 새 합계가 있으면 옛 줄은 감춘다 ──
{const D=X.__STORYWORLD_PANEL_PLAIN_R3955__.dup;const mk=(t,c)=>({textContent:t,className:c||'',hidden:false,style:{}});ok(typeof D==='function','겹친 합계 고르기');
 if(D){const a=[mk('지금 효과: 위력 +18%, 공격 간격 -14%, 다시 쓰는 시간 -13%','r169rule'),mk('공격 간격 -7.7%, 다시 쓰는 시간 -7.1%, 최대 체력 +54'),mk('사용 가능 672 포인트')];eq(D(a).map(e=>e.textContent).join('|'),'공격 간격 -7.7%, 다시 쓰는 시간 -7.1%, 최대 체력 +54','옛 합계만 고른다');eq(D(a.slice(1)).length,0,'새 합계가 없으면 옛 줄을 남긴다');eq(D([a[0],mk('다시 쓰는 시간 -7.1%')]).length,1,'한 가지만 올렸을 때도');eq(D([a[0],mk('기본 공격 간격이 5% 짧아집니다.')]).length,0,'다른 문장은 그대로');}}
// ── 6. 회귀 ──
for(const f of['hapil-canon-r106-improved.txt','hapil-canon-r122-final.txt']){const l=rd(path.join(ROOT,'story-source',f)).split('\n').filter(x=>x.trim()),b=l.filter(x=>say(x)!==x);ok(l.length>100&&!b.length,'정본 문장 그대로 '+f,b.slice(0,3));}
console.log(bad?`FAIL ${bad}/${n}`:`PASS ${n}`);process.exit(bad?1:0);

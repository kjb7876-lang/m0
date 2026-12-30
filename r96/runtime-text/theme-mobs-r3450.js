// R3450 테마서사에는 그 테마의 몹만(사용자 2026-12-28 "기존에 나온몹이 다시 나오는건 안되고 그테마서사의 몹이 색변형해서 나오는건 가능함, 뒤에나올몹이 나오는것도 안됨 그테마서사에는 그테마서사몹만 나와야함").
//  · 순찰 여섯 마리에 덧씌운 다른 지역의 몹(R191 유리 망령·태엽 수집자, R385 가 옮겨 온 기계화·이동문 몹)은 원래 복제해 온 그 지역 몹으로 되돌린다.
//  · 추락(dist06)의 검은기둥 주문사(일곱 기둥의 몹)와 7부에서 다른 지역 그림을 빌려 그리던 잔향(R112)은 그 지역 몹의 색 변형이 선다(R2291 의 색 변형 방식: 2D·3D 가 같은 색표를 씀).
//  · 사몽은 R200·R380 이 이름을 다 고른 뒤 R2291 see 가 rowFor 로 장마다 묻는다.
//  · 사몽·사몽역행에서 대타를 세우던 열아홉 몹은 제 몸을 새로 지어(R3451) 제 이름으로 선다.
//  수·자리·id·nativeId·체력·피해·속도·물결은 건드리지 않는다. 주사실의 유리 망령(ep1a09)·생체 부트로더의 태엽 수집자(ep1b09)처럼 제 고향에 선 몹은 그대로.
//  끄기: localStorage storyworld.r3450.theme {"on":false}
(()=>{'use strict';if(window.__STORYWORLD_THEME_MOBS_R3450__)return;const REV='R3450-theme-1',KEY='storyworld.r3450.theme';
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={patrols:0,variants:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const v=(as,tint,label,own)=>Object.freeze({as,tint,label,...own});/* own = {body:새 3D 몸(R3460), keep:원래 몹의 쏘는 방식을 이어 감. 몹 이름도 보이는 이름(label)이 되고 R1210 표에 쏘는 몹으로 적는다} *//* 공격은 보이는 몸대로(R2680): 검을 든 타락천사는 다가와서 친다 */
const HOME=Object.freeze({ep1a09:'glass',ep1b09:'clock'});
// 옮겨 온 순찰 가운데 다른 테마에서 온 것(cult05 의 '설원 아래의 기계 다리'는 R2291 이 같은 지역의 생체기계 악몽으로 세운다)
const MOVED=/^(cult0[123]|kair07|hando0[123])$/;
// [지역, 고르기, 색 변형(여럿이면 몹 id 로 고르게)]. 쏘는 몹의 변형은 쏘는 몸으로만 둔다(근접 몸으로 바꾸면 싸움의 거리가 달라진다)
const VARIANT=Object.freeze([
 // R3460 본편에서 몹이 두 종뿐이던 지역마다 새로 지은 몹 하나(사용자 2026-12-30 "본편은왜안했어? 이미충분?"·"조사하고 필요하면고품질로생성적용"). 그 지역 몹의 자리에 서고, 3D 를 못 쓰면 그 몹의 색 변형으로 보인다. 다가와 치는 몸은 치는 자리에, 던지는 몸은 쏘는 자리에만
 ['dist06',e=>/^dist06-m1(\b|-)/.test(String(e.nativeId||'')),[v('소환진 타락천사','ember','소환진 화로지기',{body:'homeBrazier',keep:true})]],
 ['dist03',e=>/^dist03-g/.test(String(e.nativeId||'')),[v('피냄새 추적자','ash','종을 뒤집어쓴 성지기',{body:'homeSexton'})]],
 ['ep1b02',e=>/^곰팡이와 오물 봉투/.test(e.name)&&pick(e,5)<2,[v('곰팡이와 오물 봉투','fridge','녹슨 냉장고',{body:'homeFridge'})]],
 ['last305',e=>/^숲 고블린/.test(e.name)&&pick(e,5)<2,[v('숲 고블린','ash','피리에 홀린 늑대',{body:'homeWolf'})]],
 ['kair01',e=>/^최초명령 훈련파동/.test(e.name)&&pick(e,5)<2,[v('최초명령 훈련파동','steel','검은 모래 침공병',{body:'homeTrooper'})]],
 ['kair03',e=>/^시간핵의 명령 파동/.test(e.name)&&pick(e,5)<2,[v('시간핵의 명령 파동','sand','버려진 시간의 모래 더미',{body:'homeHeap'})]],
 ['cult04',e=>/^소환좌 칩 수호체/.test(e.name)&&pick(e,5)<2,[v('소환좌 칩 수호체','linen','이식 칩 신도',{body:'homeImplant'})]],
 ['murder01',e=>/^빗속 횡단보도의 기억 잔향/.test(e.name)&&pick(e,3)===1,[v('빗속 횡단보도의 기억 잔향','paper','젖은 교정지를 뒤집어쓴 형상',{body:'homeProofs'})]],
 ['murder02',e=>/^지워진 CCTV 기록의 잔향/.test(e.name)&&pick(e,4)===2,[v('지워진 CCTV 기록의 잔향','violet','닫히지 않는 7층 방화문',{body:'homeDoor'})]],
 ['murder03',e=>/^옥상으로 돌아온 기억 잔향/.test(e.name)&&pick(e,4)===2,[v('옥상으로 돌아온 기억 잔향','bronze','인과의 고리지기',{body:'homeRinger'})]],
 ['murder01',e=>/^빗속 횡단보도의 기억 잔향/.test(e.name)&&pick(e,3)===2,[v('빗속 횡단보도의 기억 잔향','alarm','끊어지기 직전의 비상벨 잔향')]],
 ['murder02',e=>/^지워진 CCTV 기록의 잔향/.test(e.name)&&pick(e,2)===1,[v('지워진 CCTV 기록의 잔향','rusted','지워진 7층의 CCTV 잔향'),v('지워진 CCTV 기록의 잔향','sooted','검게 덧칠된 CCTV 잔향')]],
 ['murder03',e=>/^옥상으로 돌아온 기억 잔향/.test(e.name)&&pick(e,2)===1,[v('옥상으로 돌아온 기억 잔향','dusk','옥상에 남은 저녁의 잔향'),v('옥상으로 돌아온 기억 잔향','moon','비에 식은 옥상의 잔향')]]]);
// 사몽: 장 → 그 장 몹이 아닌 이름 → 그 장 몹의 색 변형
const DREAM=Object.freeze({
 P:Object.freeze({'부정의 잔영':v('뿌리에서 쏟아진 잔영','lull','자장가를 잃은 잔영'),'포구 검은 안개':v('뿌리에서 쏟아진 잔영','tide','검은 안개에 젖은 잔영')}),
 'S-01':Object.freeze({'뿌리에서 쏟아진 잔영':v('기운 누더기 골렘','rose','장미에 물든 누더기 골렘')})});
const TINT=Object.freeze({ember:{c:'#9c3018',k:.72,b:1.04,t:1.08},alarm:{c:'#a03a34',k:.62,b:1.1,t:1.06},rusted:{c:'#8a5a34',k:.62,b:1.1,t:1.06},sooted:{c:'#3f6488',k:.82,b:1.0,t:1.08},dusk:{c:'#9a4c50',k:.68,b:1.1,t:1.06},moon:{c:'#5f7ea0',k:.62,b:1.14,t:1.05},sand:{c:'#b48c48',k:.72,b:1.5,t:1.04},fridge:{c:'#7f9a94',k:.7,b:1.2,t:1.04},
 lull:{c:'#7a4cb0',k:.76,b:1.1,t:1.07},tide:{c:'#2f8f94',k:.76,b:1.2,t:1.06},rose:{c:'#b02c4a',k:.76,b:1.16,t:1.05}});
const isPatrol=e=>/:r74-patrol:/.test(String(e?.id||'')),TAIL=/(?:\s+(?:증원|후속 증원|추격대|우두머리))+$/;
function hash(e){let h=2166136261;for(const c of String(e.id)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function pick(e,n){return hash(e)%n;}
/** 두 번째 고르기: 맨 아래 비트는 글자들의 짝홀만 따라가 pick 과 늘 같으므로 섞은 뒤 위쪽 비트로 고른다 */
function turn(e,n){let h=hash(e);h=Math.imul(h^h>>>15,2246822507);return(h>>>16)%n;}
function wear(e,q){const n=String(e.name||''),pre=(n.match(/^중간보스 · /)||[''])[0],num=(n.slice(pre.length).match(/(?:\s+(?:\d+|증원|후속 증원|추격대|우두머리))+$/)||[''])[0];
 e.r3450=1;e.r3450From=n;delete e.r385Look;e.name=pre+(q.keep?q.label:q.as)/* 쏘는 새 몸은 제 이름을 쓴다: 근접 몹의 이름으로 쏘지 않게(R2680) */+num;e.r2291={from:q.keep?n:e.name,as:q.as,tint:q.tint,label:q.label,...(q.body?{body:q.body}:null),...(q.keep?{keep:true}:null)};e.r248Key=q.as;if(typeof e.r373Name==='string')e.r373Name=q.as;stats.variants++;}
function home(e,r,id){const d=r.enemies.find(a=>a&&!isPatrol(a)&&!a.boss&&!a.wardChampionR81&&a.nativeId===e.nativeId&&!/^중간보스 · /.test(String(a.name)));if(!d)return;
 let nm=String(d.name||'').replace(TAIL,'');if(!/^kair/.test(id))nm=nm.replace(/\s+\d+$/,'');const lead=/우두머리$/.test(String(e.name))?' 우두머리':'';
 e.r3450=1;e.r3450From=e.name;delete e.r385Look;delete e.r74Monster;if(d.r385Look)e.r385Look=d.r385Look.slice();e.r248Key=String(d.r248Key||nm).replace(TAIL,'');e.name=nm+lead;if(typeof e.r373Name==='string')e.r373Name=nm;stats.patrols++;}
function apply(r,id){if(!prefs.on||!r||!Array.isArray(r.enemies)||r.samongR103)return r;
 for(const e of r.enemies){if(!e||e.r3450||e.boss||!isPatrol(e))continue;if((e.r74Monster==='glass'||e.r74Monster==='clock')&&HOME[id]!==e.r74Monster||e.r385Look&&MOVED.test(id))home(e,r,id);}
 for(const [z,want,list] of VARIANT)if(z===id)for(const e of r.enemies)if(e&&!e.boss&&!e.r2291&&!/^mb-/.test(String(e.nativeId||''))&&want(e))wear(e,list[turn(e,list.length)]);
 return r;}
/** 사몽에서 이 장의 몹이 아니면 대신 설 색 변형 */
function rowFor(e,name){if(!prefs.on||!e?.samongR103)return null;let z=null;try{const x=typeof room==='object'?room?.samongR103:null;if(!x)return null;const m=/^sz115-(S0\d|R[A-G]|M|P)-/.exec(String(x.zone||''));z=m?m[1].replace(/^S0/,'S-0'):x.key;}catch(_){return null;}
 const T=Object.hasOwn(DREAM,z)?DREAM[z]:null;return T&&Object.hasOwn(T,name)?T[name]:null;}
/** R3451: 제 몸(3D)을 새로 지은 사몽·사몽역행의 몹. 정리표(R2291)가 다른 테마의 몹을 대신 세우지 않는다. 사몽 밖(무한생존·탑)은 예전 그대로 */
const OWN=new Set(['식탁의 마네킹 잔영','면도날 종이 아이','관람석 거울의 잔영','호외 신문의 밀고자 잔영','폐선로 태엽 군단병','펄스 척후병','원반 포획체','포낭 곡사체','심해 연산거수','중장 광선포병','프리즘 저격병','녹슨 개찰구 수집체','카이로 회랑의 시계침 수문장 잔영','재주문 도장체','승전식 제복 마네킹 잔영','낚싯바늘 원고지 망령','일곱 나팔의 빈 소매 잔영','검은 공방의 용광로 박제공 잔영','검은 제단의 전선 망자 잔영']);
const owns=(e,name)=>!!(prefs.on&&OWN.has(name)&&typeof room==='object'&&room?.samongR103);
/** 7부에서 다른 지역 그림을 빌려 그리지 않는다(R112 가 묻는다) */
const own=()=>!!prefs.on;
// 방을 다 지은 뒤 R385 의 makeRoom 감싸기가 마지막에 apply 를 부른다(R191 순찰 이름·R385 옮긴 몹이 정해진 다음이어야 한다)
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_THEME_MOBS_R3450__=Object.freeze({revision:REV,KEY,variants:VARIANT,dream:DREAM,tints:TINT,apply,rowFor,own,owns,set,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();

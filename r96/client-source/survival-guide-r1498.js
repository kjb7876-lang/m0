// SW-R1498 – 무한생존 '진행·해금 안내'(사용자 12-17 "무한생존모드 관련 진행·해금·무한탑 이야기 간략정보를 설정이나 어디서 봐서 진행할 수 있게").
// 읽기 전용: 난이도 고르는 화면과 영웅 배치 창(I)에 접힌 <details> 한 칸을 붙인다. 값은 게임이 이미 가진 데이터(R1477 진행·R1430 동 명단·R1431 탑 방)에서만 읽고,
// 없으면 던지지 않고 기본 문구로 둔다. 세이브·진행·밸런스를 바꾸지 않는다.
(()=>{'use strict';
const REV='R1498-survival-guide-1';
if(typeof window==='undefined'||window.__STORYWORLD_SURVIVAL_GUIDE_R1498__)return;
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=()=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__,WG=()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,TW=()=>window.__STORYWORLD_TOWER_R1431__;
const IDS=Object.freeze(['hunter','slayer','hwando','gunner','seoha','neon','lauren','michaela']);
function data(){
 const s=G(()=>T().summary(),null),pure=G(()=>T().pure,null);
 const kills=s?s.kills:0;
 const heroes=IDS.map(id=>({id,name:String(G(()=>HEROES[id].name,id)),need:G(()=>pure.needHero(id),null)})).filter(h=>Number.isFinite(h.need))
  .sort((a,b)=>a.need-b.need).map(h=>({...h,open:h.need<=kills}));
 const sides=G(()=>WG().inspect().wings,[]);
 const rooms=G(()=>TW().rooms().filter(r=>!r.variant||r.variant===1).map(r=>({floors:r.floors,name:r.name})),[]);
 return {live:!!s,kills,tower:s?s.tower:0,east:s?s.east:0,eastTotal:G(()=>WG().pure.EAST.length,0),next:s?s.next:1,needLevel:s?s.level:null,level:s?s.current:null,
  cost:s?s.cost:45,heroes,rooms,wings:{S:sides.includes('S'),W:sides.includes('W'),N:sides.includes('N')}};
}
// 창을 다시 그릴 때마다 <details> 가 새로 만들어져 접히므로 열림 여부를 기억해 둔다(toggle 은 거품이 없어 capture 로 받는다).
let opened=false;
/* toggle 은 비동기라 그 사이 창이 다시 그려져 옛 요소가 떨어지면 못 받는다 → 제목 줄 클릭도 같이 받는다(클릭 처리 전이라 지금 open 의 반대가 새 상태). */
try{if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('toggle',e=>{const t=e&&e.target;if(t&&t.classList&&t.classList.contains('r1498Guide'))opened=!!t.open;},true);
 document.addEventListener('click',e=>{const t=e&&e.target,s=t&&t.closest&&t.closest('.r1498Guide > summary');if(s)opened=!s.parentNode.open;},true);}}catch(_){}
function html(){
 const d=data();
 const flow='<li><b>본진 방어</b> · 정화 코어를 지키며 물결을 버팁니다. 배치 영웅·코어가 버틸 만해지면 돌아다니며 둥지·사냥터로 성장합니다.</li>'
  +'<li><b>동쪽 포탈</b> · 스토리 보스'+(d.eastTotal?' '+d.eastTotal+'명':'')+'과 일기토. 처치할수록 영웅·강화가 열립니다.</li>'
  +'<li><b>남쪽·서쪽 포탈</b> · '+(d.wings.S||d.wings.W?'일부 열려 있습니다.':'준비 중입니다.')+'</li>'
  +'<li><b>북쪽 포탈 · 무한의 탑</b> · '+(d.wings.N?'3D 층을 오르는 보스전입니다. 층마다 필요한 생존 레벨이 있고, 처음 깬 층은 정화 결정을 더 줍니다.':'준비 중입니다.')+'</li>';
 const mine=d.live?'<p>내 진행 · 보스 처치 <b>'+d.kills+'</b>회 (동쪽 '+d.east+' + 탑 '+d.tower+')'+(d.needLevel?' · 다음 탑 '+d.next+'층 필요 <b>Lv.'+d.needLevel+'</b>'+(d.level?' (지금 Lv.'+d.level+')':''):'')+'</p>'
  :'<p>진행은 본진 방어전을 시작한 판에서 쌓입니다. 아래 표는 처치 횟수 기준입니다.</p>';
 const heroes=d.heroes.length?'<p>영웅 영입 조건</p><ul>'+d.heroes.map(h=>'<li>'+esc(h.name)+' · '+(h.need===0?'처음부터':'보스 '+h.need+'회')+(d.live?(h.open?' · 열림':' · 잠김'):'')+'</li>').join('')+'</ul>':'';
 const rooms=d.rooms.length?'<p>탑의 방(이야기 배경)</p><ul>'+d.rooms.map(r=>'<li>'+esc(r.floors[0])+'~'+esc(r.floors[1])+'층 · '+esc(r.name)+'</li>').join('')+'</ul>':'';
 return '<details class="r1498Guide"'+(opened?' open':'')+' style="margin:.6em 0;text-align:left"><summary style="cursor:pointer"><b>진행·해금 안내</b></summary>'
  +'<div style="font-size:.92em;line-height:1.55;padding:.4em .2em"><ol>'+flow+'</ol>'+mine
  +'<p>보스 처치 횟수가 늘수록 영웅 강화 카드 종류도 늘어납니다. 영웅 배치 창(I)에서도 이 안내를 볼 수 있습니다.</p>'+heroes+rooms+'</div></details>';
}
window.__STORYWORLD_SURVIVAL_GUIDE_R1498__=Object.freeze({revision:REV,data,html});
})();

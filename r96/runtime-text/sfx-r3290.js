/* R3290 제미나이 663번 효과음 팩(사용자 전달, 2026-12-27) 가운데 지금 소리보다 나은 자리만 (21종 중 4종).
 *  · 소리가 아예 없던 재해 셋: 화산이 터질 때, 회오리가 도는 동안, 번개가 내리칠 때(disaster-r330 이 cues 를 자기 대기줄에 넣으므로 보스가 쓰러지면 함께 취소)
 *  · 늪 바닥을 걸을 때 물 밟는 소리(sfx-rules-r1049 가 step 을 물음)
 * 나머지 17종은 지금 소리보다 단순하거나 낮은 쿵이 많아 쓰지 않음(docs/sound-rules.md 11절). 파일은 scripts/build-sfx-r3290.py 가 만든다.
 * 끄기: localStorage storyworld.r3290.sfx = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_SFX_R3290__)return;
 let on=true;try{on=localStorage.getItem('storyworld.r3290.sfx')!=='0';}catch(_){}
 const DIR='assets/r3290/sfx/';
 const SETS={r3290Volcano:['volcano',.6],r3290Tornado:['tornado',.5],r3290Storm:['storm',.6],r3290StepWater:['step-water',.35]};
 // 재해가 시작된 때(육망성이 끝난 때)부터 몇 초 뒤에 나는가. 화산 = 솟는 1.5초 뒤 세 번, 번개 = 열세 줄기 가운데 1·5·9·13번째가 닿는 때.
 const CUES={volcano:[1.55,2.85,4.15].map(t=>[t,'r3290Volcano']),tornado:[.3,2,3.7].map(t=>[t,'r3290Tornado']),storm:[0,4,8,12].map(i=>[1+i*.24,'r3290Storm'])};
 function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;
  for(const [kind,[file,gain]] of Object.entries(SETS)){if(soundProfiles[kind]?.length)continue;
   soundProfiles[kind]=[1,2].map(i=>({key:kind+'-'+i,path:DIR+file+'-'+i+'.ogg',gain,r541:true}));
   if(typeof register==='function')for(const r of soundProfiles[kind])try{register(r.path,'audio','sfx r3290 '+r.path);}catch(_){}}
  const al=window.__STORYWORLD_SFX_COMFORT__?.aliases;if(al&&!al.r3290StepWater)al.r3290StepWater='dodge';}/* 발소리 길이(0.5초)로 */
 const family=()=>{try{const L=room.exploration;return L.surface?.art?.r81Environment||L.worldWardR81?.environment?.family||window.__STORYWORLD_ENVIRONMENT_R81__?.specs?.[room.id]?.family||'';}catch(_){return'';}};
 apply();
 if(on&&typeof setupAudio==='function'){const base=setupAudio;setupAudio=function(){const r=base.apply(this,arguments);apply();return r;};}
 window.addEventListener?.('load',apply,{once:true});
 window.__STORYWORLD_SFX_R3290__=Object.freeze({revision:'R3290-sfx-1',enabled:()=>on,apply,cues:k=>on&&CUES[k]||[],step:()=>on&&family()==='swamp'?'r3290StepWater':'r1049Step'});
})();

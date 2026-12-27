/* R3295 제미나이 679번 효과음 팩(사용자 전달, 2026-12-27) 14종 가운데 지금 소리보다 나은 것만.
 *  재 보니 지금 소리 네 가지가 거의 한 음만 울리는 전자음이었다(가장 센 40Hz 띠 셋의 몫: 단추 .99·구슬 .99·미카엘라 기본 공격 1.00·회피 .71, 게임 소리 가운데 값 .32).
 *  · 단추 = 종이를 짚는 소리, 구슬 = 먹이 스며드는 소리에 옅은 울림, 미카엘라 기본 공격 = 피의 칼바람, 회피 = 먹 스침. 음량·간격·역할 규칙은 예전 줄 그대로.
 *  · 지역 정리음은 두 장 가운데 전자음이던 둘째 장(1.00)을 쓰지 않는다. 받은 징 소리도 .95 라 넣지 않았다.
 *  · 소리가 없던 재해 셋(유성우·낙석·지진 균열)에 무너지는 소리. 떨어지는 때에 맞춰 disaster-r330 이 cues 를 제 대기줄에 넣는다(보스가 쓰러지면 함께 취소).
 *  안 쓴 것과 까닭은 docs/sound-rules.md 12절. 파일은 scripts/build-sfx-r3295.py 가 만든다. 귀로 듣는 검증은 하지 못했다.
 *  끄기: localStorage storyworld.r3295.sfx = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_SFX_R3295__)return;
 let on=true;try{on=localStorage.getItem('storyworld.r3295.sfx')!=='0'&&localStorage.getItem('storyworld.r541.sfx')!=='0';}catch(_){}
 const DIR='assets/r3295/sfx/',MARK=DIR;
 // 바꾸는 종류: [파일 이름, 장수, 줄 배율(예전 줄과 같은 값)]
 const SWAP={r544Click:['click',2,.35],pickup:['pickup',3,.55],r546Atk_michaela:['slash',3,.6],r546Dodge:['dash',2,.7]},QUAKE=['quake',3,.6];
 const CUES={meteor:[.95,1.61,2.27],rockfall:[.9,1.7,2.5],quake:[.5,1.2]};// 육망성이 끝난 뒤 몇 초에 떨어지나
 const rows=(kind,[file,count,gain])=>Array.from({length:count},(_,i)=>({key:'r3295-'+kind+'-'+(i+1),path:DIR+file+'-'+(i+1)+'.ogg',gain,r541:true}));
 const known=new Set(),mine=list=>!!list?.length&&list.every(r=>String(r?.path).startsWith(MARK));
 function put(kind,spec){if(mine(soundProfiles[kind]))return;soundProfiles[kind]=rows(kind,spec);
  if(typeof register==='function')for(const r of soundProfiles[kind])if(!known.has(r.path)){known.add(r.path);try{register(r.path,'audio','sfx r3295 '+r.path);}catch(_){}}}
 function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;
  for(const kind of Object.keys(SWAP))put(kind,SWAP[kind]);put('r3295Quake',QUAKE);
  const clear=soundProfiles.r546Clear;if(clear?.length>1&&clear.some(r=>/r546\/sfx\/clear-2\.ogg$/.test(r?.path)))soundProfiles.r546Clear=clear.filter(r=>!/clear-2\.ogg$/.test(r.path));}
 apply();
 if(on&&typeof setupAudio==='function'){const base=setupAudio;setupAudio=function(){const r=base.apply(this,arguments);apply();return r;};}
 window.addEventListener?.('load',apply,{once:true});
 window.__STORYWORLD_SFX_R3295__=Object.freeze({revision:'R3295-sfx-1',enabled:()=>on,apply,cues:k=>on&&CUES[k]?CUES[k].map(t=>[t,'r3295Quake']):[],directListeningVerified:false});
})();

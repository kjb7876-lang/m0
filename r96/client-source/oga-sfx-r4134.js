/* R4134 전자음처럼 들리던 효과음을 실제 녹음으로 (사용자 2027-01-01 "효과음 밤티나는거 그만쓰시고 https://opengameart.org … 퀄있는 사운드로 바꾸세요 검토적용").
 *  효과음 1,340개를 재서 에너지가 좁은 띠에 몰린 것(맨소리 몫 .45 이상이고 영웅·보스·몹이 직접 내는 것) 63종을 골랐다. 사용자가 받아 올린 OpenGameArt CC0 묶음의 녹음을 겹치고 다듬어 만든 파일(scripts/build-sfx-r4134.py)로 줄의 경로만 바꿔 끼운다.
 *  크기 배율·소리 자리·간격·판정은 그대로. 사용자가 직접 준 적중음(R1476)·빗방울·하울링, 서사 음성은 건드리지 않는다. 옛 파일도 그대로 둔다.
 * 끄기: localStorage storyworld.r4134.sfx='0'. 귀로 듣는 검증은 하지 못했다. Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_OGA_SFX_R4134__)return;
let on=true;try{on=localStorage.getItem('storyworld.r4134.sfx')!=='0';}catch(_){}
const DIR='assets/r4134/sfx/',stats={swapped:0};let lastError=null;
// 종류: [파일 이름, 변주 수]
const TABLE=Object.freeze({
 swHeal:['heal',2],
 r546Upgrade:['upgrade',1],
 r546Fall:['fall',1],
 r541Door:['door',1],
 r972_echo:['echo',2],
 r544Hit_spirit:['hit-spirit',1],
 r4131Blow_wood:['blow-wood',2],
 r4131Blow_metal:['blow-metal',2],
 r4131Blow_stone:['blow-stone',2],
 r787Sk_slayer_w:['sk-slayer-w',3],
 r787Sk_gunner_w:['sk-gunner-w',3],
 r787Sk_lauren_r:['sk-lauren-r',3],
 r787Sk_seoha_r:['sk-seoha-r',3],
 r546Atk_ego:['ego-atk',2],
 r546Sp_ego_q:['ego-q',1],
 r546Sp_ego_w:['ego-w',1],
 r546Sp_ego_e:['ego-e',1],
 r546Sp_ego_r:['ego-r',1],
 r546Sp_ego_moon:['ego-moon',1],
 r546Sp_ego_violet:['ego-violet',1],
 r546Sp_ego_clones:['ego-clones',1],
 r546Sp_ego_trio:['ego-trio',1],
 r546Sp_ego_trioHit:['ego-triohit',1],
 r546Sp_ego_star:['ego-star',1],
 r546Sp_ego_abyss:['ego-abyss',1],
 r546Sp_ego_repulse:['ego-repulse',1],
 r972_egoSlash:['ego-slash',2],
 r972_egoSlashEnd:['ego-slashend',1],
 r546Atk_persona:['per-atk',2],
 r546Sp_persona_q:['per-q',1],
 r546Sp_persona_w:['per-w',1],
 r546Sp_persona_e:['per-e',1],
 r546Sp_persona_r:['per-r',1],
 r546Sp_persona_repulse:['per-repulse',1],
 r546Sp_persona_star:['per-star',1],
 r546Sp_persona_abyss:['per-abyss',1],
 r546Sp_persona_violetCharge:['per-violet-charge',1],
 r546Sp_persona_violetFire:['per-violet-fire',1],
 r546Sp_persona_meteor:['per-meteor',1],
 r972_perGravity:['per-gravity',2],
 r788BAtk_baekion:['atk-baekion',2],
 r788BHit_baekion:['hit-baekion',3],
 r788BAtk_gate06:['atk-gate06',2],
 r788BHit_gate06:['hit-gate06',3],
 r788BAtk_siren:['atk-siren',2],
 r788BHit_siren:['hit-siren',3],
 r788BDie_lucifer:['die-lucifer',2],
 r788BHit_bluelight:['hit-bluelight',3],
 r789MAtk_mercypriest:['atk-mercypriest',2],
 r789MHit_mercypriest:['hit-mercypriest',3],
 r789MDie_mercypriest:['die-mercypriest',2],
 r789MAtk_slothshell:['atk-slothshell',2],
 r954Die_mistheart:['die-mistheart',3],
 r955Atk_brainwave:['atk-brainwave',3],
 r955Die_brainwave:['die-brainwave',3],
 r955Atk_crystal:['atk-crystal',3],
 r955Hit_crystal:['hit-crystal',3],
 r955Die_excision:['die-excision',3],
 r955Hit_memoryorb:['hit-memoryorb',3],
 r955Die_memoryorb:['die-memoryorb',3],
 r955Die_trainwave:['die-trainwave',3],
 r955Hit_drone:['hit-drone',3],
 r955Hit_orderly:['hit-orderly',3]});
// 공격 준비 목소리(R4127)는 같은 몹의 공격 소리를 빌려 쓴다
const SAME={r4127Atk_brainwave:'r955Atk_brainwave',r4127Atk_crystal:'r955Atk_crystal'};
const seen=new Set(),reg=p=>{if(seen.has(p))return;seen.add(p);try{register(p,'audio','sfx r4134 '+p);}catch(_){}};
function put(kind,from){const rows=soundProfiles[kind];if(!Array.isArray(rows)||!rows.length||rows.every(r=>String(r?.path).startsWith(DIR)))return;const [name,n]=TABLE[from];
 soundProfiles[kind]=Array.from({length:n},(_,i)=>({...rows[i%rows.length],key:`r4134-${kind}-${i+1}`,path:`${DIR}${name}-${i+1}.ogg`}));for(const r of soundProfiles[kind])reg(r.path);stats.swapped++;}
function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;try{for(const k in TABLE)put(k,k);for(const k in SAME)put(k,SAME[k]);}catch(e){lastError=String(e&&e.message||e).slice(0,200);}}
if(on){apply();
 if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);apply();return r;};}
 /* 다른 소리 겹들은 화면이 다 열린 뒤에 한 번 더 제 줄을 넣는다 → 그 뒤에 */
 const go=()=>{apply();try{setTimeout(apply,0);setTimeout(apply,1800);}catch(_){}};if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});}
window.__STORYWORLD_OGA_SFX_R4134__=Object.freeze({enabled:()=>on,apply,table:TABLE,inspect:()=>({on,stats:{...stats},lastError,directListeningVerified:false})});
})();

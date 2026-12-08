// R1440 헤드리스 브라우저 검사(그래픽·GPU·실기기 손맛·자연 플레이는 미검증): 스토리 지역에서 실제 hurt 사슬 전체(방어·보호막·
//  난이도·R53·R71·멀티 감싸기)를 지나 같은 몹 공격이 체력 구간마다 다른 손실을 내는지, 켜짐/꺼짐 비율, 한 타 상한, HUD 글자, 화면 찍기.
import {chromium,boot,go} from '../r444/lib.mjs';
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:1280,height:720}});
let fail=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' '+JSON.stringify(d):''));if(!c)fail++;};
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await go(p,'ep1b08');
const r=await p.evaluate(()=>{const A=window.__STORYWORLD_HP_BAND_R1440__;if(!A)return null;room.engaged=true;
 const mob=room.enemies.find(e=>e.hp>0&&!e.boss);window.__r1440n=0;const M=maxHP();
 const take=(ratio,on,v)=>{A.setEnabled(on);player.hp=M*ratio;player.invincible=0;player.guard=false;player.parry=0;player.shield=0;player.samong=0;const h=player.hp;const res=hurt(v,{owner:mob.id,id:'r1440t'+(++window.__r1440n),kind:'r1440-probe'});return {loss:h-player.hp,res};};
 const out={installed:A.installed,M,mob:!!mob,rows:[]};
 for(const ratio of [1,.95,.8,.62,.47,.3,.2,.1]){const on=take(ratio,true,10),off=take(ratio,false,10);out.rows.push({ratio,on:on.loss,off:off.loss,mult:A.multAt(ratio)});}
 // 큰 한 방(가득 찬 체력)
 out.bigOn=take(1,true,M*2);out.bigOnHp=player.hp;out.modalAfterBig=!!modal;
 A.setEnabled(true);player.hp=M;player.invincible=0;updateHUD();
 out.stats=A.stats();return out;});
ok('R1440 loaded and wrapped R53 admit',!!r&&r.installed===true,r&&r.installed);
if(r){for(const w of r.rows){const exp=w.off*w.mult;ok(`HP ${Math.round(w.ratio*100)}%: on/off loss ratio ≈ ×${w.mult} (full chain)`,w.off>0&&Math.abs(w.on-exp)/exp<.02,[w.on,w.off]);}
 ok('big hit (2×max HP raw) at full HP: capped at 30% max HP, hero alive, no death panel',r.bigOn.loss<=r.M*.3+1e-6&&r.bigOn.loss>0&&r.bigOnHp>=r.M*.7-1e-6&&!r.modalAfterBig,[r.bigOn,r.bigOnHp,r.M]);}
await p.waitForTimeout(600);
const tag=await p.evaluate(()=>{const t=document.getElementById('hpBandR1440');return t&&{text:t.textContent,display:t.style.display,ticks:document.querySelectorAll('.hpBandTickR1440').length};});
ok('HUD shows band tag at full HP',tag&&/×6\.66/.test(tag.text)&&tag.display!=='none',tag);
ok('HUD has 5 faint band ticks',tag&&tag.ticks===5,tag&&tag.ticks);
await p.screenshot({path:new URL('./shot-full.png',import.meta.url).pathname});
await p.evaluate(()=>{player.hp=maxHP()*.18;updateHUD();});await p.waitForTimeout(500);
const tag2=await p.evaluate(()=>document.getElementById('hpBandR1440')?.textContent);
ok('HUD switches to ×0.23 at 18% HP',/×0\.23/.test(tag2||''),tag2);
await p.screenshot({path:new URL('./shot-low.png',import.meta.url).pathname});
ok('no page errors',errs.length===0,errs);
await b.close();console.log(fail?`R1440 browser: ${fail} failed`:'R1440 browser: all passed');process.exit(fail?1:0);

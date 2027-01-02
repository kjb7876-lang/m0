'use strict';
/* R4450 붉은 하이힐(ep1b05)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs, 닿는 거리는 보스 동작 스레드가 게임 키로 잰 값(#2227).
 *  무대감독 = 조명: 무대 등 둘이 비추는 자리만 친다. 불빛은 영웅보다 느리게 따라오고, 불빛 밖의 영웅은 못 치며 깊이 베인다.
 * 쓰는 법: node r4450-cpu-check.cjs [mb] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__';
require('../r4097/duel-check.cjs')({zone:'ep1b05',id:'mb-ep1b05',keep:'무대 장면 공격',tips:{chop:1.92,sweep:1.90,twin:[2.03,2.08],crush:2.25},extra:async({run,play,T})=>{
 T(/무대감독/.test(run('window.__e.name')),'무대감독으로 잰 것 '+run('window.__e.name'));const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97');
 T(st().trait==='spot','고유 특성 조명 '+st().trait);
 // 가만히 서 있으면 불빛이 영웅 위에 머물고 예전처럼 친다
 let lit=0,n=0,seen=new Set();await play(20,()=>{hold();const s=st();n++;if(s.lit)lit++;const id=run('window.__e.attack?.r4093?window.__e.attack.id:null');if(id)seen.add(id);return true;});T(lit/n>.9,'가만히 서면 불빛이 영웅 위에 머묾 '+(lit/n).toFixed(2));T(seen.size>=4,'불빛 안에서는 계속 침 '+seen.size);
 // 보스를 사이에 두고 반대쪽으로 뛰어 나오면 불빛이 늦게 따라온다
 const jump=()=>run(`(()=>{const e=window.__e,a=Math.atan2(player.y-e.y,player.x-e.x);for(const o of[Math.PI,2.8,3.5,2.5,3.8]){const x=e.x+Math.cos(a+o)*2,y=e.y+Math.sin(a+o)*2;if(!blocked(x,y,.3)){player.x=x;player.y=y;player.nav=[];route=[];return true;}}return false})()`);
 let out=[],started=0,fast=0,deep=[],shallow=[];for(let k=0;k<5;k++){await play(6,()=>{hold();return !(st().lit&&!run('window.__e.attack')&&!run(D+'.inspect().open'));});/* 불빛 안, 빈틈 아님 */shallow.push(run('(()=>{const e=window.__e,h=e.hp;hitEnemy(e,40,{});return h-e.hp})()'));
  if(!jump())continue;let t0=run('time'),t1=null,p=null,cut=0;await play(6,()=>{const s=st();if(p&&!run('!!window.__STORYWORLD_BOSS_FURY_R4480__.bond()'))fast=Math.max(fast,Math.hypot(s.light[0]-p[0],s.light[1]-p[1])*30);p=s.light;if(s.lit){t1=run('time');return false;}/* 둘레의 줄에 묶인 영웅은 불빛이 찾아가 친다: 그때는 뺀다 */if(run('!!window.__e.attack?.r4093&&!window.__STORYWORLD_BOSS_FURY_R4480__.bond()'))started++;else if(!cut&&!run(D+'.inspect().open')){cut=1;deep.push(run('(()=>{const e=window.__e,h=e.hp;hitEnemy(e,40,{});return h-e.hp})()'));}hold();return true;});if(t1)out.push(t1-t0);}
 T(out.length>=3&&out.every(v=>v>=.5&&v<=2.6),'반대쪽으로 빠져나오면 .5~2.6초 동안 불빛 밖 '+out.map(v=>v.toFixed(2)));T(started===0,'불빛 밖의 영웅은 치지 않음 '+started);T(fast<=2.6,'불빛은 영웅보다 느림 초당 '+fast.toFixed(2)+'칸');
 const av=L=>L.reduce((a,b)=>a+b,0)/Math.max(1,L.length);T(deep.length>=3&&av(deep)>av(shallow)*2.2&&av(deep)<av(shallow)*3.4,'불빛 밖에서 베면 깊음 '+av(shallow).toFixed(1)+' → '+av(deep).toFixed(1));
 // 예고가 시작되면 불빛도 거의 멈춘다: 그 자리를 벗어나면 맞지 않는다
 let moved=null;await play(20,()=>{hold();const a=run('window.__e.attack?.r4093&&window.__e.attack.elapsed<.1');if(a&&!moved){moved=[st().light,run('time')];jump();}if(moved&&run('time')-moved[1]>.5){const q=st().light;moved.push(Math.hypot(q[0]-moved[0][0],q[1]-moved[0][1]));return false;}return true;});T(moved&&moved[2]<.7,'예고하는 동안 불빛은 겨눈 자리에 거의 머묾 '+moved?.[2]?.toFixed(2));
 // 보이는 것: 무대 등 둘과 불빛 줄기 둘이 그 자리를 비추고, 바닥의 붉은 불빛도 그 자리
 const look=JSON.parse(run(`(()=>{const Q=${SC}.kit,s=${R}.inspect(),c=Q.seat(),B=Q.strands.filter(q=>q.kind==='r4450-beam');return JSON.stringify({lamp:Q.things.filter(q=>q.kind==='r4450-lamp').length,beam:B.map(q=>Math.hypot(q.p[3][0]-s.light[0],q.p[3][2]-s.light[1])),spot:Q.S.spot&&Math.hypot(Q.S.spot[0]+c.x-s.light[0],Q.S.spot[1]+c.y-s.light[1]),thread:Q.strands.filter(q=>q.kind==='thread').length+Q.things.filter(q=>q.kind==='hand').length,mask:Q.things.filter(q=>q.kind==='mask').length})})()`));
 T(look.lamp===2&&look.beam.length===2&&look.beam.every(v=>v<.35),'무대 등 둘의 불빛이 그 자리를 비춤 '+JSON.stringify(look));T(look.spot!=null&&look.spot<.05,'바닥의 붉은 불빛도 그 자리');T(look.thread===0&&look.mask>=6,'서윤의 실과 손은 아직 없고 웃는 얼굴의 객석만 있음 '+look.thread+' '+look.mask);
 // 국면이 오르면 불빛이 빨라진다(앞의 공통 검사가 이미 둘째 국면으로 올려 두었다)
 const P=JSON.parse(run(`JSON.stringify(${R}.RULE.spot.pace)`)),v1=st().speed;run('window.__e.hp=window.__e.maxHp*.3');await play(25,()=>{run('window.__e.hp=Math.max(window.__e.maxHp*.2,Math.min(window.__e.hp,window.__e.maxHp*.3))');return !(st().speed>v1);});const v2=st().speed;T(P[0]<P[1]&&P[1]<P[2]&&v2>v1&&P.includes(v1)&&v2===P[P.indexOf(v1)+1],'국면이 오르면 불빛이 더 빨리 따라옴 '+P+' : '+v1+' → '+v2);T(st().errors===0,'오류 없음 '+st().lastError);
}});

'use strict';
/* R4449 부푸는 몸이 그리는 카드에 닿는가. 베엘제붑이 셋을 삼켰을 때 카드가 커지고 발은 그대로, 다른 보스는 한 치도 안 바뀐다. */
const{openGame}=require('../r1672/real-engine.cjs');let pass=0,bad=0;const T=(v,n)=>{v?pass++:bad++;console.log(v?'✓':'✗',n);};
const F='window.__STORYWORLD_BOSS_FURY_R4480__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__';
/* 카드 흉내: 발은 (x,h,y), 가운데는 발에서 위로 1 */const card=(id,z)=>`(()=>{const v=(x,y,z)=>({x,y,z,set(a,b,c){this.x=a;this.y=b;this.z=c;return this;},copy(o){return this.set(o.x,o.y,o.z);}});const q={position:v(5,1.2,7),scale:v(2,2,1),quaternion:{},material:{uniforms:{uTone:{value:v(1,1,1)},uRim:{value:{w:0,set(){}}}}}};const L={id:'t',eid:${id},x:5,h:.2,y:7,quad:q};${F}.paint(L,{T:null,r:{scene:{}},alpha:${z??1},W:2,mr:1});return [q.scale.x,q.scale.y,q.position.x,+(q.position.y).toFixed(4),q.position.z]})()`;
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run;run('__STORYWORLD_BOSS_SCENES_R2951__.set(true)');await G.go('ep1b04');
 run(`(()=>{const e=room.enemies.find(e=>e.nativeId==='b04-boss'||e.id==='b04-boss');window.__e=e;window.__o=room.enemies.find(q=>q!==e&&q.hp>0);const t=${R}.of({e,stage:0,rest:0,D:{moves:{}},last:[]},'b04-boss');window.__t=t;t.v.n=3;t.v.size=1;return 1})()`);
 T(run('!!window.__t'),'탐식 특성이 만들어짐');const id=run('JSON.stringify(window.__e.id)');for(let i=0;i<60;i++){run(`time+=1/30;${R}.swell(window.__e)`);}
 const z=run(`${R}.swell(window.__e)`),c=run(card(id));T(z>1.15&&z<1.3,'셋을 삼킨 몸의 크기 '+z.toFixed(3));T(Math.abs(c[0]-2*z)<1e-6&&Math.abs(c[1]-2*z)<1e-6,'카드가 그만큼 커짐 '+c[0].toFixed(3));
 T(c[2]===5&&c[4]===7&&Math.abs((c[3]-.2)/z-1)<1e-3,'발은 그대로, 위로만 자람 '+c[3]);
 const o=run(card(run('JSON.stringify(window.__o?.id||"none")')));T(o[0]===2&&o[3]===1.2,'다른 적의 카드는 그대로');const d=run(card(id,0));T(d[0]===2,'쓰러져 그리지 않는 몸은 그대로');
 run('window.__e.hp=0');T(run(`${R}.swell(window.__e)`)===1,'죽으면 제 크기');T(run(`${F}.inspect().errors`)===0,'오류 없음 '+run(`${F}.inspect().lastError`));
 console.log(pass+'/'+(pass+bad));process.exit(bad?1:0);})();

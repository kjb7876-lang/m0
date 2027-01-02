'use strict';
/* R4483 줄 묶기(R4481)가 네 동작표가 아직 없는 보스에게도 나오는가: 둘째 국면부터, 장면에 걸린 그 줄로, 막으면 안 묶이고, 끝나면 남는 것이 없다. R3053 검사의 무대를 빌린다. 그림은 여기서 못 본다 */
const fs=require('fs'),path=require('path'),vm=require('vm'),dir=path.join(__dirname,'../r3053'),s=fs.readFileSync(path.join(dir,'r3053-cpu-check.cjs'),'utf8').split('\nfunction zone(')[0].replace("'use strict';",'');
const{world,calm}=new Function('require','__dirname','process',s+'\nreturn{world,calm};')(require,dir,{argv:[]}),LASH=fs.readFileSync(path.join(__dirname,'../../client-source/boss-lash-r4481.js'),'utf8');
let n=0,bad=0;const T=(c,m)=>{n++;if(!c)bad++;console.log((c?'✓ ':'✗ ')+m);};
const go=(stage,guard)=>{const w=world('last302');let b=null,binds=0;w.c.__STORYWORLD_BOSS_FURY_R4480__={inspect:()=>({on:true}),stage:()=>stage,bond:()=>b&&b.to>w.c.time?b:null,bind:(s,o)=>{binds++;b={by:o.by,to:w.c.time+s,x:w.p.x,y:w.p.y};return true;}};calm(w,stage?640:1000);vm.runInContext(LASH,w.c);w.p.guard=!!guard;
 const L=w.c.__STORYWORLD_BOSS_LASH_R4481__,S=w.N.inspect?w.F.kit.S:null,m=L.move(w.e,{stage},9);if(!m)return{m:null,row:L.rowOf()};w.e.r1640Quiet=w.c.time+99;let wrap=0,ok=w.N.take?1:0;const names=new Set();
 w.N.take(w.e,w.e.nativeId,1);w.run(5,()=>{const a=w.A();if(a)names.add(a.name);const q=w.look().strands.filter(s=>/^r4481-wrap/.test(s.kind)&&Math.hypot(s.p[1][0]-w.p.x,s.p[1][2]-w.p.y)<1).length;wrap=Math.max(wrap,q);});return{m:m.name,row:L.rowOf(),binds,wrap,names:[...names],hits:w.hits.length,left:w.look().strands.filter(s=>/^r4481/.test(s.kind)).length,err:w.N.inspect().stats.errors+' '+(w.N.inspect().lastError||'')};};
const a=go(0),b=go(1),g=go(1,true);console.log('  ',JSON.stringify([a,b,g]));
T(a.m===null&&!!a.row,'첫 국면에는 나오지 않는다 ('+a.row+')');T(!!b.m&&b.names?.includes(b.m),'둘째 국면에는 네 동작표가 없는 보스도 그 장면의 줄로 묶으러 온다: '+b.m);T(b.binds===1&&b.hits>=1,'맞으면 한 번 묶인다');T(b.wrap===3,'줄이 몸에 세 겹 감긴다 '+b.wrap);T(g.binds===0,'막으면 안 묶인다');T(b.left===0&&parseInt(b.err)===0,'끝나면 남는 것도 오류도 없다 '+b.err);
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);

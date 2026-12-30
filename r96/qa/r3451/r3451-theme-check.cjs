// R3451: 사몽·사몽역행의 열아홉 몹은 빌린 대타가 아니라 제 이름·제 몸으로 선다. 게임 전체를 띄워 정리표(R2291 see)를 실제로 부른다.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),{createHarness}=require('../harness.cjs'),L=require('./r3451-cpu-check.cjs');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();
 const ask=(rows,on=true)=>JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__,S=window.__STORYWORLD_MOB_ROSTER_R2291__,X=window.__STORYWORLD_DYS_RANGED_R1210__,keep=room,o=[];T.set({on:${on}});for(const [zone,name,dream] of ${JSON.stringify(rows)}){
  room={id:'u201',enemies:[],...(dream?{samongR103:{zone,key:''}}:{})};const e={id:'sm103:x:1',name,...(dream?{samongR103:zone}:{}),hp:9,maxHp:9,spawnState:'active'};const role=X.effRole({...e});S.see(e);o.push({name:e.name,label:S.label(e),tint:e.r2291?.tint||'',art:e.r2291?.as||'',role,after:X.effRole(e)});}room=keep;T.set({on:true});return JSON.stringify(o);})()`));
 // 1. 정상: 열아홉 몹이 제 이름 그대로, 물들이지 않고 선다. 뒤에 붙는 말(짙은 형상·번호·증원)도 같다
 const A=ask(L.map(m=>[m.samong,m.name,1]));L.forEach((m,i)=>{ok(A[i].name===m.name&&!A[i].tint,m.name+' → '+A[i].name+' '+A[i].tint);ok(A[i].label.includes(m.name.slice(0,4)),'보이는 이름 '+A[i].label);ok(A[i].role===A[i].after,m.name+' 공격 방식 '+A[i].role+' → '+A[i].after);});
 for(const s of [' · 짙은 형상',' 3',' 증원']){const B=ask(L.map(m=>[m.samong,m.name+s,1]));L.forEach((m,i)=>ok(B[i].name===m.name+s&&!B[i].tint,m.name+s+' → '+B[i].name));}
 if(process.argv[2]==='-v')L.forEach((m,i)=>console.log(m.name,A[i].role));
 // 쏘는 몸(shoot)은 쏘고, 나머지는 다가와 친다(R2680 보이는 몸대로)
 L.forEach((m,i)=>{if(m.shoot)ok(A[i].role==='ranged',m.name+' 은 쏘는 몸 '+A[i].role);});
 // 2. 회귀: 사몽 밖(무한생존·탑)과 끈 때는 예전 정리표 그대로, 정리표의 줄 수도 그대로
 const O=ask(L.map(m=>[m.samong,m.name,0]));L.forEach((m,i)=>ok(O[i].tint,'사몽 밖은 예전 대타 '+m.name));
 const F=ask(L.map(m=>[m.samong,m.name,1]),false);L.forEach((m,i)=>ok(F[i].tint,'끄면 예전 대타 '+m.name));
 ok(h.run('Object.keys(window.__STORYWORLD_MOB_ROSTER_R2291__.drop).length')===35,'정리표 35줄');
 // 3. 경계: 전용 몸이 없는 이름은 정리표대로, 장마다 정한 색 변형(R3450)도 그대로
 const E=ask([['sz115-S06-1','낫팔 잠복체',1],['sz115-RB-1','세 번째 잔의 강요체',1],['sz115-P-2','부정의 잔영',1],['sz115-S01-2','뿌리에서 쏟아진 잔영',1]]);ok(E[0].tint==='rust','낫팔 잠복체 '+E[0].name);ok(E[1].tint==='amber','강요체 '+E[1].name);ok(E[2].tint==='lull','자장가 '+E[2].tint);ok(E[3].tint==='rose','장미 '+E[3].tint);
 // 4. 3D: 켬일 때 그 이름의 새 몸이 표에 있고 파일이 실린다
 const K=JSON.parse(h.run(`(()=>{const N=window.__STORYWORLD_MOB3D_R1410__;return JSON.stringify([N.kinds,N.names]);})()`));for(const m of L){ok(K[0][m.kind]===m.glb&&K[1][m.kind]===m.name,'3D 표 '+m.kind);ok(fs.existsSync(path.join(R,'runtime-text',m.glb)),'파일 '+m.glb);}
 // 5. 이름과 그림이 어긋나던 버그: 몹을 만드는 도중(actor3)에 잔영·대타가 먼저 정해진 뒤 spawn 이 장의 기본 이름을 덮어써, 태엽 군단병 그림이 '외계 침공군' 이름으로 섰다(새 3D 도 안 켜짐)
 // 실제 spawn 의 글을 그대로 떼어 와 둘레(donor·room·time)만 세워 부른다
 const src=fs.readFileSync(path.join(R,'client-source/samong-r103.js'),'utf8'),a0=src.indexOf(' function spawn(row,at,'),fn=src.slice(a0,src.indexOf('\n const living=',a0));ok(a0>0&&fn.includes('room.enemies.push(e)'),'spawn 글을 못 찾음');
 const P=JSON.parse(h.run(`(()=>{const o=[],pre=[{},{r200Checked:true,r200Shade:'clockwork-legionary',r200OrigName:'외계 침공군',name:'폐선로 태엽 군단병'},{r200Checked:true,r2291:{from:'변이된 사냥개 괴수',as:'폭격기억 사이보그 사냥개'},name:'폭격기억 사이보그 사냥개'},{r200Checked:true,r380Checked:'k',r380Mob:'dys-pulse-raider-v2',r389Renamed:true,name:'펄스 척후병'}];
  for(const x of pre)for(const name of ['외계 침공군',undefined]){const S={serial:0},room={id:'u201',enemies:[],samongR103:{key:'sz115-S06-3'}},regionById={},time=1,donor=()=>({}),fail=e=>{throw e;},donorFail=new Set(),actor3=(d,id)=>({id,hp:9,maxHp:9,name:'원래',profile:{name:x.name},...x});
   ${fn}
   const e=spawn(['u204','u204-e3'],{x:1,y:1},{name});o.push(e&&{name:e.name,shade:e.r200Shade,again:!e.r200Checked&&!e.r380Checked&&!e.r2291&&!e.r389Renamed});}return JSON.stringify(o);})()`));
 P.forEach((e,i)=>{if(!e)return ok(false,'spawn 실패 '+i);const named=i%2===0;if(named){ok(e.name==='외계 침공군'&&e.again&&!e.shade,'이름을 새로 주면 잔영을 다시 고른다 '+JSON.stringify(e));}else ok(e.name===(['원래','폐선로 태엽 군단병','폭격기억 사이보그 사냥개','펄스 척후병'])[i>>1]&&e.again===(i===1),'이름을 안 주면 그대로 '+JSON.stringify(e));});
 console.log((bad?'FAIL '+bad+'/':'r3451-theme PASS ')+n);process.exit(bad?1:0);})().catch(e=>{console.error('FAIL',e);process.exit(1);});

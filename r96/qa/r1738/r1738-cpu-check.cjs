// R1738 CPU check: 무한의 탑 완전 3D 터치 단추(휴대폰 가로). 공명·기술1~3·EGO·보스 고정을 터치로도 쓴다, 단추끼리·다른 화면 요소와 겹치지 않는다,
//  손가락마다 따로 떼인다, 짧게 눌러도 사라지지 않는다. DOM 연결(실제 터치)은 r1738-browser.mjs.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const file=path.join(R,'client-source','tower-full3d-r1487.js'),src=fs.readFileSync(file,'utf8');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL '+m+(d!==undefined?' '+JSON.stringify(d):''));}};
const run=f=>{try{return f();}catch(e){return{err:String(e&&e.message||e)};}};
ok(src===fs.readFileSync(path.join(R,'runtime-text','tower-full3d-r1487.js'),'utf8'),'실행본이 원본과 같은 바이트');
const w={};w.window=w;const c=vm.createContext(Object.assign(w,{console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},performance:{now:()=>0},navigator:{}}));vm.runInContext(src,c);
const P=c.__STORYWORLD_TOWER_FULL3D_R1487__&&c.__STORYWORLD_TOWER_FULL3D_R1487__.pure;ok(!!P,'모듈을 불러온다');const PAD=P&&P.PAD||[];
// ① 키보드 칸에 있는 입력이 모두 터치에도 있다(고정은 위쪽 단추)
const keys=PAD.map(q=>q[0]);for(const k of ['atk','dodge','guard','skill','w','e','r','ego'])ok(keys.includes(k),'터치 단추가 있다: '+k);
ok(/data-r87="lock" data-s="lock"/.test(src)&&/data-r87="pause"/.test(src),'보스 고정·메뉴 단추가 있다');
// ② 크기·겹침: 손가락으로 누를 크기(44 이상), 서로 4px 넘게 떨어짐
ok(PAD.length>0&&PAD.every(q=>q[4]>=44),'단추 지름 44 이상');
let gap=1e9;for(let i=0;i<PAD.length;i++)for(let j=i+1;j<PAD.length;j++)gap=Math.min(gap,Math.hypot(PAD[i][2]-PAD[j][2],PAD[i][3]-PAD[j][3])-(PAD[i][4]+PAD[j][4])/2);ok(gap>=4&&gap<1e9,'단추 사이 간격 4 이상',gap);
ok(PAD.length>0&&PAD.every(q=>q[2]-q[4]/2>=0&&q[3]-q[4]/2>=0),'오른쪽·아래로 넘치지 않는다');
// 화면별(무대 높이 = 화면 - 알림 줄 38): 위 단추(메뉴·고정 104까지)·보스 체력바(아래 끝 44)·왼쪽 스틱(138)·체력바(276, 가로일 때)와 안 겹침
for(const [W,H] of [[568,320],[640,360],[667,375],[740,360],[844,390],[932,430]]){const h=H-38,left=W-14-Math.max(0,...PAD.map(q=>q[2]+q[4]/2)),top=h-14-Math.max(0,...PAD.map(q=>q[3]+q[4]/2));
 ok(PAD.length>0&&left>=280,'가로 '+W+'x'+H+': 왼쪽 체력바와 안 겹침',left);ok(PAD.length>0&&top>=44,'가로 '+W+'x'+H+': 보스 체력바와 안 겹침',top);
 ok(PAD.length>0&&PAD.every(q=>{const r=14+q[2]-q[4]/2,t=h-14-q[3]-q[4]/2;return r>=62||t>=104;}),'가로 '+W+'x'+H+': 메뉴·고정 단추와 안 겹침');}
ok(PAD.length>0&&390-14-Math.max(0,...PAD.map(q=>q[2]+q[4]/2))>=138,'세로 390: 스틱과 안 겹침');
// ③ 손가락마다 따로
const I=()=>({keys:new Set(),cam:new Set()});
ok(run(()=>{const s=I();P.padDown(s,'atk',1);P.padUp(s,2,1);P.padTick(s,9);return s.atk===true;})===true,'다른 손가락(스틱)을 떼도 공격이 이어진다');
ok(run(()=>{const s=I();P.padDown(s,'atk',1);P.padUp(s,1,1);P.padTick(s,1.01);const a=s.atk;P.padTick(s,1.07);return a===true&&s.atk===false;})===true,'톡 누르면 짧게 유지된 뒤 멎는다');
ok(run(()=>{const s=I();P.padDown(s,'guard',5);const a=s.guard;P.padUp(s,5,2);P.padTick(s,2.1);return a===true&&s.guard===false;})===true,'공명: 누르는 동안만');
ok(run(()=>{const s=I();P.padDown(s,'atk',1);P.padDown(s,'atk',2);P.padUp(s,1,1);P.padTick(s,5);const a=s.atk;P.padUp(s,2,5);P.padTick(s,6);return a===true&&s.atk===false;})===true,'같은 단추 두 손가락: 마지막을 떼야 멎는다');
ok(run(()=>{const s=I();P.padDown(s,'atk',1);P.padUp(s,1,1);P.padDown(s,'atk',3);P.padTick(s,5);return s.atk===true;})===true,'떼자마자 다시 누르면 이어진다');
ok(run(()=>{const s=I();s.katk=true;P.padDown(s,'atk',1);P.padUp(s,1,1);P.padTick(s,5);return s.atk===true;})===true,'키보드로도 누르고 있으면 안 멎는다');
for(const k of ['skill','dodge','w','e','r','ego'])ok(run(()=>{const s=I();return P.padDown(s,k,1)===true&&s[k]===true&&P.padUp(s,1,1)===k&&s[k]===true;})===true,'한 번 누르는 입력이 다음 장면까지 남는다: '+k);
ok(run(()=>P.padDown(I(),'pause',1)===false&&P.padDown(I(),'없음',1)===false&&P.padUp(I(),9,1)===null)===true,'모르는 단추·손가락은 무시');
// ④ 안내 글
ok(!/3 으로 다시 켭니다/.test(src),'보스 고정이 풀릴 때 옛 숫자(3)를 안내하지 않는다');
ok(/body:has\(#r1487Card\) #r1477Return\{visibility:hidden\}/.test(src),'좁은 화면에서 귀환 단추가 고르기 창을 덮지 않는다');
console.log((bad?'FAIL ':'PASS ')+(n-bad)+'/'+n);process.exit(bad?1:0);

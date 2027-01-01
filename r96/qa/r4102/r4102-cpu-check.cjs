/* R4102 '빈틈'·기술 이름이 키 큰 3D 보스의 얼굴을 덮지 않는다. 글씨 자리는 숨은 2D 그림의 꼭대기로 쟀는데, 3D 몸은 그보다 크다(늪의 뿔악마 군주 63점 대 81점, 12-31 촬영).
 * 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그려진 화면은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run;await G.go('dist02');
 const tall=(top,head,ms=0)=>run(`(()=>{const e={id:'q'+Math.random(),x:15,y:13,hp:9},q={x:500,y:300},H=window.__STORYWORLD_HIT_CENTER_R259__,B=window.__STORYWORLD_BOSS3D_R1590__,S=window.__STORYWORLD_BOSS_STAGE_R1641__;
  window.__STORYWORLD_HIT_CENTER_R259__={...H,centreOf:()=>${top===null?'null':`({top:300-${top}*zoom,w:60})`}};window.__STORYWORLD_BOSS3D_R1590__={...B,at:(e,n)=>${head==='throw'?`{throw new Error('x')}`:head===null?'null':`(n==='head'?{x:15,y:13,h:${head},floor:.1}:null)`}};
  try{return S.tall?S.tall(e,q)/zoom/TILE:-1}finally{window.__STORYWORLD_HIT_CENTER_R259__=H;window.__STORYWORLD_BOSS3D_R1590__=B;}})()`);
 const a=tall(63,1.86),b=tall(120,1.86),c=tall(63,null),d=tall(63,'throw'),e=tall(null,1.86),f=tall(63,'NaN'),g=tall(null,null);
 T(a>=2.25&&a<=2.5,'3D 머리가 2D 꼭대기보다 높으면 머리 위로 비킴 '+a.toFixed(2)+'칸');T(Math.abs(b-120/34)<.02,'2D 가 더 높으면 전과 같음 '+b.toFixed(2));
 T(Math.abs(c-63/34)<.02&&Math.abs(d-63/34)<.02&&Math.abs(f-63/34)<.02,'3D 가 없거나 값이 깨지면 전과 같음 '+[c,d,f].map(v=>v.toFixed(2)));T(e>=2.25&&e<=2.5,'2D 를 못 재도 3D 머리로 '+e.toFixed(2));T(Math.abs(g-4.4)<.02,'둘 다 없으면 전과 같은 기본 높이 '+g.toFixed(2));
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});

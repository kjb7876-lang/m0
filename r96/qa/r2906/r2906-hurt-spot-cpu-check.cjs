// R2906 낮은 자세(무릎 쏘기, 깊이 앉는 기술)로 맞을 때도 먹피가 몸에서 튄다 — 계산 회귀(Node, 그래픽 없음)
//  R2586 은 맞은 자리를 늘 선 키의 .54 에 두어, 기억사수가 무릎을 꿇고 맞으면 먹피가 두건을 덮거나 등 뒤에 붉은 잎처럼 떠 있었다. 이제 3D 몸의 목 높이를 따라 낮추고 몸 쪽으로 당긴다
//  node r96/qa/r2906/r2906-hurt-spot-cpu-check.cjs      (예전 코드로 견주기: SRC=<예전 client-source>).  게임 흉내는 qa/r2586 것을 그대로 빌린다
const fs=require('fs'),path=require('path'),F=path.join(__dirname,'../r2586/r2586-hurt-ink-cpu-check.cjs'),text=fs.readFileSync(F,'utf8'),cut=text.indexOf('{// ①');if(cut<0)throw Error('qa/r2586 의 흉내를 못 찾음');
const {game,ink,from,feet,H}=new Function('require','__dirname',text.slice(0,cut)+';return{game,ink,from,feet,H};')(require,path.dirname(F));let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));},r2=x=>+x.toFixed(2);
// 목 자리(발에서, 키의 몇 배). 게임 안에서 잰 값: 서면 .76~.79, 기억사수 W 의 무릎 쏘기 .52~.58(앞으로 .05), 라우렌 W .65, 슬레이어 W .59
const hit=(neck,src={x:4,y:6},d=8)=>{const S=game();if(neck!==undefined)S.g.__STORYWORLD_HERO_R1600__={nape:()=>neck&&{x:neck[0]*H,y:-neck[1]*H}};const q=ink(S.hit(d,src))[0];if(!q)return null;const o=from(q),f=feet(S.g);return{up:(f.y-o[1])/H,side:(o[0]-f.x)/H,S,q};};
const none=hit(),stand=hit([0,.78]);ok(!!none&&!!stand&&Math.abs(none.up-stand.up)<.005&&Math.abs(none.side-stand.side)<.005,'서 있으면 예전 자리 그대로',[none&&r2(none.up),stand&&r2(stand.up)]);
ok(Math.abs(hit(null).up-none.up)<1e-9,'3D 몸이 아직 없거나 다른 영웅이면(목 자리를 모름) 예전 자리');
for(const [nm,nk] of[['기억사수 무릎 쏘기',[.05,.55]],['라우렌 깊이 앉기',[.04,.65]],['슬레이어 웅크리기',[.03,.59]]])for(const src of[{x:4,y:6},{x:6,y:4}]){const q=hit(nk,src),room=nk[1]-q.up;ok(room>.08&&q.up>.22,`${nm}: 맞은 자리가 목보다 아래, 허리보다 위(키의 몇 배: 목까지 남은 높이, 발에서 높이)`,[r2(room),r2(q.up)]);ok(Math.abs(q.side-nk[0]*.7)<=.075,`${nm}: 몸 가운데에서 키의 7.5% 안(등 뒤에 떠 있지 않게)`,r2(q.side-nk[0]*.7));}
{const a=hit([0,.55],{x:4,y:6}),b=hit([0,.55],{x:6,y:4});ok(Math.sign(a.side)===-Math.sign(b.side)&&Math.abs(a.side)>.01,'낮은 자세에서도 때린 적의 반대쪽 옆구리에서 튄다',[r2(a.side),r2(b.side)]);}
{const q=hit([.6,.05]);ok(q.up>.25&&Math.abs(q.side)<.3,'쓰러지는 몸처럼 목이 바닥에 닿아도 피가 멀리 달아나거나 땅에 묻히지 않는다',[r2(q.up),r2(q.side)]);}
{const q=hit([0,1.4]);ok(Math.abs(q.up-none.up)<.005,'몸이 솟아도 얼굴 위로 올라가지 않는다',r2(q.up));}
{const q=hit([.05,.55]),p=from(q.q);q.S.g.__STORYWORLD_HERO_R1600__.nape=()=>({x:0,y:-.78*H});const l=from(ink(q.S.frame(1/60))[0]);ok(Math.hypot(l[0]-p[0],l[1]-p[1])<.5,'한 번 튄 피는 몸이 일어나도 따라 올라가지 않는다(맞은 자리에 남음)');}
{const S=game();S.g.__STORYWORLD_HERO_R1600__={get nape(){throw Error('없음');}};ok(ink(S.hit(8,{x:4,y:6})).length===1,'목 자리를 못 읽어도 피는 그린다');}
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);

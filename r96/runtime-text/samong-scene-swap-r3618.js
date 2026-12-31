// R3618 사몽역행 장면 소품 넷 더 — 사용자 2026-12-30 "소품들도 품질업 3d화하고", "필요하면닷츠와제미나이에이전트에요청".
//  Dots 참고 그림(R1522 장면 소품 C5~C8)을 보고 새로 지은 입체 모형. 이미 놓여 있던 멈춘 소품을 같은 자리·같은 차례에서 바꿔 끼운다(자리 표 R2760 이 번호로 가리키므로).
//   c5 조명 틀(R-10 무대): 한쪽 줄이 끊겨 기울고 끝 등만 켜져 바닥을 비춘다            c6 밥그릇 놓인 식탁과 손님 의자(R-12): 자리보가 펴지고 등받이에 무명실이 붙는다
//   c7 태엽 기둥(R-13): 돌다가 맨 위 고리가 끊겨 멎는다                    c8 뿌리 틈의 식탁 그림(R-13 끝): 눕힌 종이가 일어서 틈에 맞고, 그려진 문틀 안이 진짜 문이 된다
//  움직임·막힘·발밑 그늘·깊이는 꾸밈 틀(samong-set-r1620.js)의 길 그대로. 저장·판정은 건드리지 않는다. 끄기: localStorage['storyworld.r3618.scene']='{"on":false}' 뒤 새로고침(옛 소품으로 돌아간다).
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_SCENE_R3618__)return;
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem('storyworld.r3618.scene')||'{}')};}catch(_){}
const REV='R3618-samong-scene-2',ATLAS=["assets/r3618/scene18.webp",1368,1628,2];
// 칸 그림: [묶음, x, y, 폭, 높이, 원점 x, 원점 y, 발밑 네모] — r96/tools/r3615/samong/pk18.py 가 만든다
const ART={
 "sc_c5_0":["scene18",0,0,232,800,121,541,[]],
 "sc_c5_1":["scene18",235,0,232,800,121,541,[]],
 "sc_c5_2":["scene18",470,0,232,800,121,541,[]],
 "sc_c5_2b":["scene18",705,0,232,800,121,541,[]],
 "sc_c5_3":["scene18",940,0,232,800,121,541,[]],
 "sc_c7_0":["scene18",0,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c7_0b":["scene18",187,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c7_0c":["scene18",374,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c7_1":["scene18",561,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c7_2":["scene18",748,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c7_3":["scene18",935,803,184,302,94,256,[[-0.48,-0.48,0.48,0.48]]],
 "sc_c6_0":["scene18",0,1108,150,135,93,116,[[-0.8,0.23,-0.09,0.94],[-0.48,-0.1,0.24,0.62],[-0.07,-0.53,0.48,0.02]]],
 "sc_c6_1":["scene18",153,1108,150,135,93,116,[[-0.8,0.23,-0.09,0.94],[-0.48,-0.1,0.24,0.62],[-0.07,-0.53,0.48,0.02]]],
 "sc_c6_2":["scene18",306,1108,150,135,93,116,[[-0.8,0.23,-0.09,0.94],[-0.48,-0.1,0.24,0.62],[-0.07,-0.53,0.48,0.02]]],
 "sc_c6_3":["scene18",459,1108,150,135,93,116,[[-0.8,0.23,-0.09,0.94],[-0.48,-0.1,0.24,0.62],[-0.07,-0.53,0.48,0.02]]],
 "sc_c8_0":["scene18",612,1108,186,145,84,94,[]],
 "sc_c8_1":["scene18",801,1108,186,145,84,94,[]],
 "sc_c8_2":["scene18",990,1108,186,145,84,94,[]],
 "sc_c8_3":["scene18",1179,1108,186,145,84,94,[]],
 "sc_stump":["scene18",0,1256,791,366,389,192,[]]};
// 구역 → old: 바꿔 끼울 옛 소품 · near: 움직이기 시작하는 거리 · up: 놓는 높이 px · box: 더 막는 네모(원점에서) · base: 옛 자리에 까는 그림, at: 그 위에 얹는 자리
const GUEST=[[-.80,.23,-.09,.94],[-.48,-.10,.24,.62],[-.07,-.53,.48,.02]];
const PLAN={
 'sz115-RE-3':{c:'c5',old:'re_rig_n',near:6.5,up:68.5},
 'sz115-RF-3':{c:'c6',old:'rf_guestchair',near:4.6,box:GUEST},
 'sz115-RG-1':{c:'c7',old:'rg_springpillar_n',near:5.5},
 'sz115-RG-10':{c:'c8',old:'rg_stump',near:5,base:'sc_stump',at:[2.225,2.225],up:17}};
// 칸 차례 · 칸마다 머무는 초(끝 칸은 빼고) · 끝 칸에 닿을 때 떠는 폭 px
const MOVE={c5:['0 1 2 2b 3',[.42,.30,.16,.20],1.4],c6:['0 1 2 3',[.43,.38,.38],0],c7:['0 0b 0c 1 2 3',[.30,.17,.17,.17,.24],1.5],c8:['0 1 2 3',[.45,.34,.40],0]};
const seq=c=>MOVE[c][0].split(' ').map(k=>'sc_'+c+'_'+k);
function apply(D){if(!prefs.on||!D?.zone||!D.atlas||!D.art)return 0;let n=0;
 for(const[id,s]of Object.entries(PLAN)){const z=D.zone[id],i=z?.props?z.props.findIndex(q=>q?.[0]===s.old):-1;if(i<0)continue;
  const F=seq(s.c),M=MOVE[s.c],[,x,y]=z.props[i],o={once:F,near:s.near,beat:M[1],...(M[2]?{jolt:M[2]}:{}),...(s.up?{up:s.up}:{})},props=z.props.slice(),names=s.base?[...F,s.base]:F;
  D.atlas.scene18||=ATLAS;for(const k of names)D.art[k]||=ART[k];
  if(s.base){props[i]=[s.base,x,y,...z.props[i].slice(3)];const a=ART[s.base],e=(a[4]-a[6])/ATLAS[3]/34;/* 앞 모서리는 밑에 깐 것과 같게 */props.push([F[0],x+s.at[0],y+s.at[1],{...o,front:[x+e,y+e]}]);}else props[i]=[F[0],x,y,o];
  D.zone[id]={...z,props,solid:[...(z.solid||[]),...(s.box||[]).map(b=>[x+b[0],y+b[1],x+b[2],y+b[3]])]};n++;}
 return n;}
window.__STORYWORLD_SAMONG_SCENE_R3618__=Object.freeze({revision:REV,apply,on:()=>!!prefs.on,plan:PLAN,atlas:ATLAS});
})();

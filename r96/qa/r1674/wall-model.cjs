// 장치 그림과 벽: 게임 안에서 돌리는 식 두 개. 3D 화면은 그림을 카메라 쪽으로 세운 판으로 그리므로, 뒤로 누운 윗부분이 벽에 먼저 든다(R412 의 판 모형).
'use strict';
/* 그림을 키의 0.42배 반폭 네모로 보고, 그 가운데 벽 속에 든 넓이의 비율 */
exports.BURIED=`(()=>{const n=room.props.find(p=>p.r1674Node),R=window.__STORYWORLD_PROPS_TIDY_R412__;if(!n||!R)return null;const u=TILE*Math.SQRT2,H=n.height/u,q=Math.SQRT1_2,S=[];for(let j=0;j<14;j++)for(let i=0;i<10;i++){const s=((i+.5)/5-1)*.42*H,h=(j+.5)/14*H;S.push([s*q-.5*q*h,-s*q-.5*q*h,Math.sqrt(3)/2*h]);}return R.embedded(room.exploration,n.x,n.y,S,Infinity,true)/S.length;})()`;
/* 벽 정리가 "모두 벽 속"이라고 읽어도(가장 나쁜 경우) 그림이 그려지는 자리는 장치의 자리 그대로인가 */
exports.APART=`(()=>{const n=room.props.find(p=>p.r1674Node),R=window.__STORYWORLD_PROPS_TIDY_R412__;if(!n||!R)return null;const S=[];for(let i=0;i<40;i++)S.push([1e4+i,1e4,0]);/* 어디에 서도 바닥 밖 */R.apply(room,{force:true,budget:1e9,samples:p=>p===n?S:null});const f=R.footOf(n),t=n.r111To;return{gap:Math.max(Math.hypot(f.x-n.x,f.y-n.y),t?Math.hypot(t.x-n.x,t.y-n.y):0),pinned:!!t,hide:n.r303Hide||null};})()`;

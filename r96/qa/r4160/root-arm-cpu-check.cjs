// 뿌리의 문지기: 뿌리가 감긴 팔과 치는 팔이 같다(사용자 2026-12-31 "뿌리문지기 왼팔에 뿌리가 감겨잇는데 공격할때는 오른팔에나온다니까")
//  서 있기·걷기·공격에서 화면에 그려지는 아래팔 그림을 모델에서 바로 읽어, 뿌리 그림이 치는 팔에만 있는지 본다. 옆·앞에서는 오른팔, 등에서도 오른팔(등 그림의 뼈 이름은 foreL)이다
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,JSON.stringify(v));};
// 원화 판(2048x1984)에서 뿌리·가시가 감긴 아래팔이 있는 칸
const ROOT=[[918,369,1108,595],[1394,938,1607,1108],[1647,926,1755,1095],[675,1002,769,1159],[3,763,151,949],[659,1165,761,1306]];
(async()=>{const S=await stage({kid:'rootkeeper',room:{id:'dist00',layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:'뿌리의 문지기'});S.W.player.x=e.x+1;S.W.player.y=e.y-1;await S.ready(e);S.draw(1/60,e);const L=S.live(),A=L.A;let mesh;L.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
 const g=mesh.geometry,uv=g.attributes.uv,u1=g.attributes.uv1,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=mesh.skeleton.bones,arm={};
 for(let i=0;i<uv.count;i++){let q=0;for(let k=1;k<4;k++)if(sw.getComponent(i,k)>sw.getComponent(i,q))q=k;const b=B[si.getComponent(i,q)].name;if(b!=='foreR'&&b!=='foreL')continue;const s=Math.round(u1.getX(i)*32),x=uv.getX(i)*2048,y=uv.getY(i)*1984,h=ROOT.some(r=>x>=r[0]-1&&x<=r[2]+1&&y>=r[1]-1&&y<=r[3]+1),c=arm[s+b]||(arm[s+b]=[0,0]);c[h?0:1]++;}
 const root=(s,b)=>{const c=arm[s+b];return !c?null:c[0]>c[1];};
 for(const [name,c] of Object.entries(A.clips)){if(!/^(idle|walk|atk1|atk2|cast|hit|kneel|sweep)[SFB]$/.test(name))continue;const seen=new Set();for(const v of c.m.vis)for(const s of v[1]){if(!arm[s+'foreR']&&!arm[s+'foreL']||seen.has(s))continue;seen.add(s);const back=s>=7&&s<=9/* 등에서 본 그림 */,hit=back?'foreL':'foreR',other=back?'foreR':'foreL';ok(root(s,hit)===true,`${name} 그림 ${s}: 치는 팔에 뿌리가 감겨 있다`,arm[s+hit]||null);ok(root(s,other)!==true,`${name} 그림 ${s}: 다른 팔은 맨 갑옷이다`,arm[s+other]||null);}}
 // 영웅이 바로 앞에 있을 때 휩쓸기가 좌우를 뒤집어 뿌리 팔이 화면 반대쪽으로 옮겨 가지 않는다. 확실히 옆에 있으면 그쪽을 본다
 const at=(x,y,k)=>{S.W.player.x=e.x+x;S.W.player.y=e.y+y;for(let i=0;i<k;i++)S.draw(1/60,e);},sweep=(x,y)=>{const a=A.mirror;e.attack={angle:Math.atan2(y,x),elapsed:0,windup:1,castWindup150:1,duration:2.28,r4093:{move:'sweep',windup:1,active:.18,recovery:1.1}};for(let i=0;i<40;i++){e.attack.elapsed=i/60;S.draw(1/60,e);}const r=[a,A.mirror,A.cur.name];e.attack=null;for(let i=0;i<150;i++)S.draw(1/60,e);return r;};
 for(const side of [1,-1]){at(side,-side,120);const m=A.mirror;at(1-side*.12,1+side*.12,90);const r=sweep(1-side*.12,1+side*.12);ok(A.mirror===m&&r[1]===m&&r[2]==='sweepS',`바로 앞의 영웅을 휩쓸 때 좌우가 뒤집히지 않는다(${side})`,[m,...r]);const q=sweep(-side,side);ok(q[1]===-m,`옆으로 돌아간 영웅은 그쪽을 보고 휩쓴다(${side})`,q);}
 {at(-1,-1,120);const m=A.mirror,r=sweep(-1,-1);ok(/B$/.test(r[2])&&r[1]===m,'등 뒤의 영웅은 등 그림 그대로 같은 팔로 휩쓴다',[m,...r]);}
 ok(n>30,'그림을 빠짐없이 읽었다',n);console.log(`R4166 뿌리 팔: ${n-bad}/${n} ${bad?'실패 '+bad:'모두 통과'}`);process.exit(bad?1:0);})();

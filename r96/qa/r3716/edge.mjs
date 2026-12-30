// R3716: 몹을 화면 밖 여섯 자리에 세워 가장자리 표시가 구슬·단추·글과 겹치는지 찍는다. SW_URL, VIEW=844x390|390x844, 그림은 /tmp/l37
import {open} from '../r1700/lib.mjs';
const V=process.env.VIEW,S=await open({MOB3D:'on',TOUCH:'1',VIEW:V}),{A}=S;await S.go('survival:4');await S.pilot();
await A(()=>{setInterval(()=>{player.hp=777;},16);});await A(async()=>{await __vt.run(700,null,[],1);});
// 몹을 화면 밖 네 방향(왼쪽·왼쪽 아래·오른쪽·아래)에 나눠 세운다
console.log(V,JSON.stringify(await A(async()=>{const inv=(sx,sy)=>{const o=project(player.x,player.y),a=project(player.x+1,player.y),b=project(player.x,player.y+1),ax=a.x-o.x,ay=a.y-o.y,bx=b.x-o.x,by=b.y-o.y,D=ax*by-bx*ay,dx=sx-o.x,dy=sy-o.y;return[player.x+(dx*by-bx*dy)/D,player.y+(ax*dy-dx*ay)/D];};
 const P=[[-90,H*.5],[-70,H+40],[W+90,H*.55],[W*.5,H+70],[W+60,H+50],[W*.5,-60]];const put=()=>{let i=0;for(const e of room.enemies)if(e.hp>0&&!e.boss){const p=inv(...P[i%P.length]);e.x=p[0];e.y=p[1];i++;}};for(let i=0;i<20;i++){put();await __vt.run(1,null,[],1);put();}
 return[__STORYWORLD_VIEW_R217__.marks().map(m=>[m.k,Math.round(m.x),Math.round(m.y)]),__STORYWORLD_VIEW_R217__.inspect().stats.errors];})));
await S.shot('/tmp/l37/edge-'+V+'.png');console.log((await S.errs()).slice(0,2));await S.b.close();

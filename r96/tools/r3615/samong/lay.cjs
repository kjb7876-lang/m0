// 구역 지형·물건·막힘·표식을 JSON 으로
const{world,engine}=require('/home/user/m0/r96/qa/r1620/lib.cjs');const W=world(),E=engine(),A=E.A;const O={};
const vm=require('vm'),fs=require('fs');const sb={};sb.window=sb;vm.createContext(sb);vm.runInContext(fs.readFileSync('/home/user/m0/r96/client-source/samong-seats-r2760.js','utf8'),sb);A.register(sb.__STORYWORLD_SET_PACKS_R1620__[0]);
for(const id of process.argv.slice(2)){const L=W.layoutOf(id),m=A.rowsOf({id,layer:'DREAM',props:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}});
 const b=m.boxes,hit=(x,y,r)=>W.wall(L,x,y,r)||b.some(q=>x>q[0]-r&&x<q[2]+r&&y>q[1]-r&&y<q[3]+r);
 O[id]={cells:L.floorCells,walls:L.walls.filter(w=>!w.decorative&&w.height>.6).map(w=>[w.x-w.width/2,w.y-w.depth/2,w.x+w.width/2,w.y+w.depth/2]),boxes:b,rows:m.rows.map(p=>[p.r1620,+p.gx.toFixed(2),+p.gy.toFixed(2),p.wall||'',p.up||0]),marks:[...W.marks(id,L),...W.chests(id,L,hit)],entry:L.entry};}
fs.writeFileSync('/tmp/lay.json',JSON.stringify(O));process.exit(0);

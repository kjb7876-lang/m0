/* R1748 맵의 작은 흠(CPU 계산. 화면을 그려 본 것은 아니다)
   ① 사몽 바닥 그림(깔개): 자료에 나중에 적은 것이 위에 그려지는가. 투명한 판은 Three 가 화면 안쪽(가운데 x+y 가 작은 것)부터 그리므로, 구역을 덮는 큰 눈밭·광택 밑에 눈더미·전찻길·물웅덩이가 묻혔다.
   ② 붉은 하이힐의 극장 의자: 한 자리 폭이 다른 긴 의자와 같은가, 사용자가 자리를 정한 보스방 의자 앞에 작은 의자 줄이 겹치지 않는가, 키운 뒤에도 다른 물건과 부딪치지 않는가. */
'use strict';
const path=require('path'),{pathToFileURL}=require('url'),A=require('../r1740/lib.cjs'),B=require('../r1620/lib.cjs');
let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,700)));};
const cells=[];for(let y=0;y<140;y++)for(let x=0;x<140;x++)cells.push([x,y]);
(async()=>{
 // ---- ① ----
 const T=await import(pathToFileURL(path.resolve(__dirname,'../../hospital-three-pc/site/vendor/three/build/three.module.js')).href),{sb,A:S}=B.engine(),D=S.data;
 //  three 의 투명 판 차례(reversePainterSortStable): 정한 차례 → 먼 것부터 → 만든 차례. 쿼터뷰에서 먼 것 = 가운데 x+y 가 작은 것
 const painted=L=>L.map((m,i)=>{const c=m.geometry.boundingSphere.center;return{i,o:m.renderOrder,far:c.x+c.z,id:m.id};}).sort((a,b)=>a.o-b.o||a.far-b.far||a.id-b.id).map(q=>q.i);
 let zones=0,pairs=0,hi=-1e9;const bad={},band=[];
 for(const id of Object.keys(D.zone)){const r={id:'samong',layer:'DREAM',props:[],enemies:[],samongR103:{},samongR115:{zone:id},exploration:{floorCells:cells,bounds:[0,0,140,140],samongR103:{},surface:{art:{path:'x.webp'}}}};sb.room=r;const m=S.rowsOf(r),dec=m?.z.decal||[];if(dec.length<2)continue;
  const R=new sb.StoryPhase1.ThreeRenderer();R.T=T;R.createSpatial('a',{path:'x.webp'});const G=(R.added||[]).find(g=>g.name==='r1620-floor'),L=(G?.children||[]).filter(o=>o.name==='r1620-decal');if(L.length!==dec.length){bad[id]='판 수 '+L.length+'/'+dec.length;continue;}zones++;
  const at=[];painted(L).forEach((i,k)=>at[i]=k);const z=i=>dec[i][5]?.z||0;
  for(let b=1;b<dec.length;b++)for(let a=0;a<b;a++){const P=dec[a],Q=dec[b],w=Math.min(P[3],Q[3])-Math.max(P[1],Q[1]),h=Math.min(P[4],Q[4])-Math.max(P[2],Q[2]);if(w<=.01||h<=.01)continue;pairs++;const want=z(a)===z(b)?at[a]<at[b]:(z(a)<z(b))===(at[a]<at[b]);if(!want)(bad[id]||(bad[id]=[])).push([a,b]);}
  for(const[i,o]of L.entries()){hi=Math.max(hi,o.renderOrder);if(!(o.renderOrder>=-24+z(i)-1e-9&&o.renderOrder<-24+z(i)+1))band.push([id,i,o.renderOrder]);}}
 ok('사몽 바닥 그림을 넉넉히 읽었다(구역 '+zones+'곳, 겹친 쌍 '+pairs+'개)',zones>60&&pairs>300,{zones,pairs});
 ok('나중에 적은 바닥 그림이 위에 그려진다(z 를 적은 것은 z 차례)',!Object.keys(bad).length,Object.fromEntries(Object.entries(bad).slice(0,12).map(([k,v])=>[k,Array.isArray(v)?v.length:v])));
 ok('바닥 그림의 차례는 제 층(z) 안에 있고 선·빛 웅덩이(-15) 아래다',!band.length&&hi<-15,{hi,band:band.slice(0,4)});
 // ---- ② ----
 const e=A.engine(),E=e.A.data,rowsOf=id=>{const r={id,layer:'STORY',props:[],enemies:[],exploration:{floorCells:cells,bounds:[0,0,140,140],planR1740:id}};e.sb.room=r;return e.A.rowsOf(r).rows;};
 const wide=k=>{const f=E.art[k][7][0];return Math.max(f[2]-f[0],f[3]-f[1]);},pic=k=>{const a=E.art[k];return a[3]/E.atlas[a[0]][3];};
 const seat=wide('ep1b05/a_seats')/4,bench=wide('ep1a08/h_bench')/3,sp=pic('ep1b05/a_seats')/4,bp=pic('ep1a08/h_bench')/3;
 ok('극장 의자 한 자리의 폭이 병원 긴 의자와 비슷하다(발밑 '+seat.toFixed(2)+'/'+bench.toFixed(2)+'칸, 그림 '+sp.toFixed(1)+'/'+bp.toFixed(1)+'px)',seat/bench>.9&&seat/bench<1.2&&sp/bp>.9&&sp/bp<1.2,{seat,bench,sp,bp});
 const a=E.art['ep1b05/a_seats'],k=E.atlas[a[0]][3],f=a[7][0];ok('그림과 발밑 네모의 비율이 그대로다(그림만 커지고 막힘은 작은 채가 아니다)',Math.abs((a[3]/k)/((f[2]-f[0]+f[3]-f[1])*34)-.87)<.06,(a[3]/k)/((f[2]-f[0]+f[3]-f[1])*34));
 const rows=rowsOf('ep1b05'),seats=rows.filter(p=>/a_seats$/.test(p.r1740));ok('극장 의자는 여전히 구역 곳곳에 있다('+seats.length+'줄)',seats.length>=22&&seats.length<=25,seats.length);
 ok('보스방(6,6~26,20)에는 사용자가 자리를 정한 가죽 의자만 있고 작은 의자 줄은 없다',!seats.some(p=>p.gx>5&&p.gx<27&&p.gy>5&&p.gy<21),seats.filter(p=>p.gx>5&&p.gx<27&&p.gy>5&&p.gy<21).map(p=>[p.gx,p.gy]));
 const box=p=>p.foot.map(q=>[p.gx+q[0],p.gy+q[1],p.gx+q[2],p.gy+q[3]]),hit=[];for(const p of seats)for(const q of rows){if(q===p||q.up)continue;for(const u of box(p))for(const v of box(q))if(Math.min(u[2],v[2])-Math.max(u[0],v[0])>.02&&Math.min(u[3],v[3])-Math.max(u[1],v[1])>.02)hit.push([p.gx,p.gy,q.r1740,q.gx,q.gy]);}
 ok('의자 줄이 다른 물건과 겹치지 않는다',!hit.length,hit.slice(0,6));
 const mates=[];for(const p of seats)for(const q of seats)if(p.id<q.id&&p.flip===q.flip){const[u]=box(p),[v]=box(q),dx=Math.max(u[0],v[0])-Math.min(u[2],v[2]),dy=Math.max(u[1],v[1])-Math.min(u[3],v[3]);const g=Math.max(dx,dy);if(g>0&&g<3&&Math.min(dx,dy)<0)mates.push(+g.toFixed(2));}
 ok('나란한 두 줄 사이는 영웅이 끼지 않게 좁거나(.5칸 아래) 넉넉하다',mates.length>=8&&mates.every(g=>g<.5||g>.95),mates);
 console.log(`R1748 small flaws cpu: ${pass}/${pass+fail} passed`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});

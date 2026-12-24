// R1626 사몽역행 R-01(어제가 도착하는 승강장·겹친 풍경의 철로·도겸의 방·미술관·검은 태양 아래 눈밭 침대·학교 창-병동-정원) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(R-01)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1626-ra.js',N=[1,2,3,4,5],ID=k=>'sz115-RA-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),covers=(d,p,m=0)=>p.x>=d[1]-m&&p.x<=d[3]+m&&p.y>=d[2]-m&&p.y<=d[4]+m,
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},yellow=c=>{const[r,g,b]=rgb(c);return r>200&&g>180&&b<r*.72;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 band=(k,x0,x1,y0,y1)=>(Z(k).solid||[]).filter(s=>s[2]>x0&&s[0]<x1&&s[3]>y0&&s[1]<y1),wallN=(q,r)=>Math.abs(q.y-r.y)<=1.9;
const pts=l=>{const f=(l&&l[3])||[],r=[];for(let i=0;i+1<f.length;i+=2)r.push({x:f[i],y:f[i+1]});return r;};   // 선 = [색, 폭, 진하기, [x,y,x,y…]]
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1626/r1626-cpu-check.cjs'));
ok('다섯 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('다섯 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswecab]$|\d(_[nw])?$/,'')).filter(q=>!/_hang_/.test(q)))),w=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([N[i],N[j],c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^r[b-g]_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
{const h=N.map(k=>[...new Set(P(k,/_hang_/).map(q=>q.k))]);ok('매단 등의 갓이 구역마다 다르다',h.filter(x=>x.length).length>=4&&h.flat().length===new Set(h.flat()).size&&!h.flat().includes('rf_hang_lamp'),h);}
ok('옛 악마 나무·우물·고사리·화로·돌기둥 그림을 새로 놓지 않았다',N.every(k=>(Z(k).props||[]).length&&!P(k,/tree|well|fern|brazier|obelisk|statue/).length));
// ---- RA-1 어제가 도착하는 승강장 ---------------------------------------------------------------------
{const[a,b,c]=rooms(1),rail=decal(1,/\/rails\./),wet=decal(1,/wetsteps/),bd=P(1,/^ra_board_n$/),dr=P(1,/^ra_door\d_n$/),gt=P(1,/^ra_gatebox\d$/),ped=P(1,/^ra_ped\d$/),rise=P(1,/^ra_rise(table|school|rack|lift|bar)_n$/),pad=decal(1,/launchpad/),br=decal(1,/blackrails/),sa=P(1,/^ra_saucer$/),car=P(1,/car\d?_|train/);
 ok('승강장: 선로가 방 끝에서 끝까지 이어지고 열차는 없다',rail.length>=6&&Math.min(...rail.map(d=>d[1]))<=c.x+.2&&Math.max(...rail.map(d=>d[3]))>=c.x+c.w-.2&&rail.every(d=>inRoom(mid(d),c))&&!car.length,[rail.length,car.length]);
 {const y0=Math.min(...wet.map(d=>d[2])),y1=Math.max(...wet.map(d=>d[4])),gy=gt.length?Math.min(...gt.map(q=>q.y)):0;ok('승강장: 젖은 발자국이 승강장 끝에서 개찰구 앞까지 끊기지 않는다',wet.length>=2&&y0<=c.y+c.h&&gy>0&&y1>=gy-2.4&&wet.map(d=>[d[2],d[4]]).sort((p,q)=>p[0]-q[0]).every((s,i,l)=>!i||s[0]<=l[i-1][1]+.05),[y0,y1,gy]);}
 ok('승강장: 핏빛 전광판이 뒷벽에 하나, 붉은빛을 떨군다',bd.length===1&&bd[0].o.w==='n'&&inRoom(bd[0],a)&&light(1,{x:bd[0].x,y:a.y+2},1.4,red));
 {const X=gt.map(q=>q.x).sort((p,q)=>p-q);ok('승강장: 녹슨 개찰구가 통로를 가로막되 지나갈 틈(1.2칸 넘게)이 있다',gt.length>=3&&gt.every(q=>Math.abs(q.y-gt[0].y)<.3)&&X.slice(1).some((x,i)=>{const s=band(1,X[i]-.1,x+.1,gt[0].y-.5,gt[0].y+.5).map(e=>[e[0],e[2]]).sort((p,q)=>p[0]-q[0]);return s.length>=2&&s[1][0]-s[0][1]>=1.2;}),X);}
 ok('광장: 유품을 내려놓는 자리가 꼭 여섯, 저마다 다른 유품이다',ped.length===6&&new Set(ped.map(q=>q.k)).size===6&&ped.every(q=>inRoom(q,b)),ped.map(q=>q.k));
 ok('광장: 다섯 자리 뒤에서 식탁·학교·대련장·승강기·함박눈이 솟았다',rise.length===5&&new Set(rise.map(q=>q.k)).size===5&&rise.every(q=>ped.some(e=>far(e,q)<4.6)),rise.map(q=>[q.k,q.x,q.y]));
 ok('광장: 마지막 약병 자리에 원형 발판의 윤곽이 있다',pad.length===1&&ped.some(q=>q.k==='ra_ped5'&&covers(pad[0],q,-.6)));
 ok('광장: 발판에서 늘어난 검은 선로가 나머지 다섯 자리를 모두 꿰뚫는다',br.length>=3&&pad.length===1&&ped.filter(q=>q.k!=='ra_ped5').every(q=>br.some(d=>covers(d,q,1.1)))&&br.some(d=>Math.abs(d[1]-pad[0][3])<.3),br.map(d=>d.slice(1,5)));
 ok('승강장: 열린 문이 꼭 여섯, 뒷벽에 늘어섰다',dr.length===6&&new Set(dr.map(q=>q.k)).size===6&&dr.every(q=>inRoom(q,a)&&wallN(q,a)),dr.map(q=>[q.k,q.x]));
 ok('선로 위로 원반이 떠 가고 배양관의 녹색 빛이 비친다',sa.length===1&&(sa[0].o.up||0)>=90&&inRoom(sa[0],c)&&light(1,sa[0],2,green),sa);
 ok('승강장 가운데 폭 4칸은 비었다',(Z(1).solid||[]).length>=16&&!band(1,5,61,18.4,22.4).length,band(1,5,61,18.4,22.4));}
// ---- RA-2 겹친 풍경의 철로 ---------------------------------------------------------------------------
{const tr=decal(2,/tealrails/),end=tr.filter(d=>/-end/.test(d[0])),pap=decal(2,/bigpaper/),dg=P(2,/^ra_dogyeom_/),st=P(2,/^ra_castlesteps_/),bk=P(2,/^ra_barkeep_/),nb=P(2,/^ra_namesboard_/),th=P(2,/^ra_emptythrone_/),hw=P(2,/^ra_halfwreath_/),tear=decal(2,/floortear/),bell=P(2,/^ra_fallenbell_/),mk=decal(2,/redmarks/),pt=P(2,/^ra_patch\d_[nw]$/),e=zone(2).entry||W.layoutOf(ID(2)).entry;
 const X=tr.map(d=>[d[1],d[3]]).sort((p,q)=>p[0]-q[0]);
 ok('철로: 청록 물감의 선로가 입구부터 끊김 없이 이어진다',X.length>=4&&X[0][0]<=6.5&&X.every((s,i)=>!i||s[0]<=X[i-1][1]+.05),X);
 ok('철로: 물감 선로가 끊기는 막다른 끝에 도화지가 있고, 그 위에 도겸이 앉았다',end.length===1&&pap.length===1&&end[0][3]>=pap[0][1]-2.6&&end[0][3]<=pap[0][1]+.6&&dg.length===1&&covers(pap[0],dg[0],.4),[end.map(d=>d.slice(1,5)),pap.map(d=>d.slice(1,5)),dg]);
 ok('철로: 도화지는 도겸의 이름을 읽는 자리에서 다섯 칸 안이다',pap.length===1&&!!clueAt(2,/도겸/)&&far({x:pap[0][1],y:mid(pap[0]).y},clueAt(2,/도겸/))<5);
 ok('철로: 배달 가방이 놓인 성의 돌계단, 그 너머 잔을 닦는 사람과 지워지는 이름판이 차례로 있다',st.length===1&&bk.length===1&&nb.length===1&&st[0].x<bk[0].x&&bk[0].x<nb[0].x&&far(bk[0],nb[0])<4.5,[st,bk,nb].map(q=>q.map(e=>[e.x,e.y])));
 ok('철로: 주인 잃은 왕좌와, 장례 뒤에 이어 붙은 입학식이 있다',th.length===1&&hw.length===1);
 ok('철로: 종이처럼 찢긴 바닥이 있고, 그 구멍은 밟을 수 없다',tear.length===1&&clear(2,mid(tear[0]),.3).length>=1,tear.map(d=>d.slice(1,5)));
 ok('철로: 떨어져 깨진 학교 종에서 교정 부호가 쏟아졌다',bell.length===1&&mk.length===1&&covers(mk[0],bell[0],1.2)&&light(2,mid(mk[0]),1.6,red),[bell,mk.map(d=>d.slice(1,5))]);
 ok('미로: 두 세계를 맞붙인 벽 조각이 스물 넘게, 여섯 가지 짝으로 있다',pt.length>=20&&new Set(pt.map(q=>q.k.slice(0,9))).size===6,[pt.length,new Set(pt.map(q=>q.k.slice(0,9))).size]);
 {const w=[];for(let i=0;i<pt.length;i++)for(let j=i+1;j<pt.length;j++)if(pt[i].k.slice(0,9)===pt[j].k.slice(0,9)&&far(pt[i],pt[j])<10)w.push([pt[i].k,pt[i].x,pt[i].y,pt[j].x,pt[j].y]);ok('미로: 같은 짝이 옆 방에 되풀이되지 않는다',pt.length&&!w.length,w);}
 ok('미로: 이어 붙인 화폭 바닥이 여섯 군데 넘게 있다',decal(2,/stitchcanvas/).length>=6);}
// ---- RA-3 도겸의 방·미술관 ---------------------------------------------------------------------------
{const[a,b,c,d,f]=rooms(3),pic=P(3,/^ra_pic_[a-z]+_n$/),pod=P(3,/^ra_podium_/),vw=P(3,/^ra_viewer\d_/),sh=P(3,/^ra_cordshelf_/),tb=P(3,/^ra_tacttable_/),nb=P(3,/^ra_narrowbed_/),ml=P(3,/^ra_mealtray$/),rc=P(3,/^ra_readchair_/),bc=P(3,/^ra_blankcanvas_/),ge=P(3,/^ra_gianteasel_/),tc=P(3,/^ra_twocanvas_/),st=decal(3,/stitchcanvas/),L=(Z(3).line||[]).filter(l=>red(l[0]));
 ok('회랑: 여섯 거장과 도겸, 일곱 결의 그림이 뒷벽에 걸렸다',new Set(pic.filter(q=>inRoom(q,a)).map(q=>q.k)).size>=7&&pic.every(q=>q.o.w==='n'&&(q.o.up||0)>=30),pic.map(q=>[q.k,q.x]));
 ok('회랑: 그림마다 조명이 떨어지고 그림끼리 네 칸 넘게 떨어졌다',pic.length>=7&&pic.every(q=>light(3,{x:q.x,y:q.y+1.6},1.2))&&pic.every((q,i)=>pic.every((e,j)=>i===j||far(q,e)>4)));
 ok('도겸의 방: 노끈 매듭 물감 통, 더듬어 그리는 책상, 좁은 침대, 늦어지는 밥상, 읽어 주던 의자, 빈 도화지',[sh,tb,nb,ml,rc,bc].every(q=>q.length===1&&inRoom(q[0],b)),[sh,tb,nb,ml,rc,bc].map(q=>q.length));
 ok('전시실: 해설하는 단상 앞에 관객이 넷 넘게 모였고, 도겸의 자리는 없다',pod.length===1&&vw.length>=4&&vw.every(q=>inRoom(q,d)&&far(q,pod[0])<9&&q.y>pod[0].y)&&!P(3,/dogyeom/).length,vw.map(q=>[q.x,q.y]));
 ok('이젤 앞: 여섯 세계의 밑그림이 드러난 거대한 이젤이 있다',ge.length===1&&inRoom(ge[0],c)&&light(3,ge[0],4.2));
 ok('전시실 끝: 억지로 맞붙은 두 화폭과 꿰맨 바닥이 있다',tc.length===1&&inRoom(tc[0],f)&&st.some(e=>inRoom(mid(e),f)));
 ok('핏빛 교정선 한 가닥이 전시실 끝에서 출구 쪽으로 기어간다',L.length===1&&inRoom(pts(L[0])[0],f,1)&&pts(L[0]).slice(-1)[0].x>70,L.map(l=>pts(l).slice(-1)));
 ok('회랑 가운데 폭 2칸은 비었다',(Z(3).solid||[]).length>=14&&!band(3,5,76,20.0,21.9).length,band(3,5,76,20.0,21.9));}
// ---- RA-4 검은 태양 아래 눈밭 침대 ---------------------------------------------------------------------
{const[a,b,c]=rooms(4),bed=P(4,/^ra_(sunbed\d|armbed|keybed)_[nw]$/),sun=bed.filter(q=>/sunbed/.test(q.k)),nm=P(4,/^ra_namebed_/),sg=P(4,/^ra_schoolgate_/),hg=P(4,/^ra_hospgate_/),bs=P(4,/^ra_blacksun_/),rut=(Z(4).line||[]),tag2=decal(4,/brokentags/),fs=P(4,/^ra_frozensun$/);
 ok('눈밭: 철제 침대가 스무 대 넘게 비석처럼 줄지었다',bed.length>=20&&bed.every(q=>inRoom(q,a))&&new Set(bed.map(q=>q.y)).size>=4,bed.length);
 ok('눈밭: 침대 열에 여덟은 베개에 해바라기가 놓였고 세 가지로 다르다',bed.length&&sun.length/bed.length>=.8&&new Set(sun.map(q=>q.k)).size===3,[sun.length,bed.length]);
 ok('눈밭: 은재의 명찰이 놓인 빈 침대는 하나, 학교 정문과 병원 입구 사이에 멈췄다',nm.length===1&&sg.length===1&&hg.length===1&&nm[0].x>sg[0].x&&far(sg[0],hg[0])>30&&far(sg[0],nm[0])+far(nm[0],hg[0])<far(sg[0],hg[0])*1.25,[nm,sg,hg].map(q=>q.map(e=>[e.x,e.y])));
 ok('눈밭: 두 기관 사이를 오간 바퀴 자국이 명찰 침대를 지나 두 문을 잇는다',rut.length>=2&&nm.length===1&&rut.some(l=>{const p=pts(l);return far(p[0],sg[0])<4&&far(p[p.length-1],hg[0])<4&&p.some(q=>far(q,nm[0])<1.4);}),rut.length);
 ok('눈밭: 일식처럼 죽은 검은 태양이 하나, 높이 떠 있다',bs.length===1&&(bs[0].o.up||0)>=120&&light(4,bs[0],4.5,yellow),bs);
 ok('눈밭: 박살 난 명찰이 두 군데 넘게, 얼어붙은 해바라기가 넷 넘게 있다',tag2.length>=2&&fs.length>=4);
 ok('눈밭: 입구에서 출구까지 가운데 길(폭 5칸)은 비었다',(Z(4).solid||[]).length>=26&&!band(4,24.6,29.8,5,81).length,band(4,24.6,29.8,5,81));}
// ---- RA-5 학교 창-병동-정원 --------------------------------------------------------------------------
{const[a,b,c,d]=rooms(5),sw=P(5,/^ra_starwin_/),dk=P(5,/^ra_cdesk_/),d31=P(5,/^ra_desk31_/),rp=P(5,/^ra_repro_/),ch=P(5,/^ra_vgchair_/),rb=P(5,/^ra_reachbed_/),ig=P(5,/^ra_irongarden_/),sp=P(5,/^ra_sunpatch\d_/),gb=decal(5,/gardenbed/),mc=P(5,/^ra_meltclock_/),yp=decal(5,/yellowpool/),lp=decal(5,/listpaper/);
 ok('교실: 별이 도는 창이 둘 넘게 뒷벽에 있고 노란빛이 비친다',sw.filter(q=>inRoom(q,b)).length>=2&&sw.filter(q=>inRoom(q,b)).every(q=>light(5,{x:q.x,y:q.y+1.8},1.2,yellow)));
 ok('교실: 맨 뒷줄에 실내화가 놓인 서른한 번째 책상이 하나 있다',d31.length===1&&dk.length>=8&&dk.every(q=>q.y<=d31[0].y+.2)&&inRoom(d31[0],b),[dk.length,d31]);
 ok('복도: 완성한 그림 바로 옆에 복제화가 나란히 걸렸다',rp.length===1&&inRoom(rp[0],a)&&rp[0].o.w==='n');
 ok('병동: 그려 넣은 나무 의자는 꼭 하나, 침대에서 뻗은 팔이 둘 넘게 그리로 향한다',ch.length===1&&inRoom(ch[0],c)&&rb.filter(q=>q.x<ch[0].x&&far(q,ch[0])<4.4).length>=2&&light(5,ch[0],1.2),[ch,rb.map(q=>[q.x,q.y])]);
 ok('병동: 감춰져 있던 흰 종이 조각들이 흩날렸다',lp.some(e=>inRoom(mid(e),c)));
 ok('정원: 열린 철문 너머로 빛이 들고, 흙과 풀이 방 안까지 들어왔다',ig.length===1&&inRoom(ig[0],d)&&light(5,{x:ig[0].x,y:ig[0].y+2},2)&&gb.some(e=>inRoom(mid(e),d)));
 ok('정원: 해바라기 두렁이 둘 넘게 있다',sp.filter(q=>inRoom(q,d)).length>=2);
 ok('복도 끝: 녹아내린 벽시계 아래 노란 물감이 번졌고, 출구는 물감 바깥이다',mc.length===1&&mc[0].o.w==='n'&&yp.length===1&&Math.abs(mid(yp[0]).x-mc[0].x)<1.2&&!covers(yp[0],{x:59.25,y:21.25},.8),[mc,yp.map(d=>d.slice(1,5))]);
 ok('복도 가운데 폭 2칸은 비었다',(Z(5).solid||[]).length>=16&&!band(5,5,60,20.4,22.6).length,band(5,5,60,20.4,22.6));}

console.log(bad?'R1626 '+bad+'/'+n+' 실패':'R1626 '+n+'/'+n+' 통과');process.exit(bad?1:0);

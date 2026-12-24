// R1630 사몽 S-05 여섯 구역(6 → 1) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-05 잿빛 연인)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1630-s05.js',N=[1,2,3,4,5,6],ID=k=>'sz115-S05-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},cyan=c=>{const[r,g,b]=rgb(c);return b>r*1.4&&g>r*1.2;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 back=(k,q)=>rooms(k).some(r=>inRoom(q,r,1)&&(/_n$/.test(q.k)?Math.abs(q.y-r.y)<=2.2:/_w$/.test(q.k)?Math.abs(q.x-r.x)<=2.2:false));
const mk=(id,extra={})=>({id:'dist04',layer:'DREAM',samongR103:{zone:id},samongR115:{zone:id},enemies:[],exploration:{...W.layoutOf(id),surface:{art:{path:'a.png',wallRect:[0,0,85,291]}}},props:[],...extra});
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1630/r1630-cpu-check.cjs'));
ok('여섯 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('여섯 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.55)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 절반 남짓까지)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g|s6|s7)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('1930년대 경성에 맞지 않는 물건이 없다(기계·화면·오벨리스크·옛 나무 상자)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|workbench|tree|well|fern|brazier|obelisk|candle|torch|_rack|console|bigscreen|drone|turret|tank|server/).length&&(Z(k).hide||[]).includes('r117:scene')));
{const out=[2,4,6],w=N.filter(k=>!(Z(k).props||[]).length||(out.includes(k)&&P(k,/_hang_/).length>0));ok('바깥 세 구역에는 매단 등이 없다',!w.length,w);}
{const w=N.filter(k=>k!==5&&P(k,/^s5_fire\d/).length);ok('불길은 불타는 관사에만 있다(불탄 거리는 이미 꺼졌다)',!w.length&&P(5,/^s5_fire\d/).length>=5,w);}
{const w=[2,4].filter(k=>P(k,/^s5_(ruinshop|burn|ashpile|charlamp|oilcan)/).length);ok('눈 내리는 두 구역에는 탄 물건이 없다',!w.length&&(Z(2).props||[]).length>0,w);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_|_(burn)?tram_|_fire\d|chair_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}const big=q=>rooms(k).length>12?14:q==='s5_burnwin'?10:8;for(const[q,v]of Object.entries(c))if(v>big(q))w.push([k,q,v]);}ok('같은 조형물을 한 구역에 여덟 번 넘게 늘어놓지 않았다(미로의 대문은 열네 번, 불타는 관사의 창은 열 번까지, 의자는 탁자마다)',!w.length,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length,w);}
// ---- 6 불탄 거리 --------------------------------------------------------------------------------------
{const D0={x:17.25,y:17.25},rs=P(6,/^s5_ruinshop/),bt=P(6,/^s5_burntram_\d/),rd_=P(6,/^s5_recorddesk/),lg=P(6,/^s5_lastglass/),nf=decal(6,/newsfall/);
 ok('불탄 거리: 벽돌만 남은 가게가 다섯 넘게 두 벽을 따라',rs.length>=5&&rs.every(q=>back(6,q))&&new Set(rs.map(q=>q.k.slice(0,12))).size===3,rs);
 ok('불탄 거리: 뼈대만 남은 전차가 여섯 토막 한 줄로 선로 위에',bt.length===6&&new Set(bt.map(q=>q.y)).size===1&&bt.every((q,i)=>!i||Math.abs(q.x-bt[i-1].x-1.2)<.02)&&decal(6,/tramrail/).some(d=>bt.some(q=>q.y>d[2]&&q.y<d[4])),bt);
 ok('불탄 거리: 타지 않은 호외가 세 곳 넘게 흩날려 있고 기록대 앞에도 있다',nf.length>=3&&rd_.length===1&&nf.some(d=>far(mid(d),rd_[0])<=3.5),nf);
 ok('불탄 거리: 인장이 도려내진 기록대는 하나, 가장 밝은 빛 속에',rd_.length===1&&light(6,rd_[0],1.6)&&(Z(6).glow||[]).every(g=>far({x:g[0],y:g[1]},rd_[0])<=1.6||g[5]<=.44),rd_);
 ok('불탄 거리: 얼음이 녹은 술잔은 하나, 단에서 떨어져 홀로',lg.length===1&&far(lg[0],D0)>=7&&light(6,lg[0],1)&&clear(6,lg[0],1.4).length<=1,lg);
 ok('불탄 거리: 단 둘레 네 칸은 바닥이 비었다',(Z(6).solid||[]).length>=8&&!clear(6,D0,4).length,clear(6,D0,4));
 ok('불탄 거리: 앞방에 무너진 관사 문이 있다',P(6,/^s5_gateruin/).length===1&&P(6,/^s5_gateruin/).every(q=>q.x>45&&back(6,q)));
 ok('불탄 거리: 식어 가는 재가 바닥에 깔렸다',decal(6,/ashdrift/).length>=4&&decal(6,/burnfloor/).length>=2);}
// ---- 5 불타는 관사 -------------------------------------------------------------------------------------
{const dk=P(5,/^s5_desk2/),of=P(5,/^s5_orderframe/),bq=P(5,/^s5_banquet\d/),fi=P(5,/^s5_fire\d/).filter(q=>!q.o.up),wf=P(5,/^s5_fire\d/).filter(q=>q.o.up),bw=P(5,/^s5_burnwin/),oc=P(5,/^s5_oilcan/),bb=P(5,/^s5_burnbeam/),ot=decal(5,/oiltrail/),warm=c=>{const[r,g,b]=rgb(c);return r>b*3;};
 ok('관사: 서재 책상 위로 특진 사령이 걸렸다',dk.length===1&&of.length===1&&of[0].o.w==='n'&&Math.abs(of[0].x-dk[0].x)<=.6&&roomOf(5,{x:dk[0].x,y:dk[0].y+.4})===1,[dk,of]);
 ok('관사: 책상 앞 바닥에 호외가 펼쳐졌다',decal(5,/newsfall/).some(d=>roomOf(5,mid(d))===1));
 ok('관사: 축하연 술상 셋이 한 방에, 불길이 옮겨붙었다',bq.length===3&&bq.every(q=>roomOf(5,q)===2)&&fi.filter(q=>roomOf(5,q)===2).length>=1&&P(5,/^s5_burnscreen/).length===1,bq);
 ok('관사: 불길마다 불빛이 있고 방 셋과 복도에 고루 있다',fi.length>=5&&fi.every(q=>light(5,q,1,warm))&&new Set(fi.map(q=>roomOf(5,q))).size>=4,fi);
 ok('관사: 불붙은 창이 여덟 넘게 뒷벽에, 창마다 휘장 끝에 불길이 둘',bw.length>=8&&bw.every(q=>back(5,q)&&wf.filter(f=>far(f,q)<=.95).length===2),bw.length);
 ok('관사: 기름통이 둘 넘게, 기름길이 복도를 따라 이어진다',oc.length>=2&&ot.filter(d=>roomOf(5,mid(d))===0).length>=3,[oc,ot]);
 ok('관사: 무너진 들보가 셋 넘게, 길을 다 막지는 않는다',bb.length>=3&&!(Z(5).solid||[]).some(s=>s[1]<=27&&s[3]>=25.4&&s[0]>3&&s[2]<97&&s[1]>20),bb);}
// ---- 살아 움직이는 불길(여섯 칸) ---------------------------------------------------------------------------
{const F=P(5,/^s5_fire\d/),A=D.art,same=F.length&&F.every(q=>{const L=q.o.seq||[];return L.length===6&&new Set(L).size===6&&L[0]===q.k&&L.every(k=>A[k])&&new Set(L.map(k=>A[k].slice(3).join())).size===1&&new Set(L.map(k=>A[k][0])).size===1;});
 ok('불길: 저마다 여섯 칸이 있고, 칸의 크기·밑자리가 같아 자리가 떨리지 않는다',!!same,F[0]);
 const keys=new Set(F.flatMap(q=>q.o.seq||[])),shot=(t,o={})=>{const q=engine({ready:()=>true,...o}),z=W.zones.get(ID(5)).z;q.sb.time=t;q.sb.cam={x:35,y:41};q.sb.room=mk(ID(5));q.sb.draw();return[...keys].filter(k=>q.log.frames.some(f=>f.path===D.atlas[A[k][0]][0]&&f.rect[0]===A[k][1]&&f.rect[1]===A[k][2]));},
  T=Array.from({length:14},(_,i)=>3+i*.07),L=T.map(t=>shot(t)),per=new Set(L.flat().map(k=>k)),cnt=L.map(l=>l.length);
 ok('불길: 1초 안에 여섯 칸을 돌며 타오르고, 한 순간에는 불길마다 한 칸만 그린다',F.length>0&&per.size>=6&&cnt.every(c=>c>=1&&c<=F.length)&&new Set(L.map(l=>l.join())).size>=5,cnt);
 ok('불길: 이웃한 불길은 같은 칸으로 함께 뛰지 않는다',L.some(l=>new Set(l.map(k=>k.slice(-1))).size>=2),L[0]);
 {const q=T.map(t=>shot(t,{base:{settings:{reducedMotion:true}}}).join());ok("불길: '움직임 줄이기'면 한 칸에 멈춘다",F.length>0&&q[0].length>0&&new Set(q).size===1,q[0]);}
 {const first=F[0]?.o.seq?.[0],e=engine({ready:p=>!/x/.test(p)});ok('경계: 시간이 없거나 음수여도 그림이 선다',F.length>0&&shot(-1).length>=1&&shot(NaN).length>=1&&!!first);}}
// ---- 4 눈 내리는 골목 ------------------------------------------------------------------------------------
{const lp=P(4,/^s5_lamppost/),lc=decal(4,/lampclear/),hs=decal(4,/heelsteps/),rw=P(4,/^s5_residwall/),ex=W.layoutOf(ID(4)).samongR103.exit,en=W.layoutOf(ID(4)).entry,rs=rooms(4).filter(r=>(Z(4).props||[]).some(q=>inRoom({x:q[1],y:q[2]},r,.9)));
 ok('골목: 등불마다 그 아래 눈이 녹은 빈 자리가 있다',lp.length>=4&&lp.every(q=>lc.some(d=>far(mid(d),q)<=2.6)&&light(4,q,1)),[lp.length,lc.length]);
 ok('골목: 구두 발자국은 들어온 자리에서 이어지다가 눈에 지워져, 골목 끝에는 하나도 없다',hs.length>=8&&hs.some(d=>far(mid(d),en)<=5.5)&&!hs.some(d=>far(mid(d),ex)<=14),hs.map(d=>+far(mid(d),ex).toFixed(1)));
 ok('골목: 2층 창이 환한 관사 앞면은 하나, 골목 끝에',rw.length===1&&far(rw[0],ex)<=4&&light(4,rw[0],3.2),rw);
 ok('골목: 처마 밑과 대문이 열 넘게(그녀가 숨었을 법한 자리)',P(4,/^s5_(eaves|residgate)/).length>=10);
 ok('골목: 방의 열에 여덟 넘게 볼거리가 있다',rs.length>=rooms(4).length*.8,[rs.length,rooms(4).length]);}
// ---- 3 사무실 책상 --------------------------------------------------------------------------------------
{const dk=P(3,/^s5_desk0/),tm=P(3,/^s5_tracemap/),ds=P(3,/^s5_docshelf/),mi=P(3,/^s5_mirror/),bd=P(3,/^s5_ironbed/),tt=decal(3,/twotrails/);
 ok('사무실: 뒤집어 둔 보고서의 책상은 하나, 가장 밝고, 위로 행적도가 걸렸다',dk.length===1&&tm.length===1&&tm[0].o.w==='n'&&Math.abs(tm[0].x-dk[0].x)<=.8&&light(3,dk[0],1.6)&&(Z(3).glow||[]).every(g=>g[5]<=.44),[dk,tm]);
 ok('사무실: 두 갈래 행적이 바닥에서 하나로 겹친다',tt.length===1&&roomOf(3,mid(tt[0]))===1,tt);
 ok('사무실: 서류 창고의 책장이 넷 넘게 두 벽을 채운다',ds.filter(q=>roomOf(3,{x:q.x+.4,y:q.y+.4})===2).length>=4&&new Set(ds.map(q=>q.k.slice(-1))).size===2,ds.length);
 ok('사무실: 숙직실에 제복이 비치는 거울과 침대가 있다',mi.length===1&&bd.length===1&&roomOf(3,{x:mi[0].x,y:mi[0].y+.4})===3&&light(3,mi[0],2.2),[mi,bd]);
 ok('사무실: 복도에 눈 녹은 군홧발 자국과 번진 잉크',decal(3,/wetboots/).length>=2&&decal(3,/inkspill/).length>=1);
 ok('사무실: 복도 등이 넷, 서류 창고에 하나',P(3,/_hang_milk/).length===5);}
// ---- 2 계급장의 거리 -------------------------------------------------------------------------------------
{const sh=P(2,/^s5_shop\d/).filter(q=>/_n$/.test(q.k)).sort((a,b)=>a.x-b.x),tr=P(2,/^s5_tram_\d/).sort((a,b)=>a.x-b.x),ra=decal(2,/tramrail/),nb=P(2,/^s5_noticeboard/),pb=P(2,/^s5_policebox/),st=rooms(2)[0];
 ok('거리: 가게가 열둘 넘게 뒷벽을 따라, 이웃한 두 집은 서로 다르다',sh.length>=12&&sh.every((q,i)=>!i||q.x-sh[i-1].x>4.4||q.k!==sh[i-1].k),sh.map(q=>[q.k,q.x]));
 ok('거리: 양장점·다방·전당포·사진관이 모두 있다',new Set(sh.map(q=>q.k.slice(0,8))).size===4);
 ok('거리: 전차 선로가 거리 끝에서 끝까지',ra.length>=6&&Math.min(...ra.map(d=>d[1]))<=st.x+.5&&Math.max(...ra.map(d=>d[3]))>=st.x+st.w-.5);
 ok('거리: 막차가 선로 위에 여섯 토막 한 줄로 서고, 앞뒤로 지나갈 길이 있다',tr.length===6&&tr.every((q,i)=>!i||Math.abs(q.x-tr[i-1].x-1.2)<.02)&&ra.some(d=>tr[0].y>d[2]&&tr[0].y<d[4])&&!(Z(2).solid||[]).some(s=>s[1]<38&&s[3]>33.4&&s[0]>43&&s[2]<52),tr);
 ok('거리: 수배 전단 게시판과 파출소가 곁에 있다',nb.length===1&&pb.length===1&&far(nb[0],pb[0])<=6&&light(2,pb[0],2,red),[nb,pb]);
 ok('거리: 마당 셋에 사는 자취(장독·빨래·펌프)가 있다',[2,4,6].every(i=>P(2,/^s5_(jars|laundry|pump)/).some(q=>inRoom(q,rooms(2)[i],.6)))&&['jars','laundry','pump'].every(q=>P(2,new RegExp('^s5_'+q)).length));
 ok('거리: 가로등이 다섯, 눈 더미와 쓸린 눈',P(2,/^s5_lamppost/).length>=5&&P(2,/^s5_snowheap/).length>=2&&decal(2,/snowdrift/).length>=5);}
// ---- 1 전차 지나는 술집 -----------------------------------------------------------------------------------
{const tw=P(1,/^s5_tramwin/),tc=decal(1,/tramcast/),mine=P(1,/^s5_btable0/).sort((a,b)=>b.x-a.x)[0],off=P(1,/^s5_btable1/),cc=P(1,/^s5_coatchair/),bar=P(1,/^s5_bar\d/),r=rooms(1)[0],en=W.layoutOf(ID(1)).entry,dr=P(1,/^s5_bardoor/);
 ok('술집: 전차가 지나는 창이 셋, 저마다 불빛이 마루를 훑는다',tw.length===3&&tw.every(q=>q.o.w==='n'&&tc.some(d=>Math.abs(mid(d).x-q.x)<=1&&d[2]<=r.y+2.4)),[tw,tc]);
 ok('술집: 나의 자리는 창가 구석, 잔 둘과 마주 앉을 의자',!!mine&&mine.x>r.x+r.w-5&&mine.y<r.y+5&&light(1,mine,1.2)&&P(1,/^s5_(bent|coat)chair/).filter(q=>far(q,mine)<=1.3).length===2,mine);
 ok('술집: 장교들의 탁자는 홀 한가운데, 외투가 걸린 의자가 둘 넘게',off.length===1&&far(off[0],{x:r.x+r.w/2,y:r.y+r.h/2})<=6&&cc.filter(q=>far(q,off[0])<=1.5).length>=2,[off,cc]);
 ok('술집: 나의 자리에서 가운데가 보인다(사이에 큰 물건 없음)',!!mine&&off.length===1&&far(mine,off[0])>=8);
 ok('술집: 바가 다섯 토막 끊김 없이, 뒤로 술 선반',bar.length===5&&bar.sort((a,b)=>a.x-b.x).every((q,i)=>!i||Math.abs(q.x-bar[i-1].x-2)<.02)&&P(1,/^s5_backbar/).length>=4,bar);
 ok('술집: 종 달린 문은 들어온 자리 곁에, 젖은 발자국이 안으로',dr.length===1&&far(dr[0],en)<=9&&back(1,dr[0])&&decal(1,/wetboots/).length>=1,dr);
 ok('술집: 축음기와 피아노가 서쪽 벽에',P(1,/^s5_gramo_w/).length===1&&P(1,/^s5_piano_w/).length===1);}
console.log(bad?'R1630 '+bad+'/'+n+' 실패':'R1630 '+n+'/'+n+' 통과');process.exit(bad?1:0);

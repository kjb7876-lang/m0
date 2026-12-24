// R1629 사몽 S-06 앞 열한 구역(11 → 1) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-06)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1629-s06b.js',N=[1,2,3,4,5,6,7,8,9,10,11],ID=k=>'sz115-S06-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},cyan=c=>{const[r,g,b]=rgb(c);return b>r*1.4&&g>r*1.2;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 back=(k,q)=>rooms(k).some(r=>inRoom(q,r,1)&&(/_n$/.test(q.k)?Math.abs(q.y-r.y)<=2.2:/_w$/.test(q.k)?Math.abs(q.x-r.x)<=2.2:false));
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1629/r1629-cpu-check.cjs'));
ok('열한 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('열한 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.55)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 절반 남짓까지)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g|s7)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('기계의 시대에 맞지 않는 옛 물건이 없다(나무·우물·화로·촛불·나무 상자·장식장·오벨리스크)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|cabinet|workbench|tree|well|fern|brazier|obelisk|candle|flame|torch/).length&&(Z(k).hide||[]).includes('r117:scene')));
{const out=[1,3,8,9,10],w=N.filter(k=>!(Z(k).props||[]).length||(out.includes(k)?P(k,/_hang_/).length>0:false));ok('바깥 다섯 구역에는 매단 등이 없다',!w.length,w);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_|_ugv_|_glasscell/.test(p[0]))continue;const q=p[0].replace(/_[nws]$/,'');c[q]=(c[q]||0)+1;}const big=rooms(k).length>12?30:6;for(const[q,v]of Object.entries(c))if(v>big)w.push([k,q,v]);}ok('같은 조형물을 한 구역에 여섯 번 넘게 늘어놓지 않았다(미로의 도열한 배양관, 줄 맞춘 무인 장비, 감옥의 유리벽은 뺀다)',!w.length,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length,w);}
// ---- 11 원형 발판의 공동 --------------------------------------------------------------------------------
{const p=P(11,/^s6_timepad$/),q=P(11,/^s6_quantum\d$/),near=p[0]?q.filter(o=>far(o,p[0])<=6.5):[],ch=P(11,/^s6_labchair/),dk=P(11,/^s6_timedesk/),dr=P(11,/^s6_ringdoor/),au=P(11,/^s6_authpost/),pt=P(11,/^s6_pairtable/);
 ok('공동: 원형 발판은 하나, 넓은 방에 있고 푸른 빛이 맥동한다',p.length===1&&roomOf(11,p[0])===0&&light(11,p[0],1.2,cyan),p);
 ok('공동: 양자 연산 장치가 다섯 넘게 발판을 네 방향에서 에워싼다',near.length>=5&&new Set(near.map(o=>(o.x>p[0].x)+','+(o.y>p[0].y))).size>=4,near);
 ok('공동: 연산 장치 고리는 들어오는 쪽으로 열려 있다',p.length===1&&!near.some(o=>o.x>p[0].x+4&&Math.abs(o.y-p[0].y)<=2.5),near);
 ok('공동: 시간의 눈금이 발판과 한 중심으로 바닥에 새겨졌다',p.length===1&&decal(11,/timerings/).some(d=>far(mid(d),p[0])<=.2&&d[3]-d[1]>=10));
 ok('공동: 흰 실험복이 걸린 의자는 발판 가장자리에 하나',ch.length===1&&p.length===1&&far(ch[0],p[0])<=3&&light(11,ch[0],1.4),ch);
 ok('공동: 기록 노트가 놓인 책상과 두 시계의 탁자가 뒷벽에 따로 있다',dk.length===1&&pt.length===1&&back(11,dk[0])&&back(11,pt[0])&&light(11,dk[0],2.6),[dk,pt]);
 ok('공동: 둥근 격벽 문과 파장 인증 장치는 들어오는 방에 나란히',dr.length===1&&au.length===1&&roomOf(11,dr[0])===1&&far(dr[0],au[0])<=5.5,[dr,au]);}
// ---- 10 고가도로 잔해 아래 -------------------------------------------------------------------------------
{const pr=P(10,/^s6_(big)?pier\d/),dk=P(10,/^s6_deckslab/),bj=P(10,/^s6_bluejacket/),cu=P(10,/^s6_culvert/),dr=P(10,/^s6_skydrone/);
 ok('잔해: 교각이 넷 넘게 한 줄로 섰고 부러진 것도 있다',pr.filter(q=>Math.abs(q.y-pr[0].y)<=.6).length>=4&&pr.some(q=>/pier1/.test(q.k)),pr);
 ok('잔해: 떨어진 상판이 부러진 교각 곁에 있다',dk.length>=1&&dk.some(d=>pr.some(q=>/pier1/.test(q.k)&&far(d,q)<=6)),dk);
 ok('잔해: 푸른 작업복은 하나, 따뜻한 빛 속에, 둘레 세 칸은 비었다',bj.length===1&&light(10,bj[0],1.2)&&clear(10,bj[0],3).length<=1,bj);
 ok('잔해: 배수로에서 물길이 이어진다',cu.length===1&&decal(10,/waterway/).some(d=>Math.abs(mid(d).x-cu[0].x)<=1.2&&d[2]-cu[0].y<=2&&d[4]-d[2]>=8),cu);
 ok('잔해: 하늘에 뜬 감시 드론이 셋 넘게 붉은 빛을 떨군다',dr.length>=3&&dr.every(q=>q.o.up>=100&&light(10,q,1,red)),dr);}
// ---- 9 허리가 끊어진 고가도로 -----------------------------------------------------------------------------
{const a=P(9,/^s6_apc/),c=P(9,/^s6_carpile/),s=P(9,/^s6_stretcher/),x=P(9,/^s6_piercharge/),en=W.layoutOf(ID(9)).entry;
 ok('다리: 장갑차는 꼭 네 대, 모두 내가 들어온 쪽에 있다',a.length===4&&a.every(q=>roomOf(9,q)===0&&far(q,en)<=9),a);
 ok('다리: 폐차 바리케이드가 다음 방을 막아서고 모래주머니가 곁에 있다',c.filter(q=>roomOf(9,q)===1).length>=3&&P(9,/^s6_sandbag/).filter(q=>roomOf(9,q)===1).length>=2,c);
 ok('다리: 부상병의 들것은 하나, 바리케이드 뒤쪽 방에 밝혀져 있다',s.length===1&&roomOf(9,s[0])===2&&light(9,s[0],1.6),s);
 ok('다리: 폭약을 묶은 교각은 마지막 방에 붉게',x.length===1&&roomOf(9,x[0])===3&&light(9,x[0],2.4,red),x);}
// ---- 8 기계의 반란 ------------------------------------------------------------------------------------
{const u=P(8,/^s6_ugv/),ub=P(8,/^s6_ultiboard/),m=P(8,/^s6_relaymast/),t=P(8,/^s6_cmdtent/),f=P(8,/^s6_fence/),g=P(8,/^s6_gunpile/),rows=new Set(u.map(q=>q.y));
 ok('반란: 무인 장비가 스물 넘게, 모두 같은 쪽을 보고 줄을 맞췄다',u.length>=20&&new Set(u.map(q=>q.k)).size===1&&[...rows].every(y=>u.filter(q=>q.y===y).length>=3)&&u.every(q=>roomOf(8,q)===0),[u.length,[...rows]]);
 ok('반란: 줄 사이로 지나갈 길이 거리 한가운데 이어진다',u.length>0&&!(Z(8).solid||[]).some(s=>s[1]<12.4&&s[3]>11.2&&s[0]<86&&s[3]<=21));
 ok('반란: 통제 화살표가 바닥에 셋 넘게 같은 쪽으로',decal(8,/ctrlarrow/).length>=3);
 ok('반란: 최후통첩 화면이 거리 뒷벽에 붉게',ub.length>=1&&ub.every(q=>back(8,q)&&light(8,q,2.6,red)),ub);
 ok('반란: 부서진 중계탑과 비어 버린 지휘소는 서로 다른 마당에',m.length===1&&t.length===1&&roomOf(8,m[0])!==roomOf(8,t[0])&&roomOf(8,m[0])>0&&roomOf(8,t[0])>0,[m,t]);
 ok('반란: 통제 구역 울타리 안에 거둬 간 총이 쌓였다',f.length>=4&&g.length>=1&&g.every(q=>f.some(o=>roomOf(8,o)===roomOf(8,q)||far(o,q)<=9)),[f.length,g]);}
// ---- 7 몽세의 유리 감옥 ---------------------------------------------------------------------------------
{const gc=P(7,/^s6_glasscell/),pu=P(7,/^s6_puppet/),ev=P(7,/^s6_eyeview/),sp=P(7,/^s6_spine/),af=P(7,/^s6_armfreeze/),sc=P(7,/^s6_sendconsole/);
 ok('감옥: 유리벽이 복도 뒷벽에 여덟 넘게, 갇힌 나와 손자국이 번갈아',gc.filter(q=>roomOf(7,{x:q.x,y:q.y+.3})===0).length>=8&&new Set(gc.map(q=>q.k.slice(0,13))).size===2,gc.length);
 ok('감옥: 실에 매인 몸 뒤로 빼앗긴 두 눈의 화면이 있다',pu.length===1&&ev.length===2&&new Set(ev.map(q=>q.k)).size===2&&ev.every(q=>roomOf(7,{x:q.x,y:q.y+.5})===roomOf(7,pu[0])),[pu,ev]);
 ok('감옥: 멈춘 손은 전송 책상 앞에, 붉은 빛 속에',af.length===1&&sc.length===1&&far(af[0],sc[0])<=4&&light(7,af[0],2.2,red),[af,sc]);
 ok('감옥: 두 갈래 신경이 감긴 등뼈는 하나, 물러나는 유리 터널 곁에',sp.length===1&&decal(7,/tunnel/).length===1&&roomOf(7,sp[0])===roomOf(7,mid(decal(7,/tunnel/)[0]))&&light(7,sp[0],1.4),sp);
 ok('감옥: 세 방의 볼거리가 서로 다르다',pu[0]&&sp[0]&&af[0]&&new Set([pu[0],sp[0],af[0]].map(q=>roomOf(7,q))).size===3);}
// ---- 6 기밀 금고 --------------------------------------------------------------------------------------
{const cab=P(6,/^s6_sealcab/),sm=P(6,/^s6_seamap/),ab=P(6,/^s6_alienboard/),dp=P(6,/^s6_deathprint/),sc=P(6,/^s6_sendconsole/),sv=P(6,/^s6_serverpillar/);
 ok('금고: 봉인 서랍이 일곱 넘게 두 벽을 채우고 뜯긴 것이 섞였다',cab.length>=7&&cab.every(q=>back(6,q))&&new Set(cab.map(q=>q.k.slice(-1))).size===2&&new Set(cab.map(q=>q.k.slice(0,11))).size===2,cab.length);
 ok('금고: 심해 연구소 좌표 지도가 뒷벽에 걸려 푸르게 빛난다',sm.length===1&&sm[0].o.w==='n'&&light(6,sm[0],2.8,cyan),sm);
 ok('금고: 외계 거죽의 설계도는 지도 곁에',ab.length===1&&sm.length===1&&far(ab[0],sm[0])<=11&&light(6,ab[0],2.6),ab);
 ok('금고: 살생부가 쏟아져 나와 종이가 바닥에 깔렸다',dp.length===1&&decal(6,/paperspill/).some(d=>far(mid(d),dp[0])<=4.5)&&light(6,dp[0],2.8,red),dp);
 ok('금고: 전 세계로 보내는 책상은 통신망 방에',sc.length===1&&roomOf(6,{x:sc[0].x,y:sc[0].y+.4})===1,sc);
 ok('금고: 서버 기둥 넷이 방을 나눈다',sv.length===4&&new Set(sv.map(q=>q.x)).size===2&&new Set(sv.map(q=>q.y)).size===2,sv);}
// ---- 5 중앙 통제실 -------------------------------------------------------------------------------------
{const D0={x:17.25,y:17.25},a=rooms(5)[0],t0=P(5,/^s6_turret0/),t1=P(5,/^s6_turret1/),fg=P(5,/^s6_floatgun/),cr=P(5,/^s6_hang_crane/),L=q=>q.y>q.x;
 ok('통제실: 포탑은 여덟, 왼쪽 넷은 푸르고 오른쪽 넷은 붉다',t0.length===4&&t1.length===4&&t0.every(q=>L(q)&&light(5,q,2.2,cyan))&&t1.every(q=>!L(q)&&light(5,q,2.2,red)),[t0,t1]);
 ok('통제실: 바닥의 편 가른 고리가 단과 한 중심이다',decal(5,/duelring/).some(d=>far(mid(d),D0)<=.2&&d[3]-d[1]>=16));
 ok('통제실: 단 둘레 다섯 칸은 바닥이 비었다',(Z(5).solid||[]).length>=10&&!clear(5,D0,5).length,clear(5,D0,5));
 ok('통제실: 내 크레인은 왼쪽에, 상대의 부유 포구 여섯은 오른쪽 공중에',cr.length===1&&L(cr[0])&&fg.length===6&&fg.filter(q=>!L(q)).length>=5&&fg.every(q=>q.o.up>=60),[cr,fg]);
 ok('통제실: 큰 화면 앞에 외계 코어가 붉게 떠 있다',P(5,/^s6_bigscreen/).length===1&&P(5,/^s6_corestand/).length===1&&light(5,P(5,/^s6_corestand/)[0],2,red));
 ok('통제실: 앞방에 방폭 격벽이 있다',P(5,/^s6_blastdoor/).length===1&&P(5,/^s6_blastdoor/).every(q=>q.x>45&&back(5,q)));}
// ---- 4 생체 공장 ---------------------------------------------------------------------------------------
{const tk=P(4,/^s6_tank/),gl=P(4,/^s6_graftline/),mg=P(4,/^s6_hang_magnet/),sb=P(4,/^s6_steelbundle/),rs=rooms(4).filter(r=>(Z(4).props||[]).some(q=>!/_hang_/.test(q[0])&&inRoom({x:q[1],y:q[2]},r,.9)));
 ok('공장: 배양관이 서른 넘게 벽을 따라 늘어섰고 덜 찬 것도 있다',tk.length>=30&&tk.filter(q=>back(4,q)).length>=tk.length*.7&&new Set(tk.map(q=>q.k.slice(0,8))).size===2,tk.length);
 ok('공장: 촉수를 옮겨 심는 줄과 매달린 뼈대가 셋 넘게',gl.length>=3&&P(4,/^s6_skeleton/).length>=3,[gl.length,P(4,/^s6_skeleton/).length]);
 ok('공장: 자석 크레인마다 그 밑에 강관 다발이 있다',mg.length>=1&&mg.every(m=>sb.some(q=>far(q,m)<=1)),[mg,sb]);
 ok('공장: 응답한 운반차와 접속을 거부한 포탑(붉은 빛)이 모두 있다',P(4,/^s6_crosscart/).length>=1&&P(4,/^s6_turret2/).length>=1&&P(4,/^s6_turret2/).every(q=>light(4,q,2.4,red)));
 ok('공장: 녹색 양수가 바닥에 새었다',decal(4,/greenpool/).length>=4);
 ok('공장: 방의 열에 여덟 넘게 볼거리가 있다',rs.length>=rooms(4).length*.8,[rs.length,rooms(4).length]);}
// ---- 3 북부 방어선 -------------------------------------------------------------------------------------
{const h0=P(3,/^s6_howitzer0/),h1=P(3,/^s6_howitzer1/),dr=P(3,/^s6_skydrone/),si=P(3,/^s6_siren/),L=q=>q.y>q.x;
 ok('방어선: 자주포는 네 문, 왼쪽 둘은 내게 응답하고 오른쪽 둘은 돌아섰다',h0.length===2&&h1.length===2&&h0.every(L)&&h1.every(q=>!L(q)&&light(3,q,2.8,red)),[h0,h1]);
 ok('방어선: 드론이 여섯 편대를 이뤄 떠 있다',dr.length===6&&dr.every(q=>q.o.up>=100),dr);
 ok('방어선: 사이렌이 둘 넘게 붉게 울린다',si.length>=2&&si.every(q=>light(3,q,1.6,red)),si);
 ok('방어선: 모래주머니와 무너진 엄폐물이 전선을 이룬다',P(3,/^s6_sandbag/).length>=3&&P(3,/^s6_cover/).length>=4);
 ok('방어선: 포격 구덩이와 궤도 자국, 음파 고리가 바닥에 남았다',decal(3,/crater/).length>=4&&decal(3,/tracks/).length>=2&&decal(3,/sonicring/).length>=1);}
// ---- 2 대기실 -----------------------------------------------------------------------------------------
{const hs=P(2,/^s6_herseat/),vd=P(2,/^s6_vestdrop/),td=P(2,/^s6_tripledoor/),co=P(2,/^s6_cooler/),sc=P(2,/^s6_salinecart/),en=W.layoutOf(ID(2)).entry;
 ok('대기실: 그녀의 의자는 하나, 점검 키트에 가장 따뜻한 빛이',hs.length===1&&light(2,hs[0],2,c=>{const[r,g,b]=rgb(c);return r>b*1.5;})&&roomOf(2,{x:hs[0].x,y:hs[0].y+.3})===1,hs);
 ok('대기실: 벗어 놓은 탄띠와 조끼가 그 의자 앞에',vd.length===1&&hs.length===1&&far(vd[0],hs[0])<=4.5&&vd[0].y>hs[0].y,vd);
 ok('대기실: 세 겹 격벽은 들어온 자리에',td.length===1&&far(td[0],en)<=7&&back(2,td[0]),td);
 ok('대기실: 식염수 수레와 침대는 의료 지원반 방에',sc.length===1&&roomOf(2,sc[0])===2&&P(2,/^s6_cot/).some(q=>roomOf(2,{x:q.x+.4,y:q.y})===2),sc);
 ok('대기실: 냉각기는 서버실에 셋 넘게, 다른 방에는 없다',co.filter(q=>inRoom(q,rooms(2)[3],.6)).length>=3&&!co.some(q=>inRoom(q,rooms(2)[1],0)||inRoom(q,rooms(2)[2],0)),co);
 ok('대기실: 다른 구역보다 밝고 붉은 조명이 드물다',(Z(2).glow||[]).length>0&&(Z(2).glow||[]).filter(g=>red(g[4])).length<=1);}
// ---- 1 무너지는 상가 ------------------------------------------------------------------------------------
{const sh=P(1,/^s6_shop/),hc=P(1,/^s6_halfcolumn/),rt=P(1,/^s6_roofturret/),he=P(1,/^s6_helm/),gp=P(1,/^s6_gaspipe/),st=rooms(1)[0],row=sh.filter(q=>/_n$/.test(q.k)&&Math.abs(q.y-st.y)<=1.6).sort((a,b)=>a.x-b.x);
 ok('상가: 가게가 열 넘게 거리 뒷벽에 잇달아, 이웃한 두 집은 서로 다르다',row.length>=10&&row.every((q,i)=>!i||q.x-row[i-1].x>4.5||q.k!==row[i-1].k),row.map(q=>[q.k,q.x]));
 ok('상가: 하늘을 막은 원반 그림자가 거리 절반을 덮는다',decal(1,/discshadow/).some(d=>d[3]-d[1]>=36));
 ok('상가: 속살이 드러난 기둥이 셋 넘게',hc.length>=3);
 ok('상가: 옥상에서 떨어진 포탑은 하나, 아직 눈이 켜져 있다',rt.length===1&&light(1,rt[0],2.6,cyan),rt);
 ok('상가: 깨진 유리관 투구는 쏟아진 녹색 배양액 위에',he.length>=2&&he.every(q=>decal(1,/greenpool/).some(d=>far(mid(d),q)<=1)),he);
 ok('상가: 가스 배관은 담벼락 뒤 마당에, 그을린 자국과 함께',gp.length===1&&roomOf(1,{x:gp[0].x,y:gp[0].y+.4})>0&&decal(1,/scorch/).some(d=>far(mid(d),gp[0])<=4),gp);
 ok('상가: 음파의 물결이 바닥에 남았다',decal(1,/sonicring/).length>=1);}
console.log(bad?'R1629 '+bad+'/'+n+' 실패':'R1629 '+n+'/'+n+' 통과');process.exit(bad?1:0);

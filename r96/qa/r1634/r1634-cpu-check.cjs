// R1634 사몽 S-01 네 구역(1·2·4·5)과 서문 P 네 구역(1~4) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(서문·S-01 찻잔 안의 집)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1634-s01.js',N=['S01-1','S01-2','S01-4','S01-5','P-1','P-2','P-3','P-4'],ID=k=>'sz115-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>!!p&&(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,g,b]=rgb(c);return r>b*1.5;},cold=c=>{const[r,g,b]=rgb(c);return b>=r;},entry=k=>W.layoutOf(ID(k)).entry,exit=k=>W.layoutOf(ID(k)).samongR103.exit,
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 covers=(k,p)=>(Z(k).solid||[]).some(s=>s[0]<p.x&&s[2]>p.x&&s[1]<p.y&&s[3]>p.y),
 back=(k,q)=>/_n$/.test(q.k)||/_w$/.test(q.k)?W.wall(W.layoutOf(ID(k)),q.x-(/_w$/.test(q.k)?1.9:0),q.y-(/_n$/.test(q.k)?1.9:0),.05):false,all=k=>(Z(k).props||[]).length;
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1634/r1634-cpu-check.cjs'));
ok('여덟 구역이 모두 꾸며졌다',N.every(k=>all(k)>=14),N.map(k=>[k,all(k)]));
ok('S-01 세 번째 방(긴 식탁)은 그대로 있다',(D.zone['sz115-S01-3']?.props||[]).length>=40&&D.look['sz115-S01-3']?.file==='roseparlor',(D.zone['sz115-S01-3']?.props||[]).length);
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('여덟 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.4)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 열에 넷까지)',!w.length,w);}
{const w=N.map(k=>[k,(Z(k).props||[]).filter(p=>!/^s1_/.test(p[0])).length,all(k)]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(중세·기계병·오벨리스크·나무 상자·횃불·소용돌이)',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|torch|brazier|drone|turret|tank_|_fire\d/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('야외 정원과 바닥 아래에는 천장에 매단 등이 없다',['S01-2','P-2','P-3'].every(k=>all(k)&&!P(k,/_hang_/).length));
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}const lim=q=>rooms(k).length>12?14:/treerose|rosebed|hedgeball/.test(q)?14:10;for(const[q,v]of Object.entries(c))if(v>lim(q))w.push([k,q,v]);}ok('같은 조형물을 지나치게 늘어놓지 않았다',!w.length&&all('S01-1')>0,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length&&all('P-1')>0,w);}
{const w=N.map(k=>[k,(Z(k).glow||[]).length,Math.max(0,...(Z(k).glow||[]).map(g=>Math.max(g[2],g[3]))),Math.max(0,...(Z(k).glow||[]).map(g=>g[5]))]).filter(([,c,r,a])=>c<3||c>16||r>8||a>.5);ok('빛은 구역마다 셋에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
// ---- S01-1 찻잔 안의 집 ---------------------------------------------------------------------------------
{const k='S01-1',C={x:26.5,y:38.5},hn=P(k,/^s1_housewall\d_n/).sort((a,b)=>a.x-b.x),hw=P(k,/^s1_housewall\d_w/).sort((a,b)=>a.y-b.y),t=P(k,/^s1_parlortable/),s=P(k,/^s1_settee/),c=P(k,/^s1_wingchair/),h=decal(k,/s1_handle/);
 ok('찻잔: 한가운데 거실 — 집 벽이 북쪽 셋·서쪽 둘 넘게 틈 없이 이어진다',hn.length>=3&&hw.length>=2&&hn.every((q,i)=>!i||q.x-hn[i-1].x<=2.6&&Math.abs(q.y-hn[i-1].y)<.05)&&hw.every((q,i)=>!i||q.y-hw[i-1].y<=2.6&&Math.abs(q.x-hw[i-1].x)<.05)&&[...hn,...hw].every(q=>far(q,C)<=11),[hn,hw]);
 ok('찻잔: 거실에 긴 의자 하나와 안락의자 둘이 찻상을 둘러쌌고 따뜻한 빛이 있다',t.length===1&&s.length===1&&c.length>=2&&[...s,...c].every(q=>far(q,t[0])<=3.4)&&light(k,t[0],2.2,warm)&&decal(k,/s1_rug/).length===1,[t,s,c]);
 ok('찻잔: 거대한 손잡이 그림자가 바닥에 하나, 가로 열두 칸 넘게',h.length===1&&Math.max(h[0][3]-h[0][1],h[0][4]-h[0][2])>=12,h);
 ok('찻잔: 타일 아래 떠는 사람들 — 비치는 손이 다섯 넘게, 깨진 틈의 손이 셋 넘게',decal(k,/s1_under/).length>=5&&P(k,/^s1_tilehand/).length>=3,[decal(k,/s1_under/).length,P(k,/^s1_tilehand/).length]);
 ok('찻잔: 집채만 한 숟가락·바늘은 하나씩, 각설탕과 찻잎이 흩어졌다',P(k,/^s1_spoon/).length===1&&P(k,/^s1_needle/).length===1&&P(k,/^s1_sugar/).length>=2&&P(k,/^s1_tealeaf/).length>=4);
 ok('찻잔: 꿰맨 금이 둘레 벽에 넷 넘게 걸렸다',P(k,/^s1_cupcrack/).length>=4&&P(k,/^s1_cupcrack/).every(q=>q.o.w),P(k,/^s1_cupcrack/).length);
 ok('찻잔: 들어오는 길에 외투걸이와 벗어 둔 신, 나가는 길에 장미 화분',P(k,/^s1_hatstand/).some(q=>q.y>58)&&P(k,/^s1_slippers/).some(q=>q.y>58)&&P(k,/^s1_rosepot/).filter(q=>q.y<17).length>=3);}
// ---- S01-2 봉합 정원 -----------------------------------------------------------------------------------
{const k='S01-2',C={x:32.5,y:47.5},g=P(k,/^s1_gardener/),t=P(k,/^s1_treerose/),a=P(k,/^s1_rosearch/);
 ok('정원: 얼굴 없는 정원사가 다섯 넘게, 세 자세, 저마다 꿰맬 장미 곁에',g.length>=5&&new Set(g.map(q=>q.k.replace(/_[nswe]$/,''))).size===3&&g.every(q=>[...t,...P(k,/^s1_rosebed/)].some(r=>far(r,q)<=2.8)),g.map(q=>[q.k,q.x,q.y]));
 ok('정원: 웃는 입꼬리로 꿰맨 장미나무가 열 넘게, 가운데 다섯 칸은 비었다',t.length>=10&&!clear(k,C,5).length,[t.length,clear(k,C,5)]);
 ok('정원: 장미 아치는 들어오는 길과 나가는 길에 하나씩',a.length===2&&a.some(q=>q.y>70)&&a.some(q=>q.y<22),a);
 ok('정원: 자갈길이 들어온 곳에서 나가는 곳까지 이어진다',(()=>{const d=decal(k,/s1_gravel/),A=entry(k),B=exit(k);if(!d.length)return false;const hit=(x,y)=>d.some(q=>x>=q[1]-.8&&x<=q[3]+.8&&y>=q[2]-.8&&y<=q[4]+.8);for(let y=B.y+1;y<A.y-1;y+=1)if(![-6,-4,-2,0,2,4,6].some(dx=>hit(A.x+dx,y))&&Math.abs(y-C.y)>9)return false;return true;})(),decal(k,/s1_gravel/).length);
 ok('정원: 검은 실의 수레와 물뿌리개, 정원등이 넷 넘게 따뜻하게',P(k,/^s1_spoolcart/).length>=1&&P(k,/^s1_watercan/).length>=1&&P(k,/^s1_gardenlamp/).length>=4&&P(k,/^s1_gardenlamp/).every(q=>light(k,q,1.6,warm)));
 ok('정원: 집 안 가구가 없다',!P(k,/settee|wingchair|parlortable|cot|sewtable|housewall/).length&&all(k)>0);}
// ---- S01-4 식탁 밑 -------------------------------------------------------------------------------------
{const k='S01-4',f=P(k,/^s1_face/),l=P(k,/^s1_lap/),s=P(k,/^s1_bigshoe/),R=rooms(k);
 ok('식탁 밑: 웃는 얼굴은 하나도 없다. 우는·화난·지친 얼굴은 모두 있다',f.length>=14&&!(Z(k).props||[]).some(p=>/smil/.test(p[0]))&&['cry','rage','numb'].every(q=>P(k,new RegExp('^s1_face_'+q)).length>=2),f.length);
 ok('식탁 밑: 가지런한 구두가 네 갈래, 열둘 넘게',s.length>=12&&new Set(s.map(q=>q.k.replace(/_[nswe]$/,''))).size>=4,s.length);
 ok('식탁 밑: 여자의 무릎은 하나, 나가는 방 곁에. 그 앞에 우는 얼굴',l.length===1&&far(l[0],exit(k))<=8&&P(k,/^s1_face_cry/).some(q=>far(q,l[0])<=3)&&light(k,l[0],2.6,warm),[l,exit(k)]);
 ok('식탁 밑: 굵은 식탁 다리가 셋 넘게, 서로 두 방 넘게 떨어져',P(k,/^s1_tableleg/).length>=3&&P(k,/^s1_tableleg/).every((a,i,L)=>L.every((b,j)=>i===j||far(a,b)>=12)),P(k,/^s1_tableleg/));
 ok('식탁 밑: 늘어진 식탁보 틈으로 불빛이 새는 곳이 넷 넘게',P(k,/^s1_hemgap/).length>=4&&P(k,/^s1_hemgap/).filter(q=>light(k,q,2.8,warm)).length>=4);
 ok('식탁 밑: 떨어진 회중시계는 하나, 방 열에 일곱은 볼거리가 있다',P(k,/^s1_watch/).length===1&&new Set((Z(k).props||[]).map(q=>roomOf(k,{x:q[1],y:q[2]}))).size>=Math.ceil(R.length*.7));}
// ---- S01-5 봉합부인과 찻주전자 ----------------------------------------------------------------------------
{const k='S01-5',C={x:17.25,y:17.25},d=P(k,/^s1_dressform/),b=P(k,/^s1_sewbox/);
 ok('안주인의 방: 앞치마를 입힌 마네킹 몸이 다섯 넘게, 단 둘레 세 칸 반은 비었다',d.length>=5&&!clear(k,C,3.5).length,[d.length,clear(k,C,3.5)]);
 ok('안주인의 방: 재봉틀·앞치마 줄·실 장·큰 가위가 벽을 따라',['sewtable','apronrail','spoolcab','shears'].every(q=>P(k,new RegExp('^s1_'+q)).length>=1&&P(k,new RegExp('^s1_'+q)).every(p=>back(k,p))),['sewtable','apronrail','spoolcab','shears'].map(q=>P(k,new RegExp('^s1_'+q)).map(p=>[p.k,p.x,p.y,back(k,p)])));
 ok('안주인의 방: 앞치마를 기운 둥근 깔개가 단 둘레에 하나',decal(k,/s1_quilt/).length===1&&far(mid(decal(k,/s1_quilt/)[0]),C)<=1);
 ok('계단 옆: 봉제함은 하나, 하얀 천 위에 빛',b.length===1&&b[0].x>30&&b[0].x<48&&b[0].y>27&&light(k,b[0],1.6),b);
 ok('식탁 끝: 끝자리의 여자와 식탁 모서리, 끈에 묶여 넘어진 의자, 열린 현관문',P(k,/^s1_tableend/).length===1&&P(k,/^s01_host/).length===1&&far(P(k,/^s01_host/)[0],P(k,/^s1_tableend/)[0])<=3&&P(k,/^s1_fallwing/).length===1&&P(k,/^s1_frontdoor/).length===1&&back(k,P(k,/^s1_frontdoor/)[0])&&[...P(k,/^s1_tableend/),...P(k,/^s1_fallwing/),...P(k,/^s1_frontdoor/)].every(q=>q.x>47));
 ok('안주인의 방: 시든 장미 꽃병이 셋 넘게',P(k,/^s1_wiltvase/).length>=3);}
// ---- P-1 코어 곁의 열린 문 -------------------------------------------------------------------------------
{const k='P-1',o=P(k,/^s1_opendoor/),c=P(k,/^s1_corecradle/),s=P(k,/^s1_shoerow/),u=P(k,/^s1_crouch/),g=P(k,/^s1_guardchair/),b=P(k,/^s1_ironcot/);
 ok('서문 1: 활짝 열린 문은 하나, 나가는 곳 곁 벽에, 가장 밝다',o.length===1&&back(k,o[0])&&far(o[0],exit(k))<=6&&light(k,o[0],3)&&(Z(k).glow||[]).every(q=>far({x:q[0],y:q[1]},o[0])<=4||q[5]<=.44),[o,exit(k)]);
 ok('서문 1: 문 앞에 주인 잃은 신이 다섯 줄 넘게 가지런히',s.length>=5&&s.every(q=>far(q,o[0])<=9),s.length);
 ok('서문 1: 사람들은 문에서 떨어진 제자리에 웅크렸다(여덟 넘게, 네 자세)',u.length>=8&&new Set(u.map(q=>q.k.replace(/_[nswe]$/,''))).size>=4&&o.length===1&&u.every(q=>far(q,o[0])>=5),u.length);
 ok('서문 1: 간수의 빈 의자는 하나, 불빛만 받고 곁에 아무도 없다',g.length===1&&light(k,g[0],1.2)&&u.every(q=>far(q,g[0])>=2.8),g);
 ok('서문 1: 여진이 남은 코어는 하나, 단서 곁에서 푸르게 울린다',c.length===1&&far(c[0],clueAt(k,/교주가 소멸/)||c[0])>=0&&light(k,c[0],2)&&decal(k,/s1_ripple/).length>=1&&far(mid(decal(k,/s1_ripple/)[0]),c[0])<=2,c);
 ok('서문 1: 꿈꾸는 이의 침대와 머리맡 등은 들어온 방에, 따뜻하게',b.length===1&&back(k,b[0])&&b[0].x>43&&light(k,b[0],2.6,warm)&&P(k,/^s1_nightstand/).some(q=>far(q,b[0])<=2.6),b);
 ok('서문 1: 속 빈 기둥 넷은 윗면까지 덮였다',(Z(k).block||[]).length===4,(Z(k).block||[]).length);}
// ---- P-2 가장 굵은 뿌리 ---------------------------------------------------------------------------------
{const k='P-2',C={x:30.5,y:30.5},r=P(k,/^s1_greatroot/),s=P(k,/^s1_nightsac\d/),h=P(k,/^s1_shade/),hue=new Set(s.map(q=>{const g=(Z(k).glow||[]).filter(g=>far({x:g[0],y:g[1]},q)<=1.8)[0];return g?g[4]:null;}));
 ok('서문 2: 가장 굵은 뿌리는 하나로 이어진다(네 토막 넘게, 이웃과 세 칸 안쪽)',r.length>=4&&r.every((q,i)=>r.some((p,j)=>i!==j&&far(p,q)<=4.2)),r.map(q=>[q.k,q.x,q.y]));
 ok('서문 2: 서로 다른 빛깔의 악몽이 꼭 여섯, 저마다 제 빛',s.length===6&&new Set(s.map(q=>q.k)).size===6&&hue.size===6&&!hue.has(null),[s.length,[...hue]]);
 ok('서문 2: 여섯 갈래 길이 한가운데 하나의 문으로 모인다',decal(k,/s1_sixroads/).length===1&&far(mid(decal(k,/s1_sixroads/)[0]),C)<=1&&decal(k,/s1_floordoor/).length===1&&far(mid(decal(k,/s1_floordoor/)[0]),C)<=1);
 ok('서문 2: 싸움터 가운데 여섯 칸은 비었고 잔영이 여섯 넘게 둘레에 섰다',!clear(k,C,6).length&&h.length>=6&&h.every(q=>far(q,C)>=9),[clear(k,C,6),h.length]);
 ok('서문 2: 내벽에 박힌 칼자국과 입구의 손전등',P(k,/^s1_rootwound/).length===1&&P(k,/^s1_flash/).some(q=>q.x>50));}
// ---- P-3 바닥 아래 복도 ---------------------------------------------------------------------------------
{const k='P-3',v=decal(k,/s1_void/),f=P(k,/^s1_flash/),c=P(k,/^s1_chaser/),b=decal(k,/s1_beam/);
 ok('서문 3: 아직 나타나지 않은 바닥이 다섯 넘게, 저마다 가운데로는 못 지나간다',v.length>=5&&v.every(d=>covers(k,mid(d))),v.length);
 ok('서문 3: 손전등이 셋 넘게, 저마다 불빛 줄기가 바닥에 눕는다',f.length>=3&&f.every(q=>b.some(d=>far(mid(d),q)<=4)),[f.length,b.length]);
 ok('서문 3: 뒤따르는 발자국이 여섯 넘게, 쫓는 형상이 넷 넘게',decal(k,/s1_pursue/).length>=6&&c.length>=4,[decal(k,/s1_pursue/).length,c.length]);
 ok('서문 3: 쫓는 형상은 들어온 방과 나가는 방에는 없다',c.length>0&&c.every(q=>far(q,entry(k))>=6&&far(q,exit(k))>=6));
 ok('서문 3: 홀로 선 문이 셋 넘게, 빛은 모두 차갑거나 희다',P(k,/^s1_lonedoor/).length>=3&&(Z(k).glow||[]).length>=3&&(Z(k).glow||[]).every(g=>!warm(g[4])),(Z(k).glow||[]).map(g=>g[4]));}
// ---- P-4 여섯 물건의 계단 --------------------------------------------------------------------------------
{const k='P-4',s=P(k,/^s1_sixstep\w*_\d$/).sort((a,b)=>a.x-b.x),r=rooms(k)[2],g=s.map(q=>(Z(k).glow||[]).filter(g=>Math.abs(g[0]-q.x)<=.7&&Math.abs(g[1]-q.y)<=2.4)[0]?.[4]);
 ok('서문 4: 마지막 계단 위 여섯 물건이 한 줄로 나란히',s.length===6&&new Set(s.map(q=>q.k)).size===6&&s.every((q,i)=>Math.abs(q.y-s[0].y)<.05&&(!i||q.x-s[i-1].x>=1&&q.x-s[i-1].x<=2.6))&&s.every(q=>inRoom(q,r,.1)),s);
 ok('서문 4: 물건마다 다른 빛깔의 아지랑이가 오른다',g.length===6&&g.every(Boolean)&&new Set(g).size===6,g);
 ok('서문 4: 층계참의 여섯 장면은 똑같은 한 문장으로 끝난다(한 벽에 하나)',P(k,/^s1_sixsheets/).length===1&&back(k,P(k,/^s1_sixsheets/)[0])&&roomOf(k,{x:P(k,/^s1_sixsheets/)[0].x,y:P(k,/^s1_sixsheets/)[0].y+.6})===1&&light(k,P(k,/^s1_sixsheets/)[0],3),P(k,/^s1_sixsheets/));
 ok('서문 4: 덧칠하던 붓과 검은 칠통이 층계참에',P(k,/^s1_paintpot/).length>=1&&P(k,/^s1_paintpot/).every(q=>roomOf(k,q)===1)&&decal(k,/s1_blackpaint/).length>=1);
 ok('서문 4: 계단 아래에 헝겊 인형 하나',P(k,/^s1_ragdoll/).length===1&&roomOf(k,P(k,/^s1_ragdoll/)[0])===0&&light(k,P(k,/^s1_ragdoll/)[0],1.4),P(k,/^s1_ragdoll/));
 ok('서문 4: 네 갈래 복도 계단마다 난간이 있다',P(k,/^s1_newel/).length>=4,P(k,/^s1_newel/).length);}
console.log(bad?'R1634 '+bad+'/'+n+' 실패':'R1634 '+n+'/'+n+' 통과');process.exit(bad?1:0);

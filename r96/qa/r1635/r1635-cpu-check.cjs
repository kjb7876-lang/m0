// R1635 사몽역행 R-02 여섯 구역(RB-1~6)과 그 장의 광장(RB-B)·코어 길(RB-D)·호위 길(RB-G) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(R-02 두 의자와 세 컵)에 적힌 장면이 그 구역에 실제로 있는가'와
//  '맘몬 본편(ep1b06)은 건드리지 않았는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1635-rb.js',N=['1','2','3','4','5','6','B','D','G'],ID=k=>(/\d/.test(k)?'sz115-RB-':k==='G'?'sz173-RB-':'sz162-RB-')+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>!!p&&(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,g,b]=rgb(c);return r>b*1.5;},cold=c=>{const[r,g,b]=rgb(c);return b>=r;},entry=k=>W.layoutOf(ID(k)).entry,exit=k=>W.layoutOf(ID(k)).samongR103.exit,
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),all=k=>(Z(k).props||[]).length,base=q=>q.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,'');
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS.length);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1635/r1635-cpu-check.cjs'));
// ---- 회귀: 본편 맘몬 지역 ------------------------------------------------------------------------
{const own=Object.keys(D.zone).concat(Object.keys(D.look)).filter(k=>/^ep1b06/.test(k));ok('회귀: 본편 맘몬 지역(ep1b06·ep1b06b)은 이 묶음이 꾸미지 않는다',PACKS.includes(FILE)&&!own.length,own);}
ok('회귀: 맘몬의 금고(RC-5)는 제 그림 그대로',!!D.zone['sz115-RC-5']&&D.zone['sz115-RC-5'].props.length>=14&&!D.zone['sz115-RC-5'].props.some(p=>/^rb_/.test(p[0])));
ok('경계: R-02 의 구역은 아홉이 모두 제 그림을 갖고, 빠진 곳도 남는 곳도 없다',(()=>{const want=[...W.zones.keys()].filter(i=>/-RB-/.test(i)).sort(),got=Object.keys(D.zone).filter(i=>/-RB-/.test(i)).sort();return want.length===9&&JSON.stringify(want)===JSON.stringify(got);})(),Object.keys(D.zone).filter(i=>/-RB-/.test(i)));
// ---- 아홉 구역 공통 ---------------------------------------------------------------------------------
ok('아홉 구역이 모두 꾸며졌다',N.every(k=>all(k)>=14),N.map(k=>[k,all(k)]));
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('아홉 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.3)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 열에 셋까지)',!w.length,w);}
{const w=N.map(k=>[k,(Z(k).props||[]).filter(p=>!/^rb_/.test(p[0])).length,all(k)]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(악마 나무·우물·오벨리스크·나무 상자·포탑·정육 갈고리)',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|drone|turret|tank_|meathook|fountain/).length&&(Z(k).hide||[]).includes('r117:scene')));
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}const lim=/^[BDG2]$/.test(k)?9:7;for(const[q,v]of Object.entries(c))if(v>(/darkwin/.test(q)?8:lim))w.push([k,q,v]);}ok('같은 그림을 한 구역에 되풀이하지 않는다(일곱까지, 넓은 터는 아홉까지, 창은 두 그림에 여덟씩)',!w.length&&all('1')>0,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length&&all('1')>0,w);}
{const w=N.map(k=>[k,(Z(k).glow||[]).length,Math.max(0,...(Z(k).glow||[]).map(g=>Math.max(g[2],g[3]))),Math.max(0,...(Z(k).glow||[]).map(g=>g[5]))]).filter(([,c,r,a])=>c<3||c>16||r>8||a>.5);ok('빛은 구역마다 셋에서 열여섯까지, 반지름 8칸·세기 .5 까지',!w.length,w);}
ok('불꽃은 불탄 방이 있는 구역에만 있다',N.every(k=>all(k))&&N.filter(k=>P(k,/_fire\d/).length).every(k=>k==='5')&&P('5',/_fire\d/).length>=3,N.filter(k=>P(k,/_fire\d/).length));
// ---- RB-1 두 의자와 세 컵의 대합실 --------------------------------------------------------------------------
{const k='1',ch=P(k,/^rb_oldchair/),t=P(k,/^rb_cuptable/),c=P(k,/^rb_cradle_/),m=P(k,/^rb_medkit/),h=rooms(k)[0];
 ok('대합실: 낡은 의자는 딱 둘, 나란히 앉아 있다',ch.length===2&&far(ch[0],ch[1])<=2.2&&ch.every(q=>inRoom(q,h,0)),ch);
 ok('대합실: 세 컵이 놓인 탁자는 하나, 두 의자 곁에. 의자는 끝내 둘뿐이다',t.length===1&&ch.every(q=>far(q,t[0])<=3.6)&&light(k,t[0],2),t);
 ok('대합실: 두 의자 옆에 외골격 거치대와 구급 가방',c.length===1&&m.length===1&&far(c[0],ch[0])<=5.5&&far(m[0],c[0])<=2.6,[c,m]);
 ok('대합실: 녹아내린 학교 시계 하나, 그 물감이 핏줄처럼 바닥을 흘러 선로에 닿는다',P(k,/^rb_meltschool/).length===1&&decal(k,/rb_veins/).length>=2&&P(k,/^rb_railhand/).length===1&&P(k,/^rb_rail_/).length>=2);
 ok('대합실: 열차를 놓친 사람들의 젖은 발자국',decal(k,/rb_wetfeet/).length>=3,decal(k,/rb_wetfeet/).length);
 ok('대합실: 나가는 곳에 물감으로 그린 성문이 열려 있다',P(k,/^rb_paintgate/).length===1&&far(P(k,/^rb_paintgate/)[0],exit(k))<=5,exit(k));
 ok('매표소: 표 파는 창구는 들어온 방에, 노선도와 역 안내판이 있다',P(k,/^rb_ticketwin/).length===1&&inRoom(P(k,/^rb_ticketwin/)[0],rooms(k)[1],1)&&P(k,/^rb_routemap/).length>=1&&P(k,/^rb_stnsign/).length>=1);}
// ---- RB-2 성문과 군단 ------------------------------------------------------------------------------------
{const k='2',C={x:32.5,y:32.5},s=P(k,/^rb_soldier/),ch=P(k,/^rb_oldchair/),t=P(k,/^rb_castletable/),g=P(k,/^rb_keepgate/);
 ok('성문: 두 푯말이 걸린 내성 문이 나가는 곳에 하나, 기사 둘이 양쪽에서 연다',g.length===1&&far(g[0],exit(k))<=5&&P(k,/^rg_knight/).length===2&&P(k,/^rg_knight/).every(q=>far(q,g[0])<=5),g);
 ok('성문: 얼굴 없는 기계 군단이 열여섯 넘게, 세 모습, 두 의자 앞에서 멈춰 섰다',s.length>=16&&new Set(s.map(q=>q.k.replace(/_[nswe]$/,''))).size===3&&s.every(q=>far(q,C)>=8),s.length);
 ok('성문: 두 의자는 서로 멀리 밀려나 있고, 그 사이로 성문까지 곧은 길이 비었다',ch.length===2&&far(ch[0],ch[1])>=6&&ch[0].x<exit(k).x!==ch[1].x<exit(k).x&&(()=>{for(let y=exit(k).y+1;y<C.y+6;y+=1)if(clear(k,{x:exit(k).x+(C.x-exit(k).x)*(y-5)/28,y},1.1).length)return false;return true;})(),ch);
 ok('성문: 성의 소박한 탁자에 세 번째 컵이 놓였다',t.length===1&&light(k,t[0],2,warm),t);
 ok('성문: 녹아 늘어진 시계가 셋 넘게, 칼집을 휘감은 검은 물감 촉수 하나',P(k,/^rb_(drapeclock|waxclock)/).length>=3&&P(k,/^rb_tentacle/).length===1&&decal(k,/rb_spillsign/).length>=1);
 ok('성문: 싸움터 가운데 일곱 칸은 비었다',s.length>0&&!clear(k,C,7).length,clear(k,C,7));}
// ---- RB-3 성벽 너머와 그림 벽 -----------------------------------------------------------------------------
{const k='3',d=P(k,/^rb_darkwin/),l=P(k,/^rb_litwin/),g=P(k,/^rb_goldpaint/),s=P(k,/^rb_snowglass/);
 ok('그림 벽: 검은 창이 꼭 열셋, 노란 불이 켜진 창이 하나 — 모두 열넷',d.length===13&&l.length===1&&light(k,l[0],3,warm)&&[...d,...l].every(q=>q.o.w==='n'&&Math.abs(q.y-16)<.4),[d.length,l.length]);
 ok('그림 벽: 금빛 액자의 행복한 거실은 하나, 물감이 바닥으로 흘러내린다',g.length===1&&decal(k,/rb_framedrip/).length===1&&far(mid(decal(k,/rb_framedrip/)[0]),g[0])<=4&&light(k,g[0],3.4,warm),g);
 ok('그림 벽: 거치대의 구급함과 빈 약병, 그 곁에 빛',P(k,/^rb_cradlemed/).length===1&&light(k,P(k,/^rb_cradlemed/)[0],2.4));
 ok('그림 벽: 걷힌 장막 뒤에 빈 의자 둘',P(k,/^rb_drapery/).length>=1&&P(k,/^rb_oldchair/).length===2&&P(k,/^rb_oldchair/).every(q=>far(q,P(k,/^rb_drapery/)[0])<=5),P(k,/^rb_oldchair/));
 ok('그림 벽: 모퉁이에 눈 쌓인 잔 하나, 푸른 불꽃',s.length===1&&far(s[0],exit(k))<=8&&light(k,s[0],1.6,cold)&&decal(k,/rb_snowpatch/).length>=1,s);}
// ---- RB-4 화형식당 ----------------------------------------------------------------------------------------
{const k='4',f=P(k,/^rb_feast/).sort((a,b)=>a.x-b.x),o=P(k,/^rb_officer/),h=rooms(k)[0];
 ok('화형식당: 긴 식탁이 한 줄로 이어진다(네 토막 넘게)',f.length>=4&&f.every((q,i)=>!i||Math.abs(q.y-f[0].y)<.05&&q.x-f[i-1].x<=3.1)&&f.every(q=>inRoom(q,h,0)),f.map(q=>[q.x,q.y]));
 ok('화형식당: 냅킨을 두르고 붉은 끈에 묶인 장교 손님이 여섯 넘게, 식탁 양쪽에',o.length>=6&&o.some(q=>q.y<f[0]?.y)&&o.some(q=>q.y>f[0]?.y)&&o.every(q=>f.some(t=>far(q,t)<=2.6)),o.length);
 ok('화형식당: 단두대처럼 떨어진 거대한 식칼은 하나, 식탁에',P(k,/^rb_fallcleaver/).length===1&&f.length>0&&f.some(q=>far(q,P(k,/^rb_fallcleaver/)[0])<=3.4));
 ok('화형식당: 열린 술집 문으로 눈보라가 들고 종이 조각이 날려 나간다',P(k,/^rb_snowdoor/).length===1&&decal(k,/rb_snowblown/).length>=1&&decal(k,/rb_scraps/).length>=2&&light(k,P(k,/^rb_snowdoor/)[0],3.4,cold));
 ok('화형식당: 타일 위에서 푸른 불꽃으로 타는 눈송이가 넷 넘게',P(k,/^rb_blueflake/).length>=4&&P(k,/^rb_blueflake/).some(q=>light(k,q,1.8,cold)),P(k,/^rb_blueflake/).length);
 ok('주방 문: 호텔 주방 화구·배식대·개수대와 청소부의 손수레',['range','passshelf','sink','cleancart'].every(q=>P(k,new RegExp('^rb_'+q)).some(p=>inRoom(p,rooms(k)[1],1))),['range','passshelf','sink','cleancart'].map(q=>P(k,new RegExp('^rb_'+q)).length));}
// ---- RB-5 방화문 두 화재 -----------------------------------------------------------------------------------
{const k='5',R=rooms(k),bd=P(k,/^rb_burndoor/),sd=P(k,/^rb_smokedoor/);
 ok('두 화재: 같은 복도에 불타는 관사로 열린 문과 검은 연기의 7층으로 열린 문',bd.length>=1&&sd.length>=1&&light(k,bd[0],3,warm)&&light(k,sd[0],3.4),[bd,sd]);
 ok('두 화재: 객실 문이 넷 넘게, 비상등 아래',P(k,/^rb_roomdoor/).length>=4&&P(k,/^rb_extcab/).length>=1);
 ok('두 화재: 불은 관사의 방에서만 탄다. 그 방에 불탄 소파와 책상',P(k,/_fire\d/).length>=3&&P(k,/_fire\d/).every(q=>inRoom(q,R.find(r=>P(k,/^rb_burnsofa/).some(s=>inRoom(s,r,.4)))||{x:-9,y:-9,w:0,h:0},.4))&&P(k,/^rb_burnsofa/).length>=1&&P(k,/^rb_burndesk/).length>=1);
 ok('두 화재: 마네의 병실 — 침대 곁으로 끌어당긴 의자와 유리병의 라일락 하나',P(k,/^rb_sickbed/).length===1&&P(k,/^rb_bedchair/).length===1&&P(k,/^rb_lilac/).length===1&&far(P(k,/^rb_bedchair/)[0],P(k,/^rb_sickbed/)[0])<=2.6&&far(P(k,/^rb_lilac/)[0],P(k,/^rb_sickbed/)[0])<=4&&light(k,P(k,/^rb_lilac/)[0],1.8));
 ok('두 화재: 술집의 큰 거울 속에서 움켜쥔 손, 주소 쪽지가 바닥으로 떨어진다',P(k,/^rb_barmirror/).length===1&&decal(k,/rb_addressfall/).length>=1&&far(mid(decal(k,/rb_addressfall/)[0]),P(k,/^rb_barmirror/)[0])<=4);}
// ---- RB-6 거울과 백색 손님 -----------------------------------------------------------------------------------
{const k='6',C={x:17.25,y:17.25},a=P(k,/^rb_mirrora/),b=P(k,/^rb_mirrorb/),g=P(k,/^rb_clapper/);
 ok('거울: 경성의 거울과 호텔의 거울이 나란히 하나씩, 저마다 이름표와 빛',a.length===1&&b.length===1&&far(a[0],b[0])<=3.4&&light(k,a[0],2.6)&&light(k,b[0],2.6),[a,b]);
 ok('거울: 단 둘레 네 칸은 비었다',a.length>0&&!clear(k,C,4).length,clear(k,C,4));
 ok('거울: 거꾸로 자란 관람석이 천장에 셋 넘게, 칼이 이름 위에 매달렸다',P(k,/^rb_hang_tier/).length>=3&&P(k,/^rb_hang_knives/).length>=3&&decal(k,/rb_names/).length>=2);
 ok('거울: 박수 치는 제복의 손님이 여섯 넘게 둘레에',g.length>=6&&g.every(q=>far(q,C)>=7),g.length);
 ok('거울: 굵은 다리의 식탁과 찢긴 장부 식탁보, 다음 이름의 도마',P(k,/^rb_thicktable/).length>=1&&decal(k,/rb_clothtorn/).length>=1&&P(k,/^rb_chopboard/).length===1);
 ok('거울: 닫힘쇠가 부서져 반쯤 걸린 방화문으로 두 불길이 한눈에',P(k,/^rb_jamdoor/).length===1&&light(k,P(k,/^rb_jamdoor/)[0],3,warm));}
// ---- 광장·길 ------------------------------------------------------------------------------------------------
{const k='B',C={x:30.5,y:30.5};
 ok('광장: 환승역 정면이 나가는 곳에 하나, 양옆으로 건물이 이어진다',P(k,/^rb_stnfront/).length===1&&far(P(k,/^rb_stnfront/)[0],exit(k))<=5&&P(k,/^rb_stnwing/).length>=4);
 ok('광장: 바닥 한가운데 녹아내린 커다란 시계, 열 칸 넘게. 그 위는 비었다',decal(k,/rb_plazaclock/).length===1&&decal(k,/rb_plazaclock/)[0][3]-decal(k,/rb_plazaclock/)[0][1]>=10&&far(mid(decal(k,/rb_plazaclock/)[0]),C)<=2&&!clear(k,C,8).length,clear(k,C,8));
 ok('광장: 행선지가 사라진 출발 안내판·승강장 쉼터·공중전화',P(k,/^rb_depboard/).length>=1&&P(k,/^rb_shelter/).length>=2&&P(k,/^rb_phone/).length>=1);
 ok('광장: 가로등이 여섯 넘게, 저마다 빛',P(k,/^rb_plazalamp/).length>=6&&P(k,/^rb_plazalamp/).every(q=>light(k,q,1.6)),P(k,/^rb_plazalamp/).length);}
{const k='D',L=W.layoutOf(ID(k)),core=zone(k).core,cp=core?{x:rooms(k)[core.room]?.x+core.at?.[0],y:rooms(k)[core.room]?.y+core.at?.[1]}:null;
 ok('코어 길: 금빛 액자의 문이 셋 넘게 길가에 섰다',P(k,/^rb_framegate/).length>=3,P(k,/^rb_framegate/).length);
 ok('코어 길: 커다란 붓과 물감통, 그리다 만 빈 화폭',P(k,/^rb_brush/).length>=1&&P(k,/^rb_painttube/).length>=2&&decal(k,/rb_unpainted/).length>=2);
 ok('코어 길: 코어와 들어온 자리 둘레 세 칸은 비었다',all(k)>0&&!clear(k,exit(k),3).length&&!clear(k,entry(k),2).length,[clear(k,exit(k),3),clear(k,entry(k),2)]);}
{const k='G';
 ok('호위 길: 호텔 벽 조각과 경성 골목 조각이 셋 넘게씩 마주 섰다',P(k,/^rb_wallfrag/).length>=3&&P(k,/^rb_shopfrag/).length>=3,[P(k,/^rb_wallfrag/).length,P(k,/^rb_shopfrag/).length]);
 ok('호위 길: 붉은 복도 깔개가 눈밭 위로 이어진다',decal(k,/rb_redcarpet/).length>=3&&decal(k,/rb_snowfield/).length>=3);
 ok('호위 길: 떠나는 곳·닿는 곳 둘레 세 칸은 비었다',all(k)>0&&!clear(k,exit(k),3).length&&!clear(k,{x:59.06,y:59.06},3).length,[clear(k,exit(k),3)]);}
console.log(bad?'R1635 '+bad+'/'+n+' 실패':'R1635 '+n+'/'+n+' 통과');process.exit(bad?1:0);

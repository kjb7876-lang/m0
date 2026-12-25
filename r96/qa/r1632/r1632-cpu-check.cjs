// R1632 사몽 S-03 일곱 구역(검은 고리 → 대련장) 장면 검사 + S-04 심사에서 짚은 곳 되돌림 막기 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-03 무도 학원)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1632-s03.js',N=[1,2,3,4,5,6,7],ID=k=>'sz115-S03-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,ZI=id=>D.zone[id]||{},Z=k=>ZI(ID(k)),
 PI=(id,re)=>(ZI(id).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),P=(k,re)=>PI(ID(k),re),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 glow=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},warm=c=>{const[r,,b]=rgb(c);return r>b*1.4;},cold=c=>{const[r,,b]=rgb(c);return b>r*1.15;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),cells=k=>{const l=W.layoutOf(ID(k)).floorCells;return new Set([...l].map(c=>Array.isArray(c)?c.join():typeof c==='string'?c:c.x+','+c.y));},
 entry=k=>W.layoutOf(ID(k)).entry,exit=k=>W.layoutOf(ID(k)).samongR103.exit,some=(k,re,q=1)=>P(k,re).length>=q;
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1632/r1632-cpu-check.cjs'));
ok('일곱 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('일곱 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(옛 대련장 그림 하나를 돌려쓰지 않는다)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1)&&!mine.includes('sparring')&&!mine.includes('asphalt'),mine);}
{const base=k=>k.replace(/_[nswe]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.5)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 절반까지)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g|s4|s5|s6|s7)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.34);ok('다른 장에서 빌린 물건은 구역마다 셋에 하나를 넘지 않는다(같은 대련장·같은 빗속 골목만 빌린다)',!w.length,w);}
ok('무도 학원과 빗속 거리에 맞지 않는 옛 물건이 없다(우물·고사리·석상·화로·나무 상자·오벨리스크)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|:tree|:well|fern|brazier|obelisk|candle|torch|statue|firebox|_fire\d/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('바깥 거리와 천막 뒤에는 천장 등이 없다',[5,6].every(k=>(Z(k).props||[]).length&&!P(k,/_hang_(gym|dojo|tube)/).length));
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_|chunk/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}const lim=rooms(k).length>12?18:10;for(const[q,v]of Object.entries(c))if(v>lim)w.push([k,q,v]);}ok('같은 조형물을 지나치게 늘어놓지 않았다',!w.length&&(Z(2).props||[]).length>0,w);}
{const w=[];for(const k of N){for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}for(const p of [entry(k),exit(k)])if(p&&Number.isFinite(p.x)&&clear(k,p,.9).length)w.push([k,'문',p]);}ok('단서·들어온 자리·나가는 자리를 막은 물건이 없다',!w.length&&(Z(1).props||[]).length>0,w);}
{const w=[];for(const k of N){const C=cells(k);for(const g of Z(k).glow||[])if(!C.has(Math.floor(g[0])+','+Math.floor(g[1])))w.push([k,g[0],g[1]]);if((Z(k).glow||[]).length>16)w.push([k,'빛',Z(k).glow.length]);}ok('빛 웅덩이는 모두 바닥 위에 있고 구역마다 열여섯까지',!w.length&&(Z(1).glow||[]).length>0,w);}
// ---- 7 검은 고리 --------------------------------------------------------------------------------------
{const D0={x:17.25,y:17.25},r=P(7,/^s3_blackring/),c=P(7,/^s3_fallencurtain/),dr=P(7,/^s3_door16/),st=P(7,/^(s3_shadowstand|rc_gallery)/),ba=P(7,/^s3_bandage/),pc=P(7,/^s3_dobokpiece/);
 ok('검은 고리: 고리는 하나, 북쪽에 서서 단을 내려다보고 붉은 빛이 돈다',r.length===1&&r[0].y<D0.y-6&&Math.abs(r[0].x-D0.x)<=5&&glow(7,r[0],3.4,red),r);
 ok('검은 고리: 무너져 내린 장막과 갈라진 바닥',c.length>=1&&decal(7,/fissure/).length>=1,[c.length]);
 ok('검은 고리: 단 둘레 세 칸 반은 비었다',(Z(7).solid||[]).length>=6&&!clear(7,D0,3.5).length,clear(7,D0,3.5));
 ok('검은 고리: 피로 쓴 16 의 문은 하나, 서쪽 벽에, 붉은 빛',dr.length===1&&dr[0].x<8&&glow(7,dr[0],2.8,red),dr);
 ok('검은 고리: 관람석 맨 뒷줄의 흰 붕대는 하나, 빛 속에',ba.length===1&&st.length>=2&&glow(7,ba[0],1.6),[ba,st.length]);
 ok('검은 고리: 먹빛이 밴 도복 조각은 접힌 채 하나, 막지 않는다',pc.length===1&&!clear(7,pc[0],.05).length&&far(pc[0],D0)<=9,pc);
 ok('검은 고리: 치유사가 달려올 길목에 들것이 기다린다',P(7,/stretcher/).some(q=>q.x>45)&&P(7,/^s3_medscreen/).some(q=>q.x>45));}
// ---- 6 관람석 뒤 천막 ----------------------------------------------------------------------------------
{const l=P(6,/^s3_dobokline/),u=P(6,/^s3_under/),ring=P(6,/^s3_ringpeek/),ge=P(6,/^s3_gearseg/),pu=P(6,/^s3_puppet/),full=rooms(6).filter(r=>(Z(6).props||[]).some(p=>inRoom({x:p[1],y:p[2]},r,.5))).length;
 ok('천막: 줄에 널린 도복이 여덟 줄 넘게, 흰 것과 검게 죽은 것이 섞였다',l.length>=8&&new Set(l.map(q=>q.k.replace(/_[nw]$/,''))).size>=2,l.length);
 ok('천막: 관람석을 받친 쇠뼈대가 여덟 넘게',u.length>=8,u.length);
 ok('천막: 장막 틈으로 맥동하는 고리는 하나, 나가는 방에 붉은 빛',ring.length===1&&far(ring[0],exit(6))<=6&&glow(6,ring[0],3,red),[ring,exit(6)]);
 ok('천막: 고리의 톱니 조각이 길목마다 셋 넘게',ge.length>=3);
 ok('천막: 검은 실에 매여 일으켜진 몸이 둘 넘게 넷까지',pu.length>=2&&pu.length<=4,pu.length);
 ok('천막: 방의 열에 여덟은 볼거리가 있다',full>=rooms(6).length*.78,[full,rooms(6).length]);}
// ---- 5 스물세 해 전 빗속 -------------------------------------------------------------------------------
{const sh=P(5,/^(s3_shop|rc_shutter)/),gl=P(5,/^rc_glasses/),dn=P(5,/^s3_drain/),car=P(5,/^s3_sedan/),bo=P(5,/^s3_booth/),po=P(5,/^rc_upole/),cl=clueAt(5,/서문철은/);
 ok('빗속: 길가 북쪽에 가게 앞면이 여덟 넘게, 이웃한 둘은 다르다',sh.filter(q=>q.y<6).length>=8&&sh.filter(q=>q.y<6).sort((a,b)=>a.x-b.x).every((q,i,a)=>!i||q.k!==a[i-1].k),sh.map(q=>q.k));
 ok('빗속: 깨진 안경은 하나, 서문철이 숨진 마당에 빛 속에',gl.length===1&&far(gl[0],cl)<=5&&glow(5,gl[0],1.2),[gl,cl]);
 ok('빗속: 하수구가 셋 넘게, 저마다 검은 물이 흘러든다',dn.length>=3&&dn.every(q=>decal(5,/s3_blackwater/).some(d=>far(mid(d),q)<=4)),dn.length);
 ok('빗속: 조직의 검은 차 두 대, 전화 상자, 전봇대 넷',car.length===2&&bo.length===1&&glow(5,bo[0],1.6)&&po.length>=4,[car.length,bo.length,po.length]);
 ok('빗속: 물웅덩이가 열 넘게, 네온이 비친 물이 둘 넘게',decal(5,/lotpuddle|s3_neonpool/).length>=10&&decal(5,/s3_neonpool/).length>=2);
 ok('빗속: 떨어뜨린 칼 하나와 뒤집힌 우산',P(5,/^s3_blade/).length===1&&P(5,/^rc_umbrella/).length>=1);
 ok('빗속: 골목 안 마당 셋에 저마다 살림이 있다',[2,4,6].every(i=>P(5,/^(s3|s4)_/).filter(q=>inRoom(q,rooms(5)[i],0)).length>=2),[2,4,6].map(i=>P(5,/./).filter(q=>inRoom(q,rooms(5)[i],0)).length));}
// ---- 4 죽음의 시간 -------------------------------------------------------------------------------------
{const ri=P(4,/^s3_airrift/),ch=P(4,/^s3_chunk/),ho=P(4,/^s3_holewall/),ld=P(4,/^s3_hang_dead/),li=P(4,/^s3_hang_gym/);
 ok('죽음의 시간: 허공의 틈에서 사슬이 셋 넘게 내려온다',ri.length>=3,ri.length);
 ok('죽음의 시간: 멎은 파편이 열여섯 넘게 떠 있고, 높이가 저마다 다르며 길을 막지 않는다',ch.length>=16&&ch.every(q=>q.o.up>=18)&&new Set(ch.map(q=>q.o.up)).size>=8&&ch.every(q=>!(Z(4).solid||[]).some(s=>s[0]<q.x&&s[2]>q.x&&s[1]<q.y&&s[3]>q.y&&s[2]-s[0]<1.2)),ch.length);
 ok('죽음의 시간: 벽에 포격 맞은 듯한 큰 구멍이 셋 넘게',ho.length>=3&&ho.every(q=>q.y<5.4||q.x<5.4),ho);
 ok('죽음의 시간: 천장 등은 절반 넘게 깨졌다',ld.length>=2&&ld.length>li.length&&li.length>=1,[ld.length,li.length]);
 ok('죽음의 시간: 어른 키를 넘는 금이 바닥을 가른다',decal(4,/fissure/).some(d=>Math.max(d[3]-d[1],d[4]-d[2])>=8));
 ok('죽음의 시간: 온몸이 검게 물든 재인은 하나, 제 단서 곁에',P(4,/^s3_fallen3/).length===1&&far(P(4,/^s3_fallen3/)[0],clueAt(4,/재인이 전신이/))<=4.5,P(4,/^s3_fallen/));}
// ---- 3 재인과의 대련 -----------------------------------------------------------------------------------
{const dent=P(3,/^s3_walldent/),w=P(3,/^s3_weights/),pl=P(3,/^s3_plaster/),mat=decal(3,/s3_canvasmat/);
 ok('대련: 등뼈가 부딪힌 벽과 맞은편 벽, 서로 다른 두 벽이 거미줄로 갈라졌다',dent.length===2&&new Set(dent.map(q=>q.k.slice(-1))).size===2&&dent.every(q=>q.o.up!==undefined),dent);
 ok('대련: 갈라진 벽마다 밑에 회반죽이 쏟아졌다',dent.length===2&&dent.every(q=>pl.some(p=>far(p,q)<=3.6)),pl);
 ok('대련: 풀어 던진 쇳덩이 주머니는 한 켤레, 빛 속에 홀로',w.length===1&&glow(3,w[0],.9)&&!P(3,/./).some(q=>q!==w[0]&&q.k!==w[0].k&&!/_hang_/.test(q.k)&&far(q,w[0])<1.2),w);
 ok('대련: 한가운데 흰 매트와 엇갈린 두 잔상',mat.length===1&&far(mid(mat[0]),{x:27,y:27})<=1&&decal(3,/s3_afterimage/).length>=2);
 ok('대련: 자리를 박차고 일어나 넘어간 원장의 의자',P(3,/^s3_throneover/).length===1);}
// ---- 2 입문 시험장 -------------------------------------------------------------------------------------
{const po=P(2,/^s3_podium/),f=P(2,/^s3_(fallen|pile)/),st=P(2,/stretcher/),he=P(2,/^s3_(medscreen|medtray|cot)/),be=P(2,/^(s3_waitrow|rc_waitbench)/),cb=P(2,/^s3_callboard/),c={x:32.5,y:32.5};
 ok('시험장: 원장의 단은 하나, 서쪽 벽에서 시험장을 내려다본다',po.length===1&&/_w$/.test(po[0].k)&&po[0].x<8&&glow(2,po[0],3.2),po);
 ok('시험장: 쓰러진 도전자가 여섯 넘게, 검게 물든 정도가 다르다',f.length>=6&&new Set(f.map(q=>q.k)).size>=3&&f.every(q=>far(q,c)<=20),f.length);
 ok('시험장: 가장자리에 치유사의 자리가 둘(가림막·들것·바늘과 실)',P(2,/^s3_medscreen/).length>=2&&P(2,/^s3_medtray/).length>=2&&st.length>=2&&he.every(q=>far(q,c)>=14),[he.length,st.length]);
 ok('시험장: 대기석이 넷 넘게, 순번을 부르는 판은 하나',be.length>=4&&cb.length===1&&glow(2,{x:cb[0].x,y:cb[0].y+1.4},2,red),[be.length,cb]);
 ok('시험장: 입구에서 이름을 적고 번호표를 받는다',P(2,/^s3_regdesk/).some(q=>far(q,entry(2))<=9));
 ok('시험장: 흰 옷과 검게 탄 옷이 걸린 옷걸이',P(2,/^s3_suitrack/).length>=2);}
// ---- 1 검게 물드는 대련장 ------------------------------------------------------------------------------
{const f=P(1,/^s3_fallen/),ink=decal(1,/s3_inkbloom/),st=P(1,/^s3_shadowstand/),sh=P(1,/^s3_wornshoe/),fo=P(1,/^s3_formtable/),lock=P(1,/^s3_locker/);
 ok('대련장: 쓰러진 몸이 넷 넘게 여덟까지, 저마다 바닥에 먹빛이 번진다',f.length>=4&&f.length<=8&&f.every(q=>ink.some(d=>far(mid(d),q)<=1.6))&&new Set(f.map(q=>q.k)).size>=3,f.length);
 ok('대련장: 그림자들이 도열한 관람석이 넷 넘게, 두 벽에',st.length>=4&&new Set(st.map(q=>q.k.slice(-1))).size===2&&st.every(q=>q.y<7||q.x<7),st);
 ok('대련장: 밑창이 닳은 운동화 한 짝, 손전등 빛의 원 안에, 제 단서 곁에',sh.length===1&&glow(1,sh[0],.7)&&far(sh[0],clueAt(1,/손전등/))<=3.4,[sh,clueAt(1,/손전등/)]);
 ok('대련장: 응시 서류 상은 하나, 제 단서 곁에, 펜과 등',fo.length===1&&far(fo[0],clueAt(1,/응시 서류/))<=3.6&&glow(1,fo[0],1.2),[fo,clueAt(1,/응시 서류/)]);
 ok('대련장: 탈의실에 옷장과 긴 의자',lock.length>=2&&lock.every(q=>q.x>34)&&P(1,/^s3_changebench/).some(q=>q.x>34));}
// ---- S-04 심사 뒤 다듬은 곳(되돌림 막기) -----------------------------------------------------------------
{const pw=PI('sz115-S04-11',/^s4_power\d/),pair=f=>{const q=pw.filter(f);return q.length===2?Math.abs((q[0].x-q[0].y)-(q[1].x-q[1].y)):0;},kn=PI('sz115-S04-12',/^s4_knock/),pi=PI('sz115-S04-12',/^s4_pipes/),fw=PI('sz115-S04-4',/^s4_facewall/),A=D.art;
 ok('S04-11: 유리통이 화면에서 앞뒤로 겹치지 않는다(좌우로 한 칸 반 넘게)',pair(q=>q.x<17.2)>=1.5&&pair(q=>q.x>17.2)>=1.5,pw);
 ok('S04-12: 두드린 자국 곁에 배관이 없다(네 칸)',kn.length>=7&&pi.length>=2&&kn.every(q=>pi.every(p=>far(p,q)>=4)),kn.map(q=>Math.min(...pi.map(p=>far(p,q))).toFixed(1)));
 ok('S04-4: 벽의 얼굴 덩어리는 두 가지가 번갈아 있다',new Set(fw.map(q=>q.k.replace(/_[nw]$/,''))).size>=2&&fw.sort((a,b)=>a.x-b.x).every((q,i)=>!i||q.k!==fw[i-1].k),fw.map(q=>q.k));
 const b=['s4_charbeam0','s4_charbeam1'].map(k=>A[k]).filter(Boolean);ok('S04-13: 타는 들보가 바닥에 닿는다(발밑 기준점이 그림 아래쪽 넷에 하나 안)',b.length===2&&b.every(a=>a[6]/a[4]>=.56),b.map(a=>[a[4],a[6]]));}
console.log(bad?'R1632 '+bad+'/'+n+' 실패':'R1632 '+n+'/'+n+' 통과');process.exit(bad?1:0);

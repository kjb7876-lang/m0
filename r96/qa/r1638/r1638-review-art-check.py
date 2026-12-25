#!/usr/bin/env python3
"""#1731 첫 심사에서 모자랐던 다섯 구역의 그림 검사(PIL 만 씀): 구역 자료에 적힌 자리대로 겹쳐 놓고 눈에 띈 흠을 바로 잰다 — 화면 검증 아님"""
import json,math,re,sys
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[3];A=R/'r96/runtime-text';n=bad=0
def ok(m,c,d=''):
    global n,bad;n+=1
    if not c: bad+=1;print('FAIL',m,'::',d)
SRC=''.join((R/('r96/client-source/samong-set-r1638-%s.js'%k)).read_text(encoding='utf8') for k in 'bc');_im={}
def decals(zone):
    i=SRC.index('"%s":{"props"'%zone);i=SRC.index('"decal":[[',i)+8;d=json.loads(SRC[i:SRC.index(']]',i)+2]);o=[]
    for q in d:
        if q[0] not in _im: m=Image.open(A/q[0]).convert('RGBA');_im[q[0]]=(m,m.load())
        o.append(dict(k=q[0].split('/')[-1][:-5],im=_im[q[0]][0],px=_im[q[0]][1],b=q[1:5],o=q[5] if len(q)>5 else {}))
    return sorted(o,key=lambda d:(d['o'].get('z',0),sum(d['b'])))            # 게임이 그리는 차례: z 가 같으면 화면 뒤(위)쪽 깔개가 먼저 → 큰 깔개가 그 위의 것을 덮을 수 있다
Z2=math.sqrt(2);lum=lambda p:p[0]*.3+p[1]*.59+p[2]*.11
def look(ds,x,y,bg=150.):
    """그 자리의 밝기: 회색 바닥(bg) 위에 깔개를 차례로 겹친다"""
    v=bg
    for d in ds:
        a,b,c,e=d['b'];X=int((x-a)/(c-a)*d['im'].width);Y=int((y-b)/(e-b)*d['im'].height)
        if 0<=X<d['im'].width and 0<=Y<d['im'].height: p=d['px'][X,Y];q=p[3]/255*d['o'].get('a',1);v=v*(1-q)+lum(p)*q
    return v
P=lambda t,v:(t-v/Z2,t+v/Z2)                                              # 길 자리 t, 길 가운데에서 화면 왼쪽으로 v 칸
mean=lambda a:sum(a)/max(1,len(a));std=lambda a:mean([(v-mean(a))**2 for v in a])**.5
# ---- 이음 금: 토막 경계의 밝기가 앞뒤 자리와 다르게 튀지 않는다 ----
def step(ds,t,W):
    """t 를 가로지르는 줄의 튐: 옆 .13 칸 앞뒤 평균과의 차이(폭 전체 평균)의 가장 큰 값"""
    V=[-W/2+.11*i for i in range(int(W/.11)+1)];U=[t+.016*k for k in range(-14,15)];L=[mean([look(ds,*P(u,v)) for v in V]) for u in U];return max(abs(L[i]-(L[i-6]+L[i+6])/2) for i in range(6,len(L)-6))
for zone,re_,W,nm in(('sz162-S-04-D','xd_shaftrail',9.2,'S-04 갱도의 줄과 레일'),('sz162-S-07-D','xe_cloth',4.4,'S-07 검은 식탁보')):
    ds=[d for d in decals(zone) if d['k'].startswith(re_)];M=sorted((d['b'][0]+d['b'][2])/2 for d in ds);J=[(a+b)/2 for a,b in zip(M,M[1:])];s=[round(step(ds,j,W),2) for j in J[:4]];c=[round(step(ds,j+o,W),2) for j in J[:2] for o in(-2.3,-1.4,1.7,2.6)]
    ok(nm+': 토막이 만나는 자리에 가로 금이 없다(길 다른 자리의 결보다 튀지 않는다)',len(J)>=5 and max(s)<=max(c)+.6,(s,'다른 자리',c))
# ---- S-04-D 줄 끝 ----
D=decals('sz162-S-04-D');E=[((d['b'][0]+d['b'][2])/2,(d['b'][1]+d['b'][3])/2) for d in D if d['k'].startswith('xd_ropeend')];rl=[d for d in D if d['k']=='xd_shaftrail'];M=sorted((d['b'][0]+d['b'][2])/2 for d in rl);lo,hi=M[0]-4,M[-1]+4
ok('S-04 갱도: 줄과 레일의 네 끝이 고정판에 물려 있다(잘린 채 끝나지 않는다)',all(any(abs((x+y)/2-t)<.3 and abs((y-x)/Z2-s*3.43)<.25 for x,y in E) for t in(lo,hi) for s in(-1,1)),[(round((x+y)/2,1),round((y-x)/Z2,2)) for x,y in E])
# ---- S-07-D 식탁보 끝과 되풀이 ----
D=[d for d in decals('sz162-S-07-D') if d['k'].startswith('xe_cloth')];M=sorted(D,key=lambda d:d['b'][0]);K=[d['k'] for d in M];t0=(M[0]['b'][0]+M[0]['b'][2])/2-4;t1=(M[-1]['b'][0]+M[-1]['b'][2])/2+4
def tip(v,s):
    """끝에서 안쪽으로 들어가며 처음 검은 비단을 만나는 자리"""
    for i in range(0,140):
        if look(D,*P((t0 if s>0 else t1)+s*(.02*i-.3),v),200.)<75: return .02*i-.3
    return 9
for s,nm in((1,'위'),(-1,'아래')):
    T=[tip(v,s) for v in[-1.5+.1*i for i in range(31)]];mid=[tip(-.9+.06*i,s) for i in range(31)];ok('S-07 검은 식탁보 %s쪽 끝: 가위로 자른 직선이 아니라 물결 단이고 모서리가 둥글다'%nm,max(T)<3 and max(mid)-min(mid)>.05 and mean([tip(-1.86,s),tip(1.86,s)])-mean(mid)>.12,(round(max(mid)-min(mid),2),round(tip(-1.86,s)-mean(mid),2)))
ok('S-07 검은 식탁보: 같은 토막이 잇달아 놓이지 않는다',len(set(K))>=4 and all(a!=b for a,b in zip(K,K[1:])),K)
# ---- S-05-G 눈길 ----
D=[d for d in decals('sz173-S-05-G') if d['k'] in('xe_gravelway','xe_snowdawn')];cut=lambda t,v0,v1,m=40:[look(D,*P(t,v0+(v1-v0)*i/m),110.) for i in range(m+1)];snow=mean([look(D,*P(t,v),110.) for t in(20,30,40,50) for v in(-7,-6,-5,5,6,7)]);rows=[]
for t in(24,31,38,45,52,59):
    c=[x for q in(-.3,-.15,0,.15,.3) for x in cut(t+q,-.8,.8)];w=[max(cut(t,-3.2,-.9,60)),max(cut(t,.9,3.2,60))];rows.append((round(mean(c)/snow,2),round(std(c),1),round(min(w)/snow,2)))
ok('S-05 눈길: 길 안쪽은 젖은 자갈(눈보다 뚜렷이 어둡고 돌마다 밝기가 다르다)',all(r[0]<.66 and r[1]>17 for r in rows),rows)
ok('S-05 눈길: 양쪽 가장자리에 둘레보다 밝은 눈 턱이 있다',all(r[2]>1.16 for r in rows),rows)
ok('S-05 눈길: 문으로 꺾인 뒤 벽 모서리로는 이어지지 않는다',all(mean(cut(t,-1.2,1.2))/snow>.84 for t in(7,8.5,10,11.5,13)),[round(mean(cut(t,-1.2,1.2))/snow,2) for t in(7,8.5,10,11.5,13)])
door=[mean([look(D,15.0+.1*i,y,110.) for i in range(-6,7)])/snow for y in(5.6,7,8.5,10)];side=[mean([look(D,x,8.5,110.) for x in(c-.4,c,c+.4)])/snow for c in(11.6,18.6)]
ok('S-05 눈길: 불 켜진 집 문 앞까지 한 갈래로 닿는다',max(door)<.70 and min(side)>.84,([round(v,2) for v in door],[round(v,2) for v in side]))
# ---- 눈 위의 자국은 눈에 덮이지 않는다 ----
for zone in('sz173-S-05-G','sz173-S-06-G'):
    D=decals(zone);i=[k for k,d in enumerate(D) if d['k'].startswith('xe_snow')];late=[d['k'] for d in D[:i[0]] if d['k']!='xe_gravelway'];ok(zone[6:]+': 발자국·궤도·문 앞 빛이 눈보다 나중에 그려진다(눈에 덮여 사라지지 않는다)',len(i)==1 and len(D)-1-i[0]>=5 and not late,late)
# ---- S-06-G 궤도 자국 ----
D=[d for d in decals('sz173-S-06-G') if d['k'].startswith('xe_snow') or d['k'].startswith('xe_track')];TR=[d for d in D if d['k'].startswith('xe_track')]
def lane(a,b,c,d,m=70): return [look(D,a+(c-a)*i/m,b+(d-b)*i/m,110.) for i in range(m+1)]
G=max(([[(lambda w:(std(w),mean(w)))(lane(*P(t,s*g),*P(t+1.4,s*g))) for s in(-1,1)] for t in range(26,63,3)] for g in(1.45,1.52,1.72,1.79,1.95,2.02,2.28,2.35)),key=lambda G:min(q[0] for r in G for q in r))      # 자국 안의 한 줄을 골라 끝까지 따라간다
sd=[round(q[0],1) for r in G for q in r];mn=[round(q[1]) for r in G for q in r]
ok('S-06 궤도 자국: 처음부터 끝까지 같은 이 무늬(어느 칸도 지워지거나 얼룩이 되지 않는다)',min(sd)>.62*max(sd) and max(mn)-min(mn)<26,(min(sd),max(sd),min(mn),max(mn)))
e=[(x,y) for x in[11+.2*i for i in range(24)] for y in(6.6,7.0,7.4) if any(0<=int((x-d['b'][0])/(d['b'][2]-d['b'][0])*d['im'].width)<d['im'].width and 0<=int((y-d['b'][1])/(d['b'][3]-d['b'][1])*d['im'].height)<d['im'].height and d['px'][int((x-d['b'][0])/(d['b'][2]-d['b'][0])*d['im'].width),int((y-d['b'][1])/(d['b'][3]-d['b'][1])*d['im'].height)][3]>110 for d in TR)];corner=[look(TR,*P(t,s*g),110.) for t in(6,7,8) for s in(-1,1) for g in(1.3,1.6,1.9,2.2)]
ok('S-06 궤도 자국: 벙커 문 앞까지 굽어 가고, 벽 모서리로는 가지 않는다',len(e)>8 and 12<mean([q[0] for q in e] or [0])<14.6 and max(corner)-min(corner)<4,(len(e),round(mean([q[0] for q in e] or [0]),1),round(max(corner)-min(corner),1)))
# ---- S-07-G 바닥에 비친 사람 ----
D=decals('sz173-S-07-G')
for j in(0,1,2):
    d=[q for q in D if q['k']=='xe_myshade%d'%j][0];w=d['im'].width;m=d['im'].rotate(45,Image.BICUBIC,expand=False).transpose(Image.ROTATE_90) if 0 else None;c=w/2;px=d['px'];sz=(d['b'][2]-d['b'][0])/w
    at=lambda u,v:px[min(w-1,max(0,int(c+(v+u)/Z2/sz))),min(w-1,max(0,int(c+(v-u)/Z2/sz)))]            # u 화면 오른쪽, v 화면 아래(칸)
    row=lambda v:[at(-1.9+.05*i,v) for i in range(77)];vs=[-6+.1*i for i in range(121)];on=[v for v in vs if max(p[3] for p in row(v))>70];top,bot=min(on),max(on);h=bot-top
    ed=lambda a,b:mean([max(abs(p[3]-q[3]) for p,q in zip(r,r[1:])) for r in[row(top+h*(a+(b-a)*i/12)) for i in range(13)]]);al=lambda a,b:mean([max(p[3] for p in row(top+h*(a+(b-a)*i/8))) for i in range(9)])
    wd=lambda f:sum(p[3]>90 for p in row(top+h*f))*.05
    run=lambda f:sum(a[3]<=60<b[3] for a,b in zip(row(top+h*f),row(top+h*f)[1:]))
    ok('S-07 비친 모습 %d: 거꾸로 누웠다(위가 다리, 어깨는 아래쪽)'%j,wd(.18)<.80*wd(.76) and (j!=2 or (run(.12)==2 and run(.95)==1)),([round(wd(f),2) for f in(.18,.45,.76,.95)],run(.12),run(.95)))
    ok('S-07 비친 모습 %d: 발은 또렷하고 머리로 갈수록 흐려진다'%j,ed(.04,.24)>1.35*ed(.80,.97) and al(.05,.2)>1.2*al(.86,.97),(round(ed(.04,.24)),round(ed(.80,.97)),round(al(.05,.2)),round(al(.86,.97))))
    if j==2:
        body=[[lum(at(u,top+h*f)) for u in[-.62+.04*i for i in range(32)]] for f in(.32,.4,.48,.56,.64)];ok('S-07 비친 모습 2: 외투에 주름과 깃의 명암이 있다(납작한 흰 도형이 아니다)',min(std(b) for b in body)>9 and mean([std(b) for b in body])>13,[round(std(b),1) for b in body])
    q=[mean([(lambda p:p[3]/255*lum(p)+(1-p[3]/255)*90)(at(-.6+.05*i,top+h*(.35+.2*k/120))) for i in range(25)]) for k in range(121)];q=[mean(q[max(0,k-2):k+3]) for k in range(121)];ext,up,turn=q[0],0,0
    for z in q:                                                           # 3 넘게 되돌아설 때마다 한 번: 가로 줄무늬는 밝고 어두움이 되풀이된다(재는 곳은 외투 자락: 세로 주름뿐이라 가로로는 고르다)
        if up>=0 and z>ext or up<=0 and z<ext: up=(1 if z>ext else -1) if up or abs(z-ext)>3 else 0;ext=z if up else ext
        elif up and abs(z-ext)>3: up=-up;ext=z;turn+=1
    ok('S-07 비친 모습 %d: 외투 자락을 가로지르는 줄무늬가 없다'%j,turn<=1,(turn,[round(z) for z in q[::8]]))
print('R1638 심사 고침 그림 %d/%d 통과'%(n-bad,n));sys.exit(1 if bad else 0)

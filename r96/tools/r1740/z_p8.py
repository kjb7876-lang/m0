# 8부 일곱 지역 배치. 지역마다 그 장면에 있던 것만 놓는다(서사: 사이비 합일몽세 → 교주의 사몽 → 남겨진 몽세)
import sys
from auto import *
A='assets/r1740/decal/';GL=A+'white-glow.webp'
def glow_at(z,x,y,r,a,c,zz=3): z.decal(GL,x-r,y-r,x+r,y+r,glow=1,a=a,z=zz,color=c)
def lamp_post(r,a,c,du=0,dv=.9):
    """묶음 뒤에 번지는 빛 한 점"""
    return lambda s,w,u:glow_at(s.z,*w.xy(u+du,dv),r,a,c)
def glow_pt(r,a,c,dy=.6): return lambda s,x,y:glow_at(s.z,x+dy*.5,y+dy*.5,r,a,c)
mid=lambda b:((b[0]+b[2])/2,(b[1]+b[3])/2)
CULT=dict(pools=0,yard=0,mood='memory',air={'fog':{'k':0},'motes':False})
# ── 하나로 묶인 악몽: 잠든 신도들의 신경을 한 가닥으로 짜는 회당 ─────────────────────
def cult01():
    s=Auto('cult01','p8bind',11,most={'p_nervespire':26,'p_chipchair':20,'p_egorack':10,'p_egocol':24,'p_loom':11,'p_knot':3},cap=0x2a2029,**CULT,hue=[1.375,.905,.985],tone={'floor':[1.52,1.20,1.24],'wall':[1.62,1.12,1.16],'cap':[1.2,.9,.92]});z=s.z;R=0xff3a28;V=0xffa060
    row3=('sleep3',5.6,4,lambda p,h:[p('p_sleeper',.75+2.05*i) for i in range(3)],lamp_post(2.2,.20,R,2.8,1.6))
    row2=('sleep2',3.6,4,lambda p,h:[p('p_sleeper',.75+2.05*i) for i in range(2)],lamp_post(2.0,.20,R,1.8,1.6))
    loom=('loom',5.4,5,lambda p,h:[p('p_nervespire',.55,.8),p('p_loom',2.7),p('p_nervespire',4.9,.8)],lamp_post(2.6,.34,R,2.7,1.1))
    bed_loom=('bedloom',5.2,4,lambda p,h:[p('p_sleeper',.75),p('p_loom',2.7),p('p_sleeper',4.6)],lamp_post(2.4,.28,R,2.7,1.3))
    ego=('ego',1.6,3,lambda p,h:[p('p_egocol',.8)],lamp_post(1.8,.34,V,.8,1.2))
    egos=('ego2',4.6,3,lambda p,h:[p('p_egocol',.8),p('p_bundle',2.4),p('p_egocol',4.0)],lamp_post(2.4,.28,V,2.3,1.2))
    bund=('bundle',2.6,2,lambda p,h:[p('p_bundle',1.3)])
    spire=('spire',1.4,2,lambda p,h:[p('p_nervespire',.7,.8)],lamp_post(1.5,.26,R,.7,1.0))
    chip=('chip2',3.2,3,lambda p,h:[p('p_chipchair',.8),p('p_chipchair',2.3)],lamp_post(1.8,.24,R,1.6,1.4))
    rack=('rack',4.4,3,lambda p,h:[p('p_egorack',1.1),p('p_chipchair',3.2)],lamp_post(2.2,.28,0xffb070,1.4,1.4))
    M=[row3,row2,loom,bed_loom,ego,egos,bund,spire,chip,rack]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if w>20 or h>20:continue
        s.fill(r[1:],M if min(w,h)>8 else [ego,bund,chip,rack,row2],cover=.58 if min(w,h)>8 else .4,cap=5)
    G=[[('p_egocol',0,0),glow_pt(1.8,.34,V)],[('p_nervespire',0,0),glow_pt(1.5,.28,R)],[('p_sleeper',0,.4),glow_pt(1.8,.20,R)],[('p_chipchair',0,.2),glow_pt(1.6,.22,R)],[('p_egorack',.2,0),glow_pt(1.9,.26,0xffb070)],[('p_nervespire',0,0),('p_egocol',1.3,.4),glow_pt(2.0,.30,V)]]
    I=[[('p_loom',0,-.6),('p_sleeper',-2.1,.4),('p_sleeper',2.1,.4),glow_pt(3.0,.34,R)],[('p_egocol',0,0),('p_sleeper',-1.8,.3),('p_sleeper',1.8,.3),glow_pt(2.8,.30,V)]]
    for i,b in enumerate(s.mids()):s.solo(b,G,3)
    for b in s.mids(12)[1::2]:s.island(b,I)
    s.near(38.5,72.5,[('p_knot',0,0),lambda s,x,y:z.decal(A+'p8-weave.webp',x-8.6,y-8.6,x+8.6,y+8.6,z=1,a=.96),glow_pt(4.6,.40,R,0)],3)
    s.sights([(A+'p8-weave.webp',{},None)],[I[0],[('p_knot',0,0),glow_pt(3.4,.36,R,0)],I[1],[('p_nervespire',0,0),('p_sleeper',1.6,.3),glow_pt(2.0,.28,R)],[('p_egocol',0,0),glow_pt(1.9,.34,V)],[('p_nervespire',0,0),glow_pt(1.7,.30,R)],[('p_sleeper',-.95,0),('p_sleeper',.95,0),glow_pt(2.0,.22,R,0)],[('p_chipchair',-.8,0),('p_chipchair',.8,0),glow_pt(1.8,.24,R,0)],[('p_bundle',0,0)]])
    s.solo(s.all(),G,8,sep=7.5,lim=0)
    s.tree(s.gate(),s.ends(('p_loom','p_knot','p_egocol','p_nervespire')),0x0f0810,.17,.92,glow=0xff4058)
    return s
# ── 교주가 기다리는 전쟁: 이름 없는 몸을 기르던 배양 공장 ─────────────────────────
def cult02():
    s=Auto('cult02','p8war',12,most={'p_tank':46,'p_pump':9},cap=0x4a4b4c,**CULT,hue=[0.808, 1.07, 0.868],tone={'floor':[1.24,1.20,1.14],'wall':[1.20,1.16,1.10],'cap':[1,1,1]});z=s.z;R=0xff8a5a
    t3=('tank3',5.6,3,lambda p,h:[p('p_tank',.9+1.9*i) for i in range(3)],lamp_post(2.6,.36,R,2.8,1.3))
    t2=('tank2',3.6,3,lambda p,h:[p('p_tank',.85+1.9*i) for i in range(2)],lamp_post(2.2,.34,R,1.8,1.3))
    names=('names',2.2,2,lambda p,h:[p('p_names',1.1)])
    fl=('flesh',2.8,3,lambda p,h:[p('p_flesh',1.4)],lamp_post(2.0,.28,R,1.4,1.3))
    lab=('lab',5.2,3,lambda p,h:[p('p_names',1.05),p('h_cabinet',2.5),p('h_cart',3.4),p('p_tank',4.5)],lamp_post(2.0,.28,R,4.4,1.3))
    srv=('pump',2.4,2,lambda p,h:[p('p_pump',1.2)],lamp_post(1.6,.22,R,1.3,1.1));pt=('pumptank',4.2,3,lambda p,h:[p('p_pump',1.1),p('p_tank',3.2)],lamp_post(2.0,.30,R,3.0,1.3))
    bund=('bundle',2.6,2,lambda p,h:[p('p_bundle',1.3)])
    M=[t3,t2,names,fl,lab,srv,pt,bund]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if w>20 or h>20:continue
        s.fill(r[1:],M if min(w,h)>8 else [names,srv,bund,t2],cover=.60 if min(w,h)>8 else .4,cap=5)
    G=[[('p_tank',0,0),glow_pt(2.0,.34,R)],[('p_flesh',0,0),glow_pt(1.9,.26,R)],[('p_pump',.2,0)],[('p_tank',0,0),('p_tank',1.7,.1),glow_pt(2.4,.34,R)]]
    I=[[('p_tank',-1.0,-1.0),('p_tank',1.0,-1.0),('p_tank',-1.0,1.0),('p_tank',1.0,1.0),glow_pt(3.4,.36,R,0)],[('p_flesh',0,0),('h_cart',1.7,.2),glow_pt(2.4,.30,R)]]
    for b in s.mids():s.solo(b,G,3)
    for b in s.mids(12)[1::2]:s.island(b,I)
    for i,(d,x,y) in enumerate(s.pits(3.0)[:2]):z.put('p_giant',x+.6,y+.6,free=True);glow_at(z,x+.6,y+.6,5.0,.46,R)
    s.solo(s.all(),G,12,sep=7.5,lim=0)
    row=[('p_tank',-1.9,-1.0),('p_tank',0,-1.0),('p_tank',1.9,-1.0),('p_tank',-1.9,1.0),('p_tank',0,1.0),('p_tank',1.9,1.0),glow_pt(4.0,.36,R,0)]
    s.sights([(A+'p8-bay.webp',{},None)],[row,[('p_pump',0,-.9),('p_tank',-.8,.9),('p_tank',1.0,.9),glow_pt(2.8,.32,R,0)],I[1],[('p_tank',-.95,0),('p_tank',.95,0),glow_pt(2.4,.34,R)],[('p_tank',0,0),glow_pt(2.0,.34,R)],[('p_pump',0,0)]])
    # 칸 번호가 바닥의 배수 홈(4.5칸마다)에 갈리지 않게: 번호 셋의 간격을 4.5칸으로 맞추고 세로 자리를 홈 사이(4.5의 배수)에 둔다
    for d in z.d['decal']:
        if not d[0].endswith('p8-bay.webp'):continue
        R0,cx,cy=(d[3]-d[1])/2,(d[1]+d[3])/2,(d[2]+d[4])/2;K=4.5/.62;ok=lambda x,y:all((math.floor(x+i),math.floor(y+j)) in s.C for i in np.arange(-6.4,6.5,.8) for j in np.arange(-6.4,6.5,.8)) and all(max(abs(q[1]-x),abs(q[2]-y))>4.6 or q[0].startswith('white') for q in z.d['props'] if not(len(q)>3 and q[3].get('up')))
        C=sorted((math.hypot(x-cx,y-cy),x,y) for x in(cx-1,cx-.5,cx,cx+.5,cx+1) for y in(4.5*(round(cy/4.5)+i) for i in(-1,0,1)))
        for r,x,y in C:
            if r<3.4 and ok(x,y):d[1:5]=[round(x-K,2),round(y-K,2),round(x+K,2),round(y+K,2)];print('칸 번호',round(r,1),x,y);break
        else:print('칸 번호 그대로',cx,cy)
    s.tree(s.gate(),s.ends(('p_tank','p_flesh','p_pump')),0x1a1214,.13,.80,lane=.0)
    return s
# ── 돌아오는 현실의 기억: 서로 다른 두 현실의 방이 번갈아 붙었다 ────────────────────
def cult05():
    s=Auto('cult05','p8real',13,most={'p_swordrest':10,'p_council':7,'p_seam':7},cap=0x4a4038,**CULT,hue=[1.104, 0.993, 0.762],tone={'floor':[1.26,1.20,1.12],'wall':[1.22,1.16,1.10],'cap':[1,1,1]});z=s.z
    a=[('council',3.4,4,lambda p,h:[p('p_council',1.7,1.6)],lamp_post(2.2,.34,0xffc880,1.7,1.7)),('winday',4.2,2,lambda p,h:[h('p_win_day',1.2,.62),p('h_side',3.0),p('h_chair2',3.75)],lamp_post(2.2,.34,0xffb070,1.2,1.6)),
       ('desk',4.6,3,lambda p,h:[p('h_shelf',.7),p('h_desk2',2.1),h('p_faces',3.6,.85)],lamp_post(1.8,.24,0xffc880,2.1,1.2)),('sword',1.8,2,lambda p,h:[p('p_swordrest',.9)],lamp_post(1.6,.34,0x9cc8ff,.9,1.0)),('sofa',3.4,3,lambda p,h:[p('e_sofa',1.2),p('h_plant',2.9)])]
    b=[('winnight',4.0,2,lambda p,h:[h('p_win_night',1.2,.62),p('h_bench',3.0)],lamp_post(2.2,.34,0x8cb4ff,1.2,1.6)),('bed',4.0,3,lambda p,h:[p('h_bed',.8),p('h_iv',1.7),p('h_cabinet',2.4),h('h_clock',3.2,1.75)],lamp_post(1.8,.24,0xcfe4ff,1.4,1.4)),
       ('notice',3.8,2,lambda p,h:[h('h_notice',1.0,1.05),p('h_shelf',2.7)]),('wheel',3.2,3,lambda p,h:[p('h_wheelchair',.9),h('h_window',2.0,1.02)],lamp_post(2.0,.30,0xa8c8ff,2.0,1.5)),('sword',1.8,2,lambda p,h:[p('p_swordrest',.9)],lamp_post(1.6,.34,0x9cc8ff,.9,1.0))]
    seam=[('seam',3.6,3,lambda p,h:[p('p_seam',1.8)],lamp_post(1.8,.34,0xffffff,1.8,1.2)),('bench',2.2,2,lambda p,h:[p('h_bench',1.1)])]
    k=0
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if min(w,h)<8.5 or max(w,h)>=25:
            if min(w,h)>=8:s.fill(r[1:],seam,cover=.3,cap=2)
            continue
        t=k%2;k+=1;x0,y0,x1,y1=r[1:];z.wall(A+('c5-w-a.webp' if not t else 'c5-w-b.webp'),x0-.4,y0-.4,x1+.4,y1+.4)
        z.decal(A+('p8-wood.webp' if not t else 'p8-vinyl.webp'),x0+.15,y0+.15,x1-.15,y1-.15,z=1,a=.97,rep=[round((x1-x0)/4.5,2),round((y1-y0)/4.5,2)])
        s.fill(r[1:],b if t else a,cover=.60,cap=5);s.solo(r[1:],[[('p_swordrest',0,0)],[('h_plant',0,0)],[('h_lamp',0,0),glow_pt(1.6,.30,0xffd8a0)]],1)
        if k%3==1:s.island(r[1:],[[('p_council',0,0),glow_pt(2.6,.34,0xffc880,0)]] if not t else [[('p_seam',0,0),glow_pt(2.0,.30,0xffffff)]])
    s.sights([(A+'p8-split.webp',{},None)],[[('p_council',0,0),glow_pt(2.6,.34,0xffc880,0)],[('p_seam',0,0),glow_pt(2.0,.30,0xffffff)],[('h_bed',-1.0,0),('h_iv',.2,-.4),('h_wheelchair',1.3,.2),glow_pt(2.0,.26,0xcfe4ff)],[('p_swordrest',0,0),glow_pt(1.6,.32,0x9cc8ff)],[('h_bench',0,0),('h_plant',1.5,0)]])
    return s
# ── 처음 세웠던 목표: 회로로 가는 붉은 길, 사람에게 가는 푸른 길 ──────────────────────
def cult06():
    s=Auto('cult06','p8goal',14,most={'p_opsboard':7,'p_circuit':20,'p_council':6,'p_cocoon':28,'p_plan':12,'e2_server':22},cap=0x3c4447,**CULT,hue=[0.915, 1.015, 1.105],tone={'floor':[1.24,1.24,1.22],'wall':[1.22,1.20,1.18],'cap':[1,1,1]});z=s.z;R=0xff5050;B=0x78c8ff
    red=[('circuit2',3.4,3,lambda p,h:[p('p_circuit',.9),p('p_circuit',2.6)],lamp_post(2.0,.34,R,1.7,1.2)),('circuit',3.4,2,lambda p,h:[p('p_circuit',.8),p('e2_server',1.8),p('e2_server',2.55)],lamp_post(1.8,.30,R,.8,1.2)),('bundle',2.6,2,lambda p,h:[p('p_bundle',1.3)])]
    blue=[('cocoon2',3.8,4,lambda p,h:[p('p_cocoon',.85+2.1*i) for i in range(2)],lamp_post(2.2,.34,B,1.9,1.6)),('faces',2.8,2,lambda p,h:[h('p_faces',1.4,.85)],lamp_post(1.6,.24,0xffe0b0,1.4,1.2)),('cocoonkit',4.2,4,lambda p,h:[p('p_cocoon',.85),p('h_iv',2.0),p('h_chair2',2.8),p('h_cabinet',3.6)],lamp_post(2.0,.30,B,1.2,1.6))]
    both=[('plan',4.2,3,lambda p,h:[p('p_plan',.95),h('p_faces',2.9,.85)],lamp_post(2.0,.30,0xffe0b0,2.0,1.4)),('desk',2.8,3,lambda p,h:[p('h_desk2',.85),p('h_shelf',2.1)])]
    k=0;RD=[];BL=[]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if max(w,h)>=22:continue
        s.fill(r[1:],(red+both[:1],blue+both[1:])[k%2],cover=.58 if min(w,h)>8 else .4,cap=5);k+=1
        s.solo(r[1:],[[('p_circuit',0,0),glow_pt(1.8,.30,R)]] if k%2 else [[('p_cocoon',0,.3),glow_pt(1.9,.30,B)]],2);(RD if k%2 else BL).append(mid(r[1:]))
        if k%4==1:s.island(r[1:],[[('p_plan',0,-.6),('p_council',0,1.4),glow_pt(2.6,.30,0xffe0b0)]])
    s.sights([(A+'p8-ops.webp',{},[('p_opsboard',0,-4.6),glow_pt(2.6,.30,0xffe0b0,-4.0)])],[[('p_opsboard',0,0),glow_pt(2.6,.32,0xffe0b0)],[('p_council',0,0),('p_plan',0,-1.9),glow_pt(2.6,.30,0xffe0b0,0)],[('p_circuit',0,0),('e2_server',1.0,0),('e2_server',1.75,0),glow_pt(1.8,.30,R)],[('p_cocoon',-1.1,.2),('p_cocoon',1.1,.2),glow_pt(2.2,.32,B)],[('p_plan',0,0),glow_pt(1.8,.28,0xffe0b0)],[('p_circuit',0,0),glow_pt(1.8,.30,R)],[('p_cocoon',0,0),glow_pt(1.9,.30,B)],[('e2_server',-.75,0),('e2_server',0,0),('e2_server',.75,0)],[('h_desk2',0,0),('h_chair2',1.3,.2)],[('p_bundle',0,0)]])
    e=(85.5,62.5);s.tree(e,[q for q in s.ends(('p_circuit',)) if q[1]<62 or q[0]<80],0xb8322e,.12,.80,lane=.28,wig=.2);s.tree(e,[q for q in s.ends(('p_cocoon',)) if q[1]<62 or q[0]<80],0x3f86b4,.12,.80,lane=-.28,wig=.2);s.solo(s.all(),[[('p_circuit',0,0),glow_pt(1.8,.28,R)],[('e2_server',0,0),('e2_server',.75,0)],[('h_shelf',0,0)]],9,sep=8,lim=0)
    return s
# ── 사몽의 문턱: 세 층의 자아를 거두는 방 ─────────────────────────────────────
def cult03():
    s=Auto('cult03','p8gate',15,most={'p_harvester':22,'p_barrier':20,'p_triad':12,'p_tiers':14,'p_chipchair':12,'p_threegate':3},hide=['cult03-union'],cap=0x2e2720,**CULT,hue=[1.037, 0.927, 1.615],wash=[.985,1,.91],tone={'floor':[1.34,1.26,1.14],'wall':[1.24,1.16,1.06],'cap':[1,1,1]});z=s.z;G=G0=0xffc060;V=0xb090ff
    M=[('triad',2.8,4,lambda p,h:[p('p_triad',1.4,1.5)],lamp_post(2.6,.38,G,1.4,1.6)),('barrier2',4.8,2,lambda p,h:[p('p_barrier',1.2),p('p_barrier',3.6)],lamp_post(2.4,.28,G,2.4,1.1)),('barrier',2.6,2,lambda p,h:[p('p_barrier',1.3)],lamp_post(1.8,.26,G,1.3,1.1)),('harv2',3.4,2,lambda p,h:[p('p_harvester',.7),p('p_harvester',2.6)],lamp_post(1.8,.26,G,1.6,1.0)),
       ('ego',4.4,3,lambda p,h:[p('p_harvester',.6),p('p_egocol',2.2),p('p_harvester',3.8)],lamp_post(2.2,.32,V,2.2,1.2)),('bundle',2.6,2,lambda p,h:[p('p_bundle',1.3)]),('tiers',2.4,3,lambda p,h:[p('p_tiers',1.2)],lamp_post(2.0,.28,0xffb070,1.2,1.4)),('tiers2',4.4,3,lambda p,h:[p('p_tiers',1.1),p('p_harvester',2.9),p('p_harvester',3.9)],lamp_post(2.4,.30,0xffb070,1.4,1.4)),('chip2',3.2,3,lambda p,h:[p('p_chipchair',.8),p('p_chipchair',2.3)],lamp_post(1.8,.22,0xff8060,1.6,1.4)),('harvchip',3.6,3,lambda p,h:[p('p_harvester',.8),p('p_chipchair',2.4)],lamp_post(1.9,.26,G,1.4,1.2))]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2]
        if w>20 or h>20:continue
        s.fill(r[1:],M if min(w,h)>8 else M[2:4]+M[5:],cover=.56 if min(w,h)>8 else .4,cap=5)
    G=[[('p_harvester',0,0),glow_pt(1.6,.28,G0)],[('p_egocol',0,0),glow_pt(1.8,.32,V)],[('p_tiers',.2,0),glow_pt(1.9,.28,0xffb070)],[('p_chipchair',0,.2),glow_pt(1.5,.22,0xff8060)],[('p_triad',.3,.3),glow_pt(2.4,.36,G0)]]
    for b in s.mids():s.solo(b,G,3)
    for b in s.mids(12)[1::2]:s.island(b,[[('p_triad',0,-1.5),glow_pt(3.0,.36,G0,0)],[('p_triad',0,-1.7),('p_harvester',-2.3,-1.9),('p_harvester',2.3,-1.9),glow_pt(3.0,.36,G0,0)]])
    s.solo(s.all(),G[:4]+[[('p_barrier',0,0),glow_pt(1.8,.26,G0)]],14,sep=7.5,lim=0)
    s.near(38.5,69.0,[('p_threegate',0,0),lambda s,x,y:z.decal(A+'p8-rings.webp',x-8.0,y-5.2,x+8.0,y+10.8,z=1,a=.96),glow_pt(4.4,.36,G0,.6)],4)
    s.sights([(A+'p8-rings.webp',{},None)],[[('p_triad',0,0),glow_pt(3.0,.36,G0,0)],[('p_threegate',0,0),glow_pt(3.2,.34,G0,0)],[('p_barrier',-1.2,0),('p_barrier',1.2,0),glow_pt(2.4,.28,G0)],[('p_tiers',0,0),glow_pt(2.0,.30,0xffb070)],[('p_egocol',0,0),glow_pt(1.9,.34,V)],[('p_harvester',0,0),glow_pt(1.6,.28,G0)]])
    s.tree(s.gate(),s.ends(('p_triad','p_threegate','p_harvester','p_egocol')),0xb48a3e,.10,.75,glow=0xffc860,wig=.0)
    return s
# ── 교주의 사몽: 뒤집힌 제단, 하나로 이어진 두 사람 ────────────────────────────────
def cult04():
    s=Auto('cult04','p8dream',16,most={'p_nervespire':26,'p_link':7,'p_chart':8,'p_altarflip':14,'p_slab':18},cap=0x261b20,**CULT,hue=[1.411, 0.907, 0.706],tone={'floor':[1.40,1.28,1.32],'wall':[1.28,1.18,1.22],'cap':[1,.95,.97]});z=s.z;R=0xff2c1c
    M=[('altar',2.8,3,lambda p,h:[p('p_altarflip',1.4)],lamp_post(1.8,.22,R,1.4,1.3)),('spire3',4.0,2,lambda p,h:[p('p_nervespire',.7,.8),p('p_nervespire',2.0,.9),p('p_nervespire',3.3,.8)],lamp_post(2.2,.32,R,2.0,1.1)),('link',2.4,4,lambda p,h:[p('p_link',1.2)],lamp_post(2.0,.36,0xa8ccff,1.2,1.6)),('spire',1.5,2,lambda p,h:[p('p_nervespire',.75,.8)],lamp_post(1.5,.28,R,.75,1.0)),
       ('sleep2',3.6,4,lambda p,h:[p('p_sleeper',.75),p('p_sleeper',2.8)],lamp_post(2.0,.22,R,1.8,1.6)),('altarspire',4.6,3,lambda p,h:[p('p_nervespire',.6,.8),p('p_altarflip',2.3),p('p_nervespire',4.0,.8)],lamp_post(2.2,.26,R,2.3,1.3)),('bundle',2.6,2,lambda p,h:[p('p_bundle',1.3)]),('slab',2.6,3,lambda p,h:[p('p_slab',1.3)],lamp_post(1.8,.24,R,1.3,1.3)),('slab2',5.5,3,lambda p,h:[p('p_slab',1.2),p('p_nervespire',2.75,.8),p('p_slab',4.3)],lamp_post(2.2,.26,R,2.6,1.2)),('linkroom',3.9,4,lambda p,h:[p('p_link',1.2),p('p_chart',3.1)],lamp_post(2.4,.36,0xa8ccff,1.6,1.6))]
    for r in s.rooms:
        w,h=r[3]-r[1],r[4]-r[2];s.fill(r[1:],M if min(w,h)>8 else [M[3],M[7],M[6],M[4]],cover=.5 if min(w,h)>8 else .35,cap=5)
    H=[[('p_nervespire',0,0),glow_pt(1.6,.30,R)],[('p_altarflip',.3,.2),glow_pt(1.8,.22,R)],[('p_slab',.2,.1),glow_pt(1.8,.24,R)],[('p_sleeper',0,.4),glow_pt(1.8,.20,R)],[('p_bundle',.2,.1)]]
    for b in s.mids():s.solo(b,H,3)
    for b in s.mids(11)[1::2]:s.island(b,[[('p_link',0,0),('p_chart',1.7,.2),('p_nervespire',-1.9,-.6),glow_pt(2.8,.34,0xa8ccff,0)],[('p_altarflip',0,0),glow_pt(2.4,.28,R)]])
    P=s.pits(2.2);P.sort(key=lambda t:math.hypot(t[1]-42,t[2]-60))
    if P:z.put('p_unioncore',P[0][1]+.5,P[0][2]+.5,free=True);glow_at(z,P[0][1]+.5,P[0][2]+.5,5.6,.52,R)
    s.solo(s.all(),H,14,sep=7.0,lim=0)
    g=s.g['gather'];z.decal(A+'p8-flip.webp',g['x']-5.4,g['y']-5.4,g['x']+5.4,g['y']+5.4,z=1,a=.95)
    s.sights([(A+'p8-flip.webp',{},None)],[[('p_altarflip',0,0),glow_pt(2.4,.28,R)],[('p_link',0,0),('p_chart',1.7,.2),glow_pt(2.6,.32,0xa8ccff,0)],[('p_slab',0,0),glow_pt(1.8,.24,R)],[('p_nervespire',0,0),glow_pt(1.7,.30,R)],[('p_sleeper',0,0),glow_pt(1.8,.20,R)]])
    s.tree(s.gate(),s.ends(('p_nervespire','p_altarflip','p_link')),0x3a0f18,.16,.92,glow=0xff3a50)
    return s
# ── 남겨진 몽세: 맑은 코어와 제 윤곽을 되찾은 작은 세계들 ─────────────────────────────
def village():
    s=Auto('village','p8left',17,cap=0x8c8468,pools=0,yard=0,day=1,awake=1,mood='memory',air={'fog':{'k':0},'motes':False},hue=[1.017, 1.027, 0.678],tone={'floor':[1.42,1.36,1.20],'wall':[1.30,1.24,1.10],'cap':[1.1,1.05,.95]});z=s.z;W=0xffe6b0
    # 수호자가 손을 얹고 선 코어: 표식 뒤쪽 가운데. 미카엘라와 표식 자리는 비운다
    for cx,cy in((14,7.5),(13,7.5),(15,7.5),(11,8.5),(9,11),(8,13),(11,18),(20,9)):
        if s.commit([('p_clearcore',cx,cy,{})]):
            glow_at(z,cx,cy,4.4,.42,W);z.decal(A+'p8-name.webp',cx-2.3,cy-2.3,cx+6.7,cy+6.7,z=2,a=.95);s.solos.append((cx,cy));print('코어',cx,cy);break
    else:raise SystemExit('코어 자리가 없다')
    I=['p_islet_sea','p_islet_snow','p_islet_garden','p_islet_town'];N=['p_namepost_a','p_namepost_b','p_namepost_c','p_namepost_d'];F=['p_flower_a','p_flower_b','p_flower_c'];C=[0x5fb0ff,0xcfe0ff,0x86f08a,0xffa84c];rs=s.rs
    for i,r in enumerate(s.rooms):
        q=[[(I[i%4],0,0),glow_pt(2.4,.62,C[i%4])],[(I[(i+1)%4],0,0),(N[i%4],.95,.2),glow_pt(2.4,.58,C[(i+1)%4])],[(F[i%3],0,.1)],[('p_stonelamp',0,0),glow_pt(1.8,.40,0xffd890)],[(F[(i+1)%3],0,.1),(N[(i+2)%4],1.1,0)]]
        for g in q:s.solo(r[1:],[g],1,sep=2.6,lim=0)
        s.island(r[1:],[[('p_ownsign',0,0)]] if i==2 else [[(N[(i+3)%4],0,0)]],wall=1.4)
    return s
ALL=dict(cult01=cult01,cult02=cult02,cult05=cult05,cult06=cult06,cult03=cult03,cult04=cult04,village=village)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,grid='-g' in sys.argv,tone=(.62,.46,.52))

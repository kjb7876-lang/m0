# R-05 객차가 지나는 플랫폼 · 무너진 계단의 생존자 · 승전식 · 마지막 객차
from setkit import *
PACK=[(r're_car[01]_','reset1'),(r're_(car[23]|guncar)_','reset2'),(r're_(pillar|cpillar|sign|clock|timetable|booth|gate|pbench|bags|buffer|rubble|stairrub|railing|cart|turret)','reset3'),(r're_','reset4')]
CAP={1:0x3d4a45,2:0x47454a,3:0x4a2a2e,4:0x4a382c};LOOK={'sz115-RE-1':'oldplatform','sz115-RE-2':'wreckplat','sz115-RE-3':'triumph','sz115-RE-4':'railcar'}
def Z(n,**k): return Zone('sz115-RE-%d'%n,look='sz115-RE-%d'%n,cap={'color':CAP[n],'plain':1},**k)
D='assets/r1620/decal/';WARM='#ffc07a';COLD='#a9c4e8';TAB=None
def lamp(z,x,y,r=3.0,a=.18): z.lamp('rf_hang_lamp',x,y,r);z.glow(x+.1,y+.2,r*1.05,r*.86,WARM,a)
def car(z,name,x,y,front=1.10):
    """객차 한 칸: 세로로 여섯 토막 낸 그림을 이어 놓고, 몸통만큼 막는다"""
    for k,ax,ay in TAB(name): z.put(k,x+ax,y+ay)
    z.solid(x-3.7,y-1.10,x+3.7,y+front);return z
def track(z,x0,x1,y0,skip=()):
    """선로: 8칸 토막을 이어 깐다"""
    x=x0
    while x<x1-.05:
        e=min(x+8,x1)
        if not any(a<=x<b for a,b in skip): z.decal(D+'rails.webp',x,y0,x+8 if e==x+8 else e,y0+3.0)
        x=e
def aim(z,a,b):
    """붉은 조준선: 바닥을 가로질러 숨을 자리에 먼저 닿는다"""
    z.line('#e8362c',.062,.86,[a,b],n=1)
    for u,v in((.22,.0),(.0,.22)): z.line('#ff4a3c',.06,.90,[(b[0]-u,b[1]-v),(b[0]+u,b[1]+v)],n=1)
def z1():
    """객차가 지나는 플랫폼: 한 선로에 다른 시대 넷이 구겨져 실려 왔다. 승강장엔 두고 간 짐과 지워진 역 이름"""
    z=Z(1);S=Slots(z,[(70.94,22.44,2.4),(22.19,59.94,2.4),(36.64,54.58,2.0),(37.98,8,2.0),(38.5,8,1.6),(38.5,23.5,1.6),(38.5,53.5,1.6)]);H=Slots(z);Y=5.35
    track(z,3.2,73.8,3.85)
    car(z,'re_car0',11.4,Y);z.solid(11.8,Y+1.0,13.6,Y+1.95);car(z,'re_car1',27.0,Y);car(z,'re_car2',49.2,Y);z.solid(46.9,Y+1.0,49.6,Y+1.9);car(z,'re_car3',65.0,Y)
    x=3.2
    while x<73.7: e=min(x+8,73.8);z.decal(D+'tactile.webp',x,7.55,e,8.05);x=e
    z.decal(D+'scorch.webp',9.8,6.4,15.0,10.4).decal(D+'scorch.webp',62.2,3.6,68.4,7.8)
    z.glow(12.7,7.6,3.0,2.2,'#ff8a4a',.22).glow(48.2,7.9,3.6,2.6,'#a9c8ff',.26).glow(65.6,7.4,4.2,2.2,'#e8a45c',.20).glow(27.2,7.6,3.0,2.0,'#c8c4ba',.12)
    z.lamp(None,12.7,7.8,2.8,(1,.52,.30)).lamp(None,48.2,8.0,3.0,(.62,.78,1.0)).lamp(None,65.6,7.6,2.8,(1,.66,.36))
    for x,y in((21.0,9.6),(56.8,9.6)): lamp(z,x,y)
    obj(z,'re_buffer_n',5.0,Y);obj(z,'re_bags',33.6,9.3);obj(z,'re_sign_n',40.6,4.3)
    # 승강장(가운데 방): 기둥 줄, 안내판과 역명판, 긴 의자
    for x in(10,22,50,62): obj(z,'re_pillar_n',x,20.6)
    H.wall('re_timetable',(29,18),'n',hang=1.18,maxd=5);H.wall('re_timetable',(56,18),'n',hang=1.18,maxd=5)
    S.wall('re_pbench',(16,18),'n',maxd=4,gap=.3);S.wall('re_pbench',(27.5,18),'n',maxd=5,gap=.3);S.wall('re_pbench',(66,18),'n',maxd=4,gap=.3);S.wall('re_pbench',(3,24),'w',maxd=4,gap=.3)
    obj(z,'re_clock_n',44.6,20.8);obj(z,'re_bags',18.9,20.3);obj(z,'re_rubble0',33.0,20.9);z.decal(D+'cracks.webp',30.4,19.0,36.2,24.0)
    for x,y in((16,23.2),(28.6,23.6),(44.2,23.4),(57.4,23.2),(68.6,20.6)): lamp(z,x,y)
    # 대합실: 매표소, 개찰구, 등을 맞댄 긴 의자, 떨어진 천장
    S.wall('re_booth',(21,44),'n',maxd=5,gap=.3);obj(z,'re_gate_n',36.7,46.4);z.glow(21.4,46.3,2.4,1.8,'#ffcf92',.30);z.lamp(None,21.4,46.4,2.6)
    S.wall('re_sign',(51.5,44),'n',maxd=5,gap=.3)
    for x,y in((23.4,51.6),(23.4,54.8),(49.0,51.6),(49.0,54.8)): obj(z,'re_pbench_n',x,y)
    for x,y in((29.4,50.0),(43.6,50.0),(29.4,57.2),(43.6,57.2)): obj(z,'re_pillar_n',x,y)
    obj(z,'re_bags',52.6,53.2);obj(z,'re_rubble1',56.4,49.4);z.decal(D+'cracks.webp',53.6,47.2,59.4,52.2)
    for x,y in((23.6,57.6),(34.6,51.6),(49.6,48.6),(56.2,56.0)): lamp(z,x,y)
    z.edge(3.4,.55);z.d['dark']=0x050607;z.d['clue']='steel';return z
def z2():
    """무너진 계단의 생존자: 숨을 자리마다 붉은 선이 먼저 와 있다. 난간에 걸린 것은 빈 소매가 아니라 사람의 팔이어야 했다"""
    z=Z(2);S=Slots(z,[(68.19,22.44,2.4),(23.19,59.94,2.4),(36.66,54.14,2.0),(38.13,8,2.0),(35.7,22.61,2.0)]);Y=5.35
    # 선로 쪽: 탈선한 포탑 객차, 선로가 끊긴 구멍, 대차가 받친 둘째 객차
    track(z,3.2,19.2,3.85);track(z,30.6,70.8,3.85);z.decal(D+'abyss.webp',17.6,3.15,32.6,7.75);z.solid(19.0,3.2,31.2,7.1)
    z.decal(D+'footplates.webp',18.8,7.2,31.6,9.6);car(z,'re_guncar',11.0,Y);car(z,'re_car1',45.6,Y);obj(z,'re_cart_n',44.4,8.3);z.glow(43.4,8.9,1.8,1.4,'#5aa8ff',.30);z.lamp(None,43.4,9.0,2.2,(.45,.70,1.0))
    obj(z,'re_railing_n',28.4,8.0);obj(z,'re_turret_c',55.4,8.4);z.decal(D+'scorch.webp',52.8,6.2,58.0,10.4).decal(D+'scorch.webp',7.0,6.6,12.4,10.6).decal(D+'cracks.webp',58.6,4.2,64.6,9.2)
    obj(z,'re_rubble0',61.6,5.4);z.glow(11.4,7.9,3.0,2.2,'#ff5a3a',.16)
    for x,y in((16.4,10.2),(36.0,5.2),(52.0,10.0),(66.0,9.4)): lamp(z,x,y)
    # 맞은편 승강장: 숨을 기둥과 조준선. 기둥 하나는 이미 부서졌다
    C=((9.4,21.4),(18.6,22.8),(50.0,21.4),(59.4,22.8));B=(28.2,21.6);W0=(64.4,20.0)
    for x,y in C: obj(z,'re_cpillar',x,y)
    obj(z,'re_cpillarb',*B)
    for (x,y),s in zip((*C[:2],B,*C[2:]),((44.0,25.9),(44.0,25.9),(44.0,25.9),(44.0,25.9),(44.0,25.9))): d=math.hypot(x-s[0],y-s[1]);aim(z,s,(x+(s[0]-x)/d*.95,y+(s[1]-y)/d*.95))
    obj(z,'re_stairrub_n',14.2,21.0);obj(z,'re_rubble1',23.6,19.6);
    z.decal(D+'cracks.webp',25.2,19.4,31.4,24.4).decal(D+'scorch.webp',25.6,20.0,31.0,24.0).decal(D+'scorch.webp',54.0,18.6,58.8,22.4);obj(z,'re_stairrub_n',54.8,21.0)
    for x,y in((12.4,25.6),(32.6,19.9),(45.8,20.4),(63.0,25.0)): lamp(z,x,y,2.8,.15)
    # 계단 아래: 무너져 내린 층계와 돌 더미
    obj(z,'re_stairrub_n',21.6,47.2);obj(z,'re_stairrub_w',18.4,53.4);obj(z,'re_stairrub_n',49.0,47.2);obj(z,'re_rubble0',26.6,48.6);obj(z,'re_rubble1',53.4,48.4);obj(z,'re_cart_w',47.4,55.4);z.glow(46.9,56.8,1.8,1.5,'#5aa8ff',.28);z.lamp(None,46.9,57.0,2.2,(.45,.70,1.0))
    for x,y in((28.6,55.6),(53.2,53.4)): obj(z,'re_cpillar',x,y)
    z.decal(D+'cracks.webp',22.0,49.2,28.4,54.4).decal(D+'cracks.webp',48.8,48.6,55.2,53.6).decal(D+'scorch.webp',17.0,50.4,22.8,55.0)
    for x,y in((25.4,52.0),(38.2,48.0),(44.2,50.8),(33.0,58.4)): lamp(z,x,y,2.8,.16)
    z.edge(3.4,.60);z.d['dark']=0x060505;z.d['clue']='steel';return z
def z3():
    """승전식: 아무도 죽지 않았다고 적힌 깃발 아래 얼굴 없는 군악대. 조명 틀은 이미 기울었다"""
    z=Z(3);S=Slots(z,[(56.25,56.25,2.6),(43.5,40.5,1.8),(34.5,30.75,1.8)]);cx=cy=17.25
    for x in(8.4,12.6,21.9,26.1): z.hang('re_banner_n','n',x,.62)
    for y in(8.4,12.6,21.9,26.1): z.hang('re_banner_w','w',y,.62)
    for k,x in zip((3,1,0,2,0,1,3),(9.6,12.1,14.6,17.25,19.9,22.4,24.9)): obj(z,'re_band%d_a'%k,x,5.6)
    for k,y in zip((1,0,3,2,3,0,1),(9.6,12.1,14.6,17.25,19.9,22.4,24.9)): obj(z,'re_band%d_b'%k,5.6,y)
    z.decal(D+'runner.webp',15.55,6.6,18.95,15.0)
    for a,x,y in(('n',7.3,6.7),('n',27.6,6.7),('w',6.7,27.6),('n',28.2,17.4),('w',17.4,27.2)): obj(z,'re_spot_'+a,x,y);z.glow(x+(.6 if a=='n' else 1.4),y+(1.5 if a=='n' else .6),2.4,2.0,'#ffe9bf',.26);z.lamp(None,x+.7,y+1.0,2.2,(1,.88,.66))
    z.put('re_rig_n',17.2,11.9,up=30);[z.glow(17.0+q,11.9+.42*q,1.5,1.25,'#ffeac4',.30) for q in(-1.35,0,1.35)];z.glow(cx,cy,6.0,5.0,'#ffe2b4',.20);z.lamp(None,cx,cy+3.6,3.0,(1,.88,.66))
    obj(z,'re_onedesk_n',25.3,10.4);z.glow(25.3,11.2,2.2,1.8,'#ff4a36',.26);z.lamp(None,25.3,11.2,2.2,(1,.42,.32))
    z.decal(D+'cracks.webp',21.4,20.6,27.8,25.8);obj(z,'re_cables_n',24.5,23.4);z.decal(D+'medals.webp',18.4,18.8,22.4,21.8)
    obj(z,'re_rubble1',10.4,24.6)
    # 앞방: 줄에서 빠진 나팔수 하나와 접어 둔 깃발
    H=Slots(z);H.wall('re_banner',(50.0,45),'n',hang=.62,maxd=4);z.hang('re_banner_w','w',50.2,.62,face=48.12);z.hang('re_banner_w','w',54.0,.62,face=48.12);obj(z,'re_band0_b',49.6,52.1);obj(z,'re_spot_n',50.6,47.4);z.glow(51.2,48.9,2.4,2.0,'#ffe9bf',.24);z.lamp(None,51.2,48.8,2.4,(1,.88,.66));lamp(z,57.6,50.4)
    z.edge(4.6,.55);z.d['dark']=0x060304;z.d['clue']='stone';return z
def z4():
    """마지막 객차: 낡은 벤치와 점검 키트. 빈자리 위에 모인 살색 얼룩은 끝내 얼굴이 되지 않는다"""
    z=Z(4);S=Slots(z,[(5.25,20.25,2.2),(42.75,20.25,2.2),(15.4,7.14,1.4),(30.29,31.34,1.4),(22.83,20,1.8),(11.3,10.02,1.4)])
    # 통로: 북쪽 벽을 따라 마주 보는 자리, 창, 그물 선반
    for x in(20.8,24.6,28.4,32.2,36.0): obj(z,'re_seat0',x,16.95);obj(z,'re_seat1',x+1.9,16.95);z.hang('re_trainwin_n','n',x+.95,.98,face=16.12)
    for x in(22.8,30.4): z.hang('re_rack_n','n',x+1.0,2.26,face=16.12)
    for x in(25.6,30.0): obj(z,'re_seat0',x,21.85);obj(z,'re_seat1',x+1.9,21.85)
    for x in(12.0,14.6): obj(z,'re_seat0',x,21.80)
    obj(z,'re_seat0',5.6,16.95);z.hang('re_trainwin_n','n',6.4,.98,face=16.12)
    for x in(8.0,14.0,20.0,26.0,32.0,38.0): z.put('re_strap_n',x,19.4)
    p=S.wall('re_leverdoor',(3,20.2),'w',maxd=4,gap=.05) or S.wall('re_leverdoor',(3,18.4),'w',maxd=4,gap=.0);S.wall('re_leverdoor',(41.8,16),'n',maxd=3,gap=.05)
    for x in(19.2,39.6): z.hang('re_emlamp_n','n',x,1.9,face=16.12)
    for x in(8.6,20.4,30.0,39.4): z.glow(x,19.6,3.2,2.2,WARM,.17);z.lamp(None,x,19.6,2.8)
    # 열린 칸: 벤치와 점검 키트
    obj(z,'re_kitbench_n',14.0,4.6);z.glow(14.0,5.3,2.6,2.0,'#ffd9a0',.34);z.lamp(None,14.0,5.4,2.6);z.hang('re_trainwin_n','n',10.0,.98,face=3.12);z.hang('re_trainwin_n','n',18.2,.98,face=3.12);z.hang('re_emlamp_n','n',12.0,1.9,face=3.12)
    obj(z,'re_wreckseat',8.2,5.6);z.hang('re_trainwin_w','w',9.6,.98,face=6.12)
    z.glow(9.6,9.2,2.2,1.8,WARM,.12);z.lamp(None,9.6,9.2,2.2)
    # 빈자리 위의 얼룩, 의자 밑에 웅크린 이
    obj(z,'re_pbench_n',31.0,28.6);z.put('re_smudge_n',31.8,29.45,up=14.0);z.glow(31.0,29.3,2.4,1.8,'#ffcdb0',.30);z.lamp(None,31.0,29.4,2.4)
    obj(z,'re_seat0',25.0,33.4);obj(z,'re_huddled',25.9,34.9);z.hang('re_trainwin_w','w',33.4,.98,face=24.12);z.hang('re_emlamp_w','w',30.4,1.9,face=24.12);z.glow(25.8,34.4,2.2,1.9,WARM,.20);z.lamp(None,25.9,34.2,2.2);obj(z,'re_bags',26.6,29.4);obj(z,'re_bags',17.3,16.95);obj(z,'re_bags',10.0,16.9);z.hang('re_rack_n','n',7.4,2.26,face=16.12)
    z.edge(2.6,.52);z.d['dark']=0x060504;z.d['clue']='wood';return z
def zones(tab):
    import setkit as K
    global TAB;TAB=tab
    T={1:(78,(.98,1.0,.97),(214,220,214)),2:(72,(1.04,.99,.95),(216,208,204)),3:(81,(1.06,1.0,.93),(216,196,196)),4:(74,(1.08,1.0,.88),(226,214,194))}
    for k,(L,h,w) in T.items(): i='sz115-RE-%d'%k;LOOK[i]=K.tint(LOOK[i],L,h,w)
    return [z4(),z3(),z2(),z1()]

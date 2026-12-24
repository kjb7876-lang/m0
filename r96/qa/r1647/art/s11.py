# 사몽·역행·엔딩 보스 고유 스킬 입체 (4) : 백색 손님 · 재판관 · 종이 왕 · 첫 번째 나팔
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
from s9 import grid,solidify,copy,mixh,reach
from s10 import cut
from s7 import m_glass
def star(mat,R,th): P=[]; [P.append((math.sin(i*math.pi/5)*(R if i%2==0 else R*.42),math.cos(i*math.pi/5)*(R if i%2==0 else R*.42))) for i in range(10)]; return extr('star',P,th,mat,bev=R*.08)
def clap(f): # 백색 손님: 흰 장갑 낀 두 손이 마주쳐 '짝' 하는 순간 서리가 터져 나오고, 손은 그대로 얼어 금이 가 부서진다
    fz=ramp(f,10,13.2); wh=m_plain(mixh('#b9b1a3','#8fb4c6',fz),.72-.46*fz,spec=.3+.4*fz); wh.b.inputs['Coat Weight'].default_value=.0; cu=m_plain('#141a30',.7); go=m_gold('#2a1c0a','#a07a34','#f4d690',.26); ic=m_glass('#a8d4e6',.55,.10) if 0 else m_plain('#8fb6c8',.12,emit='#4a7a90',es=.25,spec=.8); up=eo(ramp(f,.2,4.8),2); ap=(.50*eo(ramp(f,3.0,6.4),2)+.16*ramp(f,6,8.4)+.02*math.sin(f*1.9))*(f>3)*(1-ei(ramp(f,8.2,10),2.6)); q0=quake(f,.05); br=ei(ramp(f,13.4,19),1.4); fall=ei(ramp(f,17.5,23)); hd=reach(wh,.10,.13)
    for s in (-1,1):
        o=[copy(hd)]; o[0].scale=(1,1,1)
        if s<0: o[0].scale=(-1,1,1)
        for k in (-1,0,1): o.append(tube('ln',[(k*.075,.088,.02),(k*.088,.092,.16),(k*.100,.082,.29)],.010,cu if 0 else wh,6)) # 손등의 세 줄 솔기
        o+=[lathe('cf',[(.085,-.10),(.128,-.12),(.150,-.30),(.178,-.46),(.180,-.72),(.10,-.74)],cu,36),prim('tor',go,major_radius=.156,minor_radius=.017,location=(0,0,-.32)),prim('tor',go,major_radius=.166,minor_radius=.013,location=(0,0,-.38)),prim('sph',go,radius=.032,location=(0,.172,-.52),segments=12,ring_count=8),prim('sph',go,radius=.032,location=(0,.176,-.63),segments=12,ring_count=8)]
        g=group(o,(0,0,0),(0,0,0),1.30); e=node(g); e.rotation_mode='ZYX' # 손바닥(-y)이 서로를 본다
        put(e,(s*(.085+ap+.10*q0+.30*br),-.02*s,.80-1.5*(1-up)-.65*br-1.3*fall),(.10*s*0,s*(-.10+.34*(ap/.62)+.70*br),s*(-math.pi/2)*-1),1)
        for v in (e,): pass
    bpy.data.objects.remove(hd,do_unlink=True)
    turn=.62; objs=[x for x in bpy.context.scene.objects if x.type=='EMPTY' and x.parent is None]
    root=group(objs,(0,0,0),(0,0,turn),1)
    k=eo(ramp(f,10,12.6),2)*(1-ei(ramp(f,15,20.5),1.5)); r=random.Random(8)
    for i in range(26): # 마주친 자리에서 사방으로 자라는 얼음 바늘
        a=i*math.tau/26+r.uniform(-.1,.1); el=r.uniform(-.5,1.1); L=r.uniform(.42,.98)*k; d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el)*.85,math.sin(el))); p=Vector((0,0,1.02-.9*fall))
        if L>.05: t=tube('ice',[p+d*.12,p+d*(.12+L*.35),p+d*(.12+L)],[.012,.050*r.uniform(.7,1.4)*k+.004,.002],ic,5); [setattr(q,'use_smooth',False) for q in t.data.polygons]
    for i in range(18): # 바닥에 번지는 서리 가시
        a=i*math.tau/18; L=(.45+.35*((i*5)%7)/7)*k; p=Vector((math.cos(a)*.30,math.sin(a)*.24,.0))
        if L>.05: t=tube('fr',[p,p+Vector((math.cos(a)*L*.6,math.sin(a)*L*.5,.06)),p+Vector((math.cos(a)*L*1.1,math.sin(a)*L*.9,.16+.12*(i%3)))],[.045,.038,.003],ic,5); [setattr(q,'use_smooth',False) for q in t.data.polygons]
    for i in range(9): # 떨어져 나간 별 훈장
        t=(f-10-.18*i)/16; a=i*2.4+.4; v=1.0+.28*(i%4); s=(.075+.02*(i%3))*(1-ramp(f,17,21))
        if t<=0 or s<.02: continue
        z,l=fall_at(1.0,1.2+.42*(i%4),t,4.2,.05); q=star(go,s,.028); put(q,(math.cos(a)*(.15+v*min(t,.62)),math.sin(a)*(.10+v*min(t,.62))*.62,z),((t*11+i)*(1-l)+1.35*l,(t*7)*(1-l),i),1)
    chunks(f,13.2,16,4,ic,size=(.03,.085),speed=(.9,2.2),up=(1.2,2.8),src=.3)
def gavelruler(f): # 재판관: 눈금 새긴 손잡이의 의사봉이 책장 같은 바닥을 내리치면, 종이가 양쪽으로 넘어가며 칼날처럼 일어서고 자의 손잡이가 부러진다
    wd=m_plain('#26120a',.38,spec=.5); wd2=m_plain('#4a2412',.42,spec=.4); br=m_gold('#1e140a','#8a662c','#e8c47c',.28); ru=m_pale('#4a3a1c','#a88a4c','#dcc488',.5); tk=m_plain('#120a06',.8); pa=m_pale('#6a6252','#b9ae96','#e6dcc4',.9); kn=m_pale('#8a867c','#d8d2c4','#fbf8f0',.5); lea=m_plain('#1c0a0c',.6)
    up=eo(ramp(f,.3,5.4),2); d=ei(ramp(f,7.2,10),2.6); an=(-1.24*up-.12*ramp(f,4,7.6)-.03*math.sin(f*1.4))*(1-d); q0=quake(f,.05); sn=eo(ramp(f,11.0,16),1.6)*(f>11); fall=ei(ramp(f,17.8,23)); hit=ramp(f,10,10.6)
    # 바닥: 펼친 책. 맞는 순간 책장이 부채처럼 넘어간다
    bk=[cube(lea,(1.86,1.16,.05),(0,0,.02),bev=.02)]; n=9
    for s in (-1,1):
        for i in range(n):
            t0=10+.28*i; k=eo(ramp(f,t0,t0+3.4),1.8); kb=ei(ramp(f,14.5+.2*i,20)); th=(.05+.012*i)*(1-k)+k*(1.95-.15*i)*(1-kb)+kb*.10; bend=(.10+.42*math.sin(k*math.pi)*(1-kb))
            def P(u,v,th=th,bend=bend,s=s,i=i): a=th-bend*(1-u)*1.1+bend*.55; r_=u*.88; x=r_*math.cos(th*.92+bend*(u-.5)*1.3); z=r_*math.sin(max(0,th*.92+bend*(u-.5)*1.3)); return (s*(.012*i*0+x),(v-.5)*1.04,.055+.010*(n-i)*(1-k)+z)
            if i<6 or k>0: q=solidify(grid('pg',P,14,8,pa),.010); bk.append(q)
            if k<.4 and i==n-1:
                for j in range(7): bk.append(tube('ln',[(s*x,.36-.12*j,.075+.010*0+P(x/.88,.5)[2]-.052) for x in (.14,.42,.72)],.0075,tk,4)) if k<=0 else None
    put(node(group(bk)),(0,.02,-.12*(1-eo(ramp(f,0,2.4)))-.35*fall),(0,0,.10),eo(ramp(f,0,2.6))*.98+.02)
    # 의사봉: 손잡이 끝이 축. 머리는 오른쪽에서 가운데로 떨어진다
    def head(): 
        o=[lathe('hd',[(0,-.36),(.21,-.36),(.245,-.33),(.245,-.26),(.205,-.235),(.215,-.10),(.225,0),(.215,.10),(.205,.235),(.245,.26),(.245,.33),(.21,.36),(0,.36)],wd2,44)]+[prim('tor',br,major_radius=.214,minor_radius=.022,location=(0,0,z)) for z in (-.17,.17)]+[prim('tor',br,major_radius=.236,minor_radius=.014,location=(0,0,z)) for z in (-.345,.345)]; return o
    L=1.30
    def ruler(a,b): # 눈금이 새겨진 납작한 손잡이
        o=[cube(ru,(b-a,.045,.135),((a+b)/2,0,0),bev=.008)]
        for i in range(int(L/.05)+1):
            x=i*.05
            if a+.012<x<b-.012: h=.075 if i%5==0 else .042; o.append(cube(tk,(.010,.006,h),(x,-.025,.066-h/2),bev=0))
        return o
    piv0=Vector((-1.10,-.10,.30)); 
    if sn<=0:
        o=ruler(.0,L-.02); h=head(); hg=group(h,(L,0,0),(0,0,0)); o.append(hg); o.append(cube(br,(.10,.075,.17),(.03,0,0),bev=.012)); g=group(o); put(node(g),piv0+Vector((0,0,.03+.5*q0)),(0,an-.02+q0*.8,.05),1)
    else: # 부러진 손잡이: 짧은 쪽이 튀고 머리는 구른다
        o=ruler(.0,.62); o.append(cube(br,(.10,.075,.17),(.03,0,0),bev=.012)); [o.append(thorn((.60,0,z),(1,.1*k_,.25*k_),.15,.020,ru)) for k_,z in ((-1,-.04),(0,.0),(1,.045))]; g=group(o); z,l=fall_at(.30,2.5,(f-11)/16,3.8,.08); put(node(g),(-.94+.30*sn,-.12-.30*sn,z-.4*fall),(.5*sn,-2.6*sn*(1-.2*l),-.5*sn),.96)
        o=ruler(.70,L-.02); h=head(); o.append(group(h,(L,0,0),(0,0,0))); [o.append(thorn((.72,0,z),(-1,.1*k_,.3*k_),.15,.020,ru)) for k_,z in ((-1,.04),(0,.0),(1,-.045))]; g=group(o,(-L,0,0),(0,0,0)); z=.30+.34*math.sin(min(1,ramp(f,11,14.5))*math.pi)*(f<14.5); put(node(node(g)),(.20+.34*sn,-.10-.24*sn,z-.08*sn-.6*fall),(.9*sn,.62*sn,.5*sn),1)
    r=random.Random(5)
    for i in range(18): # 칼날이 된 종이: 솟았다가 비처럼 내리꽂힌다
        t0=10.1+.16*(i%6); t=(f-t0)/16; a=i*2.399; R=.30+.72*math.sqrt((i+.5)/18); x,y=math.cos(a)*R,math.sin(a)*R*.62
        if t<=0: continue
        z=.10+4.6*t-7.4*t*t; s=.17*(1-ramp(f,18,21)); dn=ramp(t,.20,.40)
        if s<.02: continue
        if z<.12 and t>.3: z=.12
        q=extr('kn',[(0,-s*1.7),(s*.36,-s*.5),(s*.30,s*1.2),(-s*.30,s*1.2),(-s*.36,-s*.5)],.012,kn,bev=0); put(q,(x*(.4+min(1,t*2.6)*.6),y*(.4+min(1,t*2.6)*.6)-.04,z+s*.9),(.12*math.sin(i),math.pi*(1-dn)+.22*math.sin(i*1.7),i*1.3+t*5*(1-dn)),1)
def papercastle(f): # 종이 왕: 접힌 종이 성이 펴지며 일어서 길을 막고, 도장도 이름도 없는 계약서로 구겨져 찢겨 날린다
    pa=m_pale('#6e6654','#c2b79e','#ece3cc',.92); pb=m_pale('#4e483a','#9a9078','#c8bd a0'.replace(' ',''),.92); go=m_gold('#4a340e','#c89a3a','#ffe49a',.24); dk=m_plain('#1a130e',.9); rd=m_plain('#6a0c16',.6); u1=back(ramp(f,1.0,6.0),1.2); u2=back(ramp(f,4.0,9.8),1.5); u3=back(ramp(f,7.6,10.2),2.2); cr=ei(ramp(f,11.4,18),1.25); fall=ei(ramp(f,17.5,23)); q0=quake(f,.05); o=[]; rr=random.Random(2); noise=[[rr.uniform(-1,1) for _ in range(64)] for _ in range(3)]
    def crum(co,k,sd): # 구겨짐: 접힌 면마다 다르게 어긋난다
        i=int((co.x*3.1+co.z*4.3+sd*7)*2)%64; j=int((co.x*5.7-co.z*3.7+sd*3)*2)%64; return Vector((co.x*(1-.34*k)+.16*k*noise[0][i],co.y+.26*k*noise[1][j],co.z*(1-.62*k)+.12*k*noise[2][i]))
    def wall(w,h,x,y,yaw,u,mer=5,arch=False,mat=pa,sd=1,win=True,side=False): # 총안을 오려 낸 종이 벽: 아래 접힌 선에서 일어선다
        nx,nz=26,22; mw=w/(mer*2-1)
        def hid(a,b):
            X=a*w; Z=b*h
            if Z>h*.86 and int(X/mw)%2==1: return True
            if arch and abs(X-w/2)<.13 and Z<.30+math.sqrt(max(0,.0169-(X-w/2)**2)): return True
            if win and not arch and abs(X-w/2)<.040 and h*.45<Z<h*.68: return True
            return False
        q=grid('w',lambda a,b:((a-.5)*w,0,b*h),nx*2,nz*2,mat,hide=hid); E=[]
        for v in q.data.vertices: v.co=crum(v.co,cr,sd)
        solidify(q,.018); L=[q]
        for i in range(mer*2-1): # 금박 테두리
            z=h if i%2==0 else h*.86; a,b=(i*mw-w/2+.004,(i+1)*mw-w/2-.004); L.append(tube('gd',[crum(Vector((X,-.014,z-.006)),cr,sd) for X in (a,(a+b)/2,b)],.013,go,6))
        for z in (.10,.72): L.append(tube('gl',[crum(Vector((-w/2+w*i/12,-.014,h*z)),cr,sd) for i in range(13)],.0085,go,5))
        for s in (-1,1): L.append(tube('ge',[crum(Vector((s*(w/2-.006),-.012,h*.86*i/8)),cr,sd) for i in range(9)],.0095,go,5))
        g=group(L); put(g,(0,0,0),(-(1-u)*(.42 if side else 1.50),0,0),(1,1,max(.02,min(1.06,u))) if side else 1); e=node(g); put(e,(x,y,.012),(0,0,yaw),1); o.append(e)
    def tower(x,y,w,h,u,sd): # 네모 기둥 탑: 앞면과 옆면, 접은 지붕
        for (dx,dy,yaw) in ((0,-w/2,0),(w/2,0,math.pi/2),(-w/2,0,-math.pi/2)): wall(w,h,x+dx,y+dy,yaw,u,3,False,pa if yaw==0 else pb,sd+int(yaw*2),True,yaw!=0)
        if u>.75 and cr<.55:
            k=ramp(u,.75,1)*(1-ramp(cr,.2,.55)); V=[(x-w*.62,y-w*.62,h),(x+w*.62,y-w*.62,h),(x+w*.62,y+w*.62,h),(x-w*.62,y+w*.62,h),(x,y,h+.46*k)]; q=obj('rf',V,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],rd,False); solidify(q,.014); o.append(q); o.append(tube('fp',[(x,y,h+.44*k),(x,y,h+.44*k+.20)],.010,go,6)); fl=extr('fl',[(0,0),(.17,.045+.02*math.sin(f*1.3)),(0,.10)],.008,rd,bev=0); fl.location=(x+.008,y,h+.44*k+.09); o.append(fl)
    wall(1.10,.92,0,-.06,0,u2,6,True,pa,3); wall(.86,1.18,0,.26,0,u1,5,False,pb,5); tower(-.70,.02,.34,1.18,u1,1); tower(.70,.02,.34,1.18,u2,2)
    if u3>.05 and cr<.7: # 한가운데의 빈 왕관
        k=u3*(1-ramp(cr,.3,.7)); c=[tube('cr',[(math.cos(i*math.tau/36)*.20,math.sin(i*math.tau/36)*.20,0) for i in range(37)],.022,go,8)]+[thorn((math.cos(i*math.tau/7)*.20,math.sin(i*math.tau/7)*.20,0),(math.cos(i*math.tau/7)*.35,math.sin(i*math.tau/7)*.35,1),.24,.050,go) for i in range(7)]; g=group(c); put(g,(0,.10,1.30+.20*k+.03*math.sin(f)),(-.05,.05,f*.12),max(.01,k)); o.append(g)
    e=group(o); put(e,(-.04,.05,q0*.25-1.1*fall),(0,q0*.12,.14),.97*(1-.06*cr))
    r=random.Random(9)
    for i in range(20): # 찢겨 날리는 빈 계약서
        t0=(9.8 if i<5 else 12.0+.22*(i-5)); t=(f-t0)/16; a=r.uniform(0,6.28); v=r.uniform(.6,1.7); w=r.uniform(.10,.17)*(1-ramp(f,18.5,21.5))
        if t<=0 or w<.02: continue
        x=math.cos(a)*(.2+v*t); y=math.sin(a)*(.15+v*t*.6)-.12; z=.55+r.uniform(-.3,.5)+(1.7*t-1.9*t*t)+.05*math.sin(f+i); z=max(.03,z)
        q=solidify(grid('sh',lambda u,vv,w=w,i=i:((u-.5)*w*1.4,(vv-.5)*w*2,.05*math.sin(u*4+i)+.03*math.sin(vv*5+i)),5,6,pa if i%3 else pb),.008); put(q,(x,y,z),(t*6+i,t*4+i*.7,i*1.1),1)
        g_=tube('sg',[(-w*.55,-w*.55,.03),(w*.45,-w*.55,.03)],.006,go,4); g_.parent=q
def firsthorn(f): # 첫 번째 나팔: 학교 종, 병원 경보등, 열차 경적, 호텔 비상벨이 엉겨 붙은 녹슨 나팔이 숨을 들이켰다가 '빠앙' 하고 터뜨린다
    ta=m_gold('#0e0a08','#4c3820','#9a7a48',.42); tb=m_steel('#0c0a08','#3e342a','#8a7a62',rust=.5,rough=.45); rd=m_plain('#5a0c10',.35,spec=.5); em=m_emit('#e01822',.4+2.0*ramp(f,8.5,10)*(1-ramp(f,13,18)),'#4a0608'); dk=m_plain('#030202',.9); bz=m_gold('#1a1006','#7a5a28','#d0a860',.3); up=eo(ramp(f,.2,5),2); inh=ramp(f,5.5,9.2)*(1-ramp(f,9.2,10)); bl=back(ramp(f,9.3,10.8),2.2)*(1-.25*ramp(f,12,15)); sp=eo(ramp(f,11.4,17),1.7)*(f>11.4); fall=ei(ramp(f,17.5,23)); q0=quake(f,.07,3.1); sw=1+.10*inh
    # 관: 땅에서 솟아 한 바퀴 감기고 앞을 향해 벌어진다
    P=spline([(-.70,.42,-.35),(-.80,.38,.35),(-.62,.34,.98),(-.18,.28,1.16),(.12,.20,.80),(-.10,.12,.42),(-.44,.02,.54),(-.40,-.10,.92),(-.12,-.20,1.06)],70); R=[(.060+.052*(i/69)**1.5)*(1+.35*math.exp(-((i-(f-5.5)*18)/7)**2)*(5<f<10)) for i in range(70)]; o=[tube('pp',P,R,ta,18)]
    for i in range(6,66,10): t=(P[i+1]-P[i-1]).normalized(); q=prim('tor',tb,major_radius=R[i]*1.12,minor_radius=.020,location=P[i]); q.rotation_euler=t.to_track_quat('Z','Y').to_euler(); o.append(q)
    D=(Vector((.80,-.52,.16))).normalized(); B=P[-1]; Q=D.to_track_quat('Z','Y'); X,Y=Q@Vector((1,0,0)),Q@Vector((0,1,0))
    op=(1-.34*inh)*(1+.22*bl); n=6 # 나팔 입: 여섯 장으로 갈라진다
    def bellp(u,v,k=None): a=v*math.tau; r=(.105+.50*u**2.6*op+.055*u); z=.62*u-.05*u**6+.10*bl*u; r*=1+.03*math.sin(a*6+f)*u; return r*math.cos(a),r*math.sin(a),z
    for k in range(n):
        a0=k*math.tau/n+.3; cs,sn_=math.cos(a0+math.pi/n),math.sin(a0+math.pi/n)
        def F(u,v,a0=a0,cs=cs,sn_=sn_): x,y,z=bellp(u,(a0+v*math.tau/n)/math.tau); h=sp*max(0,u-.25)**1.3; x+=cs*h*.52; y+=sn_*h*.52; z-=h*.95; p=B+X*x+Y*y+D*z; return (p.x,p.y,max(p.z,.02))
        q=solidify(grid('bl',F,20,9,ta),.030); o.append(q); E=[Vector(F(1,j/9)) for j in range(10)]; o.append(tube('rm',E,.026,bz,8))
        if sp>.02: o.append(tube('ck',[Vector(F(j/12,0)) for j in range(3,13)],.010*(1-ramp(f,15,18))+.001,em,5))
    if sp<.5: q=prim('sph',dk,radius=.115,location=B+D*.10,segments=18,ring_count=12); o.append(q); o.append(prim('sph',em,radius=.075+.03*bl,location=B+D*.16,segments=14,ring_count=10))
    # 엉겨 붙은 작은 소리들
    def small(p,d,s,m,m2): # 작은 나팔
        q=lathe('sm',[(.045,0),(.05,.16),(.075,.28),(.15,.40),(.165,.41),(.14,.385),(.065,.27),(.0,.20)],m,26); q.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); q.location=p; q.scale=(s,)*3; return q
    j=.02*math.sin(f*5)*(9<f<15); o+=[small(P[17]+Vector((-.03,-.05,.05)),(-.72,-.50,.48),1.15*sw,tb,dk),small(P[27]+Vector((.0,-.02,.06)),(-.10,-.45,.90),1.15*sw,ta,dk)]
    b=lathe('sb',[(0,.24),(.035,.24),(.05,.20),(.12,.16),(.15,.05),(.185,.0),(.165,-.005),(.13,.03),(0,.04)],bz,30); b.location=P[38]+Vector((.10,-.12,-.30)); b.rotation_euler=(.3*math.sin(f*2.2)*(8<f<16),.25+.4*math.sin(f*2.6)*(8<f<16),0); o.append(b) # 학교 종
    g_=[lathe('fb',[(0,.09),(.06,.088),(.13,.06),(.155,.0),(0,.0)],rd,30),prim('sph',bz,radius=.030,location=(0,0,.095),segments=10,ring_count=8)]; g=group(g_); g.location=P[33]+Vector((.05,-.10,.06)); g.rotation_euler=(1.35+j*3,0,j*4); o.append(g) # 호텔 비상벨
    lp=[lathe('lb',[(0,.0),(.085,.0),(.085,.07),(.065,.14),(0,.165)],em,24),prim('tor',tb,major_radius=.088,minor_radius=.018,location=(0,0,.0))]; g=group(lp); g.location=P[10]+Vector((-.02,-.12,.05)); g.rotation_euler=(.35,.45,0); o.append(g) # 병원 경보등
    put(node(group(o)),(.10,0,-1.75*(1-up)-1.6*fall),(q0*.5-.10*inh,q0*.35,q0*.2),(1.04*sw,1.04*sw,1.04*(1-.05*inh)))
    so=m_soil()
    for i in range(8): a=i*.785+.2; k=eo(ramp(f,.8+i%3*.6,4.8))*(1-fall); rock((-.76+math.cos(a)*.26,.40+math.sin(a)*.18,.02),(.07+.04*(i%3))*k+.001,so,i,rot=k,flat=.7)
    chunks(f,10,14,6,tb,size=(.018,.05),speed=(1.2,2.8),up=(1.4,3.2),src=.3)
OBJ={k:globals()[k] for k in ('clap','gavelruler','papercastle','firsthorn')}

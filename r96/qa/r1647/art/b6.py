# R1647 스토리 보스 그림 다시 6(4부 정예 수문장 여덟): 부딪힌 뒤 10~16칸에 부서지고 휘고 무너진다
from b5 import *
def rockbase(objs,an,R): # 바닥에 놓인 것이 테두리를 딛고 기우뚱거린다
    s=1 if an>0 else -1; p=piv(objs,(s*R,0,0)); put(p,(s*R,0,0),(0,an,0),1); return p
def bell2(f): # 51 정오의 종: 땅을 친 종이 테두리를 딛고 크게 울다 금이 가고, 꽃잎처럼 갈라져 쓰러진다. 추가 굴러 나온다
    F0,F1=10.0,12.7
    if f<F0: return s7.bell(f)
    inn=m_gold('#0e0a06','#3a2c18','#8a7044',.6); O=made(s7.bell,10.0); g=empt(O)[0]; rk=[o for o in O if o is not g]; g.rotation_euler=(0,0,.2); an=.26*math.sin((f-10)*2.35)*math.exp(-(f-10)*.10); fl=max(math.exp(-(f-10)*.9),math.exp(-abs(f-11.4)*1.4)); dimall((.5+1.2*fl) if f<F1 else max(.03,.9-.9*ramp(f,F1,15)))
    if f<F1: rockbase([g],an,.66*1.02); bpy.context.view_layer.update()
    else:
        p=rockbase([g],.26*math.sin((F1-10)*2.35)*math.exp(-(F1-10)*.10),.66*1.02); bpy.context.view_layer.update(); cl_=whole(named([p],'Sphere')); rg=whole([o for o in named([p],'Torus') if o.matrix_world.translation.z>1.0]); t=T(f,F1); kill(named([p],'in')); P=cut([p],13,8,inn,c=(0,0,.9),near=.25,jag=.10); throw(P,t,4,c=(0,.05,.0),out=.78,up=(-.3,1.6),spin=3.2,g=15,shrink=1-ramp(f,20.5,23),delay=lambda c:.05*max(0,1.1-c.z)); fly(cl_,t,(.80,-.50,1.0),(0,8,2),g=15,rest=.13,bounce=.35); fly(rg,t,(-.35,-.25,2.0),(2,-5,1),g=16,rest=.06,lay=(.1,-.1,.4))
    for i,o in enumerate(rk): o.location.z+=.07*abs(math.sin((f-10)*2.35))*math.exp(-(f-10)*.2)-.2*ramp(f,19,23)
    chunks(f,9.8,12,5,m_stone(),size=(.03,.09),speed=(1.4,2.8),up=(1.8,3.6),src=.55,life=9); chunks(f,F1,12,9,inn,size=(.02,.05),speed=(1.2,2.8),up=(1.6,3.6),src=.4)
def ices(ic,k,n=14,seed=0,grow_=1.0,flat=True): # 바닥에서 뻗는 얼음 결정들
    out=[]
    for i in range(n):
        a=i*.449+seed; L=(.30+.22*((i*5)%3)/2)*k*(grow_+.35*((i*.618)%1)*(grow_-1)*2)
        if L<.03: continue
        r0=.20+.22*(i%2); b=Vector((math.cos(a)*r0,math.sin(a)*r0*.8,0)); dr=Vector((math.cos(a)*.75,math.sin(a)*.6,1)).normalized(); q=lathe('ic',[(0,-.02),(.080*k,0),(.070*k,L*.6),(0,L)],ic,6); q.location=b; q.rotation_euler=dr.to_track_quat('Z','Y').to_euler(); out.append(q)
        for pp in q.data.polygons: pp.use_smooth=not flat
    return out
def secondhand2(f): # 52 멈춘 초침: 얼음에 붙들린 초침이 한 칸을 넘기려 떨다가 부러지고, 솟았던 얼음이 한꺼번에 깨진다
    F0,F1=10.0,12.8
    if f<F0: return s7.secondhand(f)
    ic=m_liquid('#3a5a68','#9ac4d4','#f0fafc',.12,'#9fd0e0',.12,3); inn=m_liquid('#5a8494','#b4d6e0','#ffffff',.2,'#c8eaf4',.2,4); st=m_steel('#22262c','#6a7280','#dfe6f0',rust=0,rough=.35); O=made(s7.secondhand,10.0); g=empt(O)[0]; rest_(O,[g]); k=eo(ramp(f,9.8,11.4)); gr=1+.75*eo(ramp(f,11.2,F1),2); tk=.16*eo(ramp(f,10.9,11.3))-.13*eo(ramp(f,11.4,11.8))+.24*eo(ramp(f,12.0,12.4))+.02*math.sin(f*11)*ramp(f,10.8,11.2); g.rotation_euler.y=.05+tk*(f<F1)+.12*(f>=F1); C=ices(ic,k,14,0,gr); bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); a,b=halves([g],(0,0,.86),(-.25,0,1),st); fly(a,t,(.75,-.35,2.2),(.8,6.0,.8),g=17,rest=.10,lay=(1.45,1.9,.3),bounce=.32); throw(cut([b[0]],5,3,st,jag=.1),t,3,c=(0,.1,.1),out=.8,up=(0,1.4),spin=5,g=16); throw(cut(C,34,5,inn,jag=.08),t,6,c=(0,.12,.05),out=1.25,up=(.6,3.4),spin=9,g=16,shrink=.95-.95*ramp(f,17.5,21.5))
    chunks(f,9.8,8,5,m_stone(),size=(.03,.07),speed=(.9,2.0),up=(1.8,3.6),src=.25,life=8)
def crackdial2(f): # 54 금 간 시계판: 들린 조각들이 떠올라 거꾸로 휘돌다, 뾰족한 끝을 아래로 세우고 한꺼번에 내리꽂힌다
    F0,F1,F2=11.0,13.6,15.0
    if f<F0: return s7.crackdial(f)
    dg=m_gold('#0e0a06','#3a2c18','#8a7044',.6); O=made(s7.crackdial,F0); G=empt(O)[0]; rest_(O,[G]); bpy.context.view_layer.update(); sh=[c for c in G.children if c.type=='EMPTY']; hd=named([G],'h'); rim=named([G],'Torus'); kill(named([G],'Cylinder')); br=m_gold('#120c06','#4a361a','#a88650',.5); prim('cyl',m_plain('#1c0504',.6,emit='#9c1a12',es=.62*(1-ramp(f,12.8,F2))),vertices=60,radius=.90,depth=.012,location=(0,.05,.012)); sg=1.0+4.2*ei(ramp(f,F0,F1+.6),1.4)
    for R_g,rg_,n_,x_,y_,z_,d_ in ((.43,.36,16,-.34,.24,.050,1),(.31,.25,12,.36,.30,.060,-1),(.27,.21,11,.12,-.24,.050,1),(.20,.15,9,-.42,-.32,.065,-1),(.17,.12,8,.60,-.14,.055,1)): q=s7.gearobj(br,R_g,rg_,.05,n_)[0]; q.location=(x_,.05+y_,z_-.5*ei(ramp(f,20,23))); q.rotation_euler=(math.pi/2,0,d_*sg*.45/R_g); c_=prim('cyl',br,vertices=16,radius=R_g*.20,depth=.07,location=(x_,.05+y_,z_-.5*ei(ramp(f,20,23)))); b_=cube(br,(R_g*1.5,.05,.035),(x_,.05+y_,z_),(0,0,d_*sg*.45/R_g),bev=.008); b2_=cube(br,(.05,R_g*1.5,.035),(x_,.05+y_,z_),(0,0,d_*sg*.45/R_g),bev=.008)
    P=[whole([s]) for s in sh]; r=random.Random(2); t=T(f,F0)
    for i,(e,ce,sz) in enumerate(P):
        a0=math.atan2(ce.y-.05,ce.x); r0=math.hypot(ce.x,ce.y-.05); u=sm(ramp(f,F0,13.3)); dl=.09*(i%4); d=ei(ramp(f,F1+dl,F2+dl),2.2); R1=.60+.26*((i*.618)%1); w=-2.6*ramp(f,F0,F1+dl)**1.4; H=.86+.36*((i*.618+.3)%1); a=a0+w; R_=r0+(R1-r0)*u; z=ce.z+(H-ce.z)*u; z=z+(.27-z)*d; rad=Vector((math.cos(a0),math.sin(a0),0)); q1=rad.rotation_difference(Vector((.30*math.cos(a0),.30*math.sin(a0),1)).normalized()); e.rotation_mode='QUATERNION'; e.rotation_quaternion=Quaternion((0,0,1),w)@Quaternion().slerp(q1,sm(ramp(f,F0+.2,13.2))); k=1-.0*d; e.location=(math.cos(a)*R_,.05+math.sin(a)*R_*.86,z-.55*ei(ramp(f,19.5,23)))
    for i,h in enumerate(hd): fly(whole([h]),T(f,F0+.3+.2*i),((.95,-.9)[i%2],-.45,(3.0,2.6)[i%2]),(3,(7,-6)[i%2],2),g=15,rest=.04,lay=(.05,.05,(1.0,-.6)[i%2]))
    if f>=F2-.2: throw(cut(rim,10,3,dg),T(f,F2-.2),5,c=(0,.05,-.2),out=.45,up=(.8,2.2),spin=3,g=14,shrink=1-ramp(f,20,23))
    chunks(f,F2,14,4,m_pale('#4a463c','#9a927c','#dcd2b8',.5),size=(.02,.06),speed=(1.0,2.4),up=(1.6,3.4),src=.6)
def redhour2(f): # 56 붉은 시침: 도끼처럼 찍힌 시침이 다시 치켜들려 한 번 더 내리찍다, 목이 부러져 조각난다
    F0,F1=10.2,13.1
    if f<F0: return s7.redhour(f)
    inn=m_steel('#3a0a0e','#a8202c','#ff8a8a',rust=0,rough=.4); st=m_stone('#141216','#3e3a40','#847e86'); O=made(s7.redhour,F0); hn=[o for o in O if named([o],'h')][0]; bs=[o for o in O if named([o],'bs')][0]; rk=[o for o in O if o not in (hn,bs)]; an=keys(f,[(F0,1.60),(10.8,1.52),(12.2,-.42),(12.4,-.42),(F1,1.72),(23,1.72)])[0]; hn.rotation_euler.y=an; dimall(1+.5*ramp(f,12.4,F1) if f<F1+.5 else max(.04,1.4-1.4*ramp(f,F1+.5,16.5))); bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); throw(cut([hn],17,4,inn,c=(.35,0,.1),near=.5,jag=.12),t,5,c=(.30,.12,.0),out=1.15,up=(.5,3.6),spin=8,g=16,shrink=1-ramp(f,20.5,23)); A,B=halves([bs],(-.52,0,.22),(1,.1,.35),st)
        for s,(e,ce,sz) in ((1,A),(-1,B)): q=eo(ramp(f,F1+.2,F1+3),2); e.location=ce+Vector((s*.13*q,-.03*s*q,-.05*q-.5*ei(ramp(f,19,23)))); e.rotation_euler=(0,s*(.55 if s>0 else .30)*q,0)
    for i,o in enumerate(rk): o.location.z+=.16*math.sin(math.pi*ramp(f,F1,F1+2.4+.3*(i%3)))-.2*ramp(f,18.5,23)
    at((.55,-.05,0),chunks,f,9.9,8,5,m_stone(),size=(.03,.08),speed=(1.0,2.0),up=(1.8,3.6),src=.3,life=8); at((.55,-.05,0),chunks,f,F1,16,8,m_stone(),size=(.03,.10),speed=(1.2,2.6),up=(2.0,4.2),src=.4)
def numerals2(f): # 57 흐르는 숫자판: 맨 끝 획부터 도미노처럼 넘어져 Ⅻ 가 차례로 무너지고, 쓰러진 획이 토막 난다
    F0=10.2
    if f<F0: return s7.numerals(f)
    dk=s7.DK(); em=m_emit('#7ad0ff',.10+2.7*(1-ramp(f,12.5,15.5)),'#0c2a3c'); so=m_soil(); inn=m_steel('#2a3038','#7a8694','#e0eaf4',rust=0,rough=.4); H=1.50*.94; O=made(s7.numerals,F0); rk=[o for o in O if o.name.startswith('Ico')]; rest_(O,rk)
    B=[(-.52,.34,0.0,11.7,14.1,2.02,1.44),(-.52,.34,math.pi,11.4,13.7,math.pi+.98,1.44),(.16,0,0,11.0,13.4,math.pi+.16,1.46),(.50,0,0,10.4,13.0,math.pi-.14,1.47)] # x, 처음 기울기·쪽, 넘어지는 칸, 닿는 칸, 눕는 쪽·각
    def stand(ax,an,yaw=0): return Quaternion((-math.sin(ax),math.cos(ax),0),an)@Quaternion((0,0,1),yaw)
    for i,(x,ti,ax0,ta,tb,ax1,an1) in enumerate(B):
        o=[cube(dk,(.141,.16,H),(0,0,H/2),bev=.02),cube(em,(.028,.02,H-.22),(0,-.087,H/2),bev=0)]
        if i>=2: o+=[cube(dk,(.28,.17,.085),(0,0,z),bev=.017) for z in (.042,H-.042)]
        g=group(o); bx=x-(math.sin(ti)*H/2*(1 if ax0==0 else -1)); d=ei(ramp(f,ta,tb),2.0); q0=stand(ax0,ti); q1=stand(ax1,an1); g.rotation_mode='QUATERNION'; g.rotation_quaternion=q0.slerp(q1,d)@Quaternion((0,1,0),.03*math.sin(f*8+i)*(f<ta)); g.location=(bx,.04*(i%2)-.02*i,.02+.09*d+.07*(3-i)*d*.4)
        if f>=tb: throw(cut([g],5,i+2,inn,jag=.12),T(f,tb),i+3,c=(bx-.5,.1,-.3),out=.42,up=(.6,2.2),spin=3.5,g=15,shrink=1-ramp(f,20.5,23))
    for i,o in enumerate(rk): o.location.z+=.08*math.sin(math.pi*ramp(f,13.0,15+.3*(i%3)))-.2*ramp(f,18.5,23)
    chunks(f,12.9,18,8,so,size=(.03,.09),speed=(1.2,2.4),up=(1.6,3.6),src=.7)
def clocktower2(f): # 58 무너지는 탑시계: 시계 얼굴이 튀어나가고, 가운데가 터지며 지붕이 제 무게로 내려앉아 밑층까지 부순다
    F0,F1,F2=10.0,11.3,13.2
    if f<F0: return s7.clocktower(f)
    st=m_stone('#0a0b0f','#2c2d33','#686a72'); rfm=m_steel('#14161c','#3a4250','#8a94a8',rust=.1,rough=.5); O=made(s7.clocktower,10.0); B=[o for o in O if named([o],'dr')][0]; R=[o for o in O if named([o],'rf')][0]; M=[o for o in O if o not in (B,R)][0]; dimall(1+.4*ramp(f,10,F1) if f<F1 else max(.04,1.4-1.4*ramp(f,F1+.3,14.5))); jt=.035*math.sin(f*9)*ramp(f,10,10.6)*(f<F1); bpy.context.view_layer.update(); face=whole(named([M],'Cylinder','Torus','h')); t=T(f,10.6); fly(face,t,(.80,-.85,2.4),(6.5,2.0,1.0),g=15,rest=.07,lay=(-1.45+2*math.pi,.05,.5),bounce=.3)
    if f<F1: M.location.x+=jt; R.location.x+=jt*1.6; R.rotation_euler.y+=.05*math.sin(f*4)
    else:
        throw(cut([M],16,5,st,c=(0,-.2,.9),near=.3,jag=.13),T(f,F1),6,c=(0,.10,.5),out=1.2,up=(-1.0,1.2),spin=6,g=21,shrink=1-ramp(f,20.5,23)); q=ei(ramp(f,F1+.1,F2),1.9); p=piv([R],(0,0,1.22)); put(p,(-.06*q,-.02*q,1.22-.68*q),(.10*q,-.34*q,.25*q),1); bpy.context.view_layer.update()
        if f>=F2:
            throw(cut([p],15,7,rfm,c=(0,0,.6),near=.2,jag=.12),T(f,F2),4,c=(-.05,.10,.3),out=1.35,up=(.0,2.8),spin=7,g=20,shrink=1-ramp(f,20.5,23)); throw(cut([B],12,8,st,jag=.13),T(f,F2),9,c=(0,.10,-.1),out=.85,up=(.2,1.8),spin=4,g=16,shrink=1-ramp(f,21,23))
    chunks(f,F1,14,5,st,size=(.04,.10),speed=(1.0,2.2),up=(.8,2.8),src=.5); chunks(f,F2,18,9,st,size=(.04,.11),speed=(1.4,2.8),up=(1.6,3.8),src=.6)
def pendulum2(f): # 59 핏빛 진자: 바닥을 스친 날이 되돌아 한 번 더 베고, 줄이 끊어져 날이 땅에 비스듬히 박힌다
    F0,F1=10.0,13.4
    if f<F0: return s7.pendulum(f)
    bl=m_liquid('#2a0408','#8a1018','#e0585a',.08); O=made(s7.pendulum,9.4); g=empt(O)[0]; rest_(O,[g]); an=keys(f,[(F0,0),(11.8,-.66),(12.0,-.66),(F1,.30)])[0] if f>=11.8 else -.66*eo(ramp(f,F0,11.8),1.9); g.rotation_euler=(0,an,.16); g.location=(0,0,1.68); g.scale=(1,1,1); dimall(1+.3*ramp(f,12,13) if f<F1 else max(.05,1.2-1.2*ramp(f,F1,16.5))); bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); rd=named([g],'rd')+[o for o in named([g],'Torus')]; R=whole(rd); bd=whole([g]); stab(bd,t,.17,(-.62,-.06,.36),Quaternion((0,1,0),-.62),0,(0,1,0),g=20,quiver=.16); bd[0].location.z-=.7*ei(ramp(f,19.5,23)); fly(R,t,(.35,-.2,1.4),(.9,-4.6,.5),g=17,rest=.06,lay=(1.42,-1.0,.2),bounce=.3)
    drop=lambda p,s,m,i,rot=0,flat=1:blob(p,s,bl,i)
    at((.10,0,0),chunks,f,9.8,14,3,bl,size=(.022,.055),speed=(1.0,2.8),up=(1.2,3.4),src=.2,life=8,make=drop); at((-.05,0,0),chunks,f,12.9,16,7,bl,size=(.022,.055),speed=(1.0,2.8),up=(1.4,3.6),src=.25,life=8,make=drop); at((-.62,-.05,0),chunks,f,F1+2.7,12,8,m_stone(),size=(.03,.08),speed=(1.0,2.2),up=(1.6,3.4),src=.3)
def blob(p,s,m,i): q=prim('sph',m,radius=s*.8,location=p,segments=10,ring_count=8); q.scale=(1.3,.85,.85); q.rotation_euler=(i,i*.7,0); return q
def foghands2(f): # 60 안개 시곗바늘: 꽂혔던 두 바늘이 가위처럼 크게 벌어졌다 '싹둑' 엇갈리고, 맞물린 자리부터 부러져 튄다
    F0,F1=10.2,13.0
    if f<F0: return s7.foghands(f)
    inn=m_steel('#3a4448','#a8b8be','#ffffff',rust=0,rough=.35); O=made(s7.foghands,F0); g=empt(O); a,x,z=keys(f,[(F0,.60,.60,0),(11.8,1.00,.80,.16),(12.1,1.00,.80,.16),(F1,.22,.33,-.10),(23,.22,.33,-.10)]); dimall(1+.5*ramp(f,12,F1) if f<F1+.4 else max(.04,1.3-1.3*ramp(f,F1+.4,16)))
    for e in g: s=1 if e.location.x<0 else -1; e.location=(-s*x,.0,(1.22 if s<0 else 1.12)+z); e.rotation_euler=(0,math.pi-s*a,.12)
    bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); rg=[whole(named([e],'Torus','Cylinder')) for e in g]; throw(cut(g,24,5,inn,c=(0,0,.45),near=.35,jag=.12),t,4,c=(0,.12,.25),out=1.25,up=(.2,3.2),spin=9,g=16,shrink=1-ramp(f,20,23))
        for i,p in enumerate(rg): s=1 if p[1].x>0 else -1; fly(p,t,(s*.65,-.3,2.0),(1.4,s*6,.8),g=16,rest=.05,lay=(1.45,s*3.0,.3),bounce=.35)
OBJ=dict(bell2=bell2,secondhand2=secondhand2,crackdial2=crackdial2,redhour2=redhour2,numerals2=numerals2,clocktower2=clocktower2,pendulum2=pendulum2,foghands2=foghands2)

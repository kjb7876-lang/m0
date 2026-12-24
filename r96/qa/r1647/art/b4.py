# R1647 스토리 보스 그림 다시 4(대수문장 04·09, 파란 집행자, 그레이트 01·02·03·05·06, 7·8부 앞쪽): 부딪힌 뒤 10~16칸에 부서지고 휘고 무너진다
from b3 import *
def sandy():
    m=M('sand'); v=coords(m); n=nz(m,v,46,3,.7); n2=nz(m,v,4,6,.6); c=m.ramp(n2,[(.3,hx('#07070d')),(.55,hx('#1d1c2a')),(.8,hx('#565d8c'))]); finish(m,c,.55,n,1.0,dist=.03,spec=.8); return m
def empt(O): return [o for o in O if o.type=='EMPTY']
def rest_(O,keep): kill([o for o in O if o not in keep])
def sm(u): u=cl(u); return u*u*(3-2*u)
def scythe2(f): # 휴식 수확관: 검은 모래 낫이 내리찍혀 바닥을 훑어 거두고, 날 끝부터 모래로 풀려 쏟아진다
    F0,F1=10.5,13.7
    if f<F0: return s1.scythe(f)
    O=made(s1.scythe,10.6); g=empt(O); rest_(O,g); m=sandy(); ice=m_emit('#8fb4ff',2.4*(1-ramp(f,14,18))); yaw=1.42*sm(ramp(f,F0,F1)); p=piv(g,(.66,.05,0)); put(p,(.66-.10*yaw,.05+.10*yaw,.03*math.sin(f*2.8)*(1-ramp(f,11,13))),(0,.05*math.sin(math.pi*ramp(f,F0,F1)),yaw),1)
    if f>=F1:
        P=cut([p],30,7,m,jag=.10); dl=lambda c:.02+.15*((c.x*7.3+c.z*5.1)%1); t=T(f,F1); throw(P,t,4,c=(.4,.2,.9),out=.55,up=(-.2,.9),spin=3,g=8,delay=dl)
        for e,ce,sz in P: k=1-cl((t-dl(ce)-.02)/.24); e.scale=(max(.001,k),)*3
    if yaw>.05: # 훑은 자리에 남는 서린 줄
        n=30; A=[math.pi+yaw*(i/(n-1)) for i in range(n)]; k=1-ramp(f,15,20); tube('ln',[Vector((.60+math.cos(a)*1.16,.10+math.sin(a)*1.02,.025)) for a in A],[(.006+.030*math.sin(math.pi*i/(n-1))**.6)*k+.001 for i in range(n)],ice,8)
        for i in range(9): u=i/8; a=math.pi+yaw*u; q=ramp(f,F0+2.4*u,F0+2.4*u+3.2); b=math.sin(math.pi*q); at((.60+math.cos(a)*1.10,.10+math.sin(a)*.96,0),crown,m,.08+.10*q,.34*b,6,i+3,lean=.9,thick=.05)
    g_=ramp(f,13.0,17.5); fd=1-ei(ramp(f,18.5,23)); displace(puddle(m,(.66+.30*g_)*fd+.02,.10*fd+.01,3,wob=.34),.035,7,3+f*.1)
    if g_>.02: q=lathe('pile',[(.62,0),(.46,.05*g_*fd+.004),(.27,.17*g_*fd+.006),(.10,.27*g_*fd+.008),(.001,.31*g_*fd+.01)],m,44,at=(.42,.14,.02)); displace(q,.05*fd,7,4)
    r=random.Random(3)
    if 13.2<f<20: # 쏟아지는 모래 알
        for i in range(44): # 아직 서 있는 자루에서만 흘러내린다(허공에 뜬 점으로 보이지 않게)
            t0=13.4+3.0*r.random(); u=(f-t0)/3.0; z0=.18+1.15*(1-ramp(t0,13.6,16.6))*r.random(); x=.56+r.uniform(-.20,.20); y=.12+r.uniform(-.16,.12); s=r.uniform(.014,.032)
            if 0<u<1: rock((x,y,max(.02,z0*(1-u*u))),s,m,i%6,rot=i+u*4,flat=.9)
def dial2(f): return s1.dial(f if f<10.4 else 10.4+(f-10.4)*1.12)
def signal2(f): # 파란불: 신호등 말뚝이 박히고, 등이 아래부터 하나씩 터진 뒤, 기둥째 웅덩이 위로 쓰러진다
    F0=10.0
    if f<F0: return s1.signal(f)
    SX=s1.SX; bl=m_emit('#3f9bff',2.6*(1-ramp(f,13,17))+.05,'#12283c'); wet=m_liquid('#05070a','#101b24','#345068',.05,scale=2.2); O=made(s1.signal,F0); g=empt(O)[0]; rest_(O,[g]); bpy.context.view_layer.update(); L=named([g],'Sphere'); r=random.Random(5)
    for i,l in enumerate(L):
        tb=(10.7,11.5,12.3)[i]; pos=l.matrix_world.translation.copy()
        if f>=tb:
            kill([l]); q=prim('sph',bl,segments=22,ring_count=14,radius=.145,location=pos); q.scale=(1,.55,1); throw(cut([q],7,i+2,bl,jag=.15),T(f,tb),i+4,c=(pos.x,pos.y+.18,pos.z),out=2.1,up=(.2,2.2),spin=11,g=16,shrink=1-ramp(f,tb+2.5,tb+5))
    an=.05*math.sin(f*2.4)*math.exp(-(f-10)*.6)+.10*eo(ramp(f,10.7,11.4))*(1-ramp(f,11.4,12.6))+fallen(f,12.7,15.2,2.1,1.36,.09); turn(g,math.pi+.10,an,(SX,.16,.20*ramp(f,13,15.2)-.9*ei(ramp(f,19,23))),yaw=-.10); fd=1-.8*ramp(f,18.5,23); puddle(wet,(.52+.36*eo(ramp(f,9.6,13))+.16*eo(ramp(f,15,17)))*fd,.04,2,wob=.24)
    for t0,x,h,n in ((9.6,SX*.86,.62,9),(15.0,-.28,.86,13)):
        b=eo(ramp(f,t0,t0+1.8))*(1-ei(ramp(f,t0+2.2,t0+6)))
        if b>.03: at((x,.08,0),crown,wet,(.24 if t0<12 else .38)+(.05 if t0<12 else .035)*(f-t0),h*b,n,int(t0),lean=.8 if t0<12 else .6,thick=.05,drops=8,dropv=(f-t0)*(.12 if t0<12 else .07),dropk=1-ramp(f,t0+3,t0+7))
def ribs2(f): # 뼈 가시: 다물린 갈비뼈가 비틀리며 더 조여들다가, 버티지 못하고 터져 뼛조각이 사방에 튄다
    F0,F1=10.2,12.2
    if f<F0: return s5.ribs(f)
    inn=m_pale('#3a1c18','#8a5a4a','#e0c0a0',.5); O=made(s5.ribs,10.0); rk=[o for o in O if o.name.startswith('Ico')]; R=[o for o in O if o not in rk]; u=sm(ramp(f,F0,F1)); g=group(R,(0,0,0),(0,0,.62*u),(1-.20*u,1-.20*u,1+.05*u-.02*math.sin(f*7)*u))
    if f>=F1: throw(cut([g],24,3,inn,c=(0,0,1.1),near=.35,jag=.14),T(f,F1),6,c=(0,0,.5),out=1.75,up=(-.4,2.6),spin=9,g=13,shrink=1-ramp(f,19.5,23))
    for i,o in enumerate(rk): h=.22*math.sin(math.pi*ramp(f,F1,F1+2.6+.3*(i%3))); o.location.z+=h-.25*ramp(f,18.5,23)
def splitwall2(f): # 갈라진 벽: 벌어진 두 벽이 금 간 자리부터 토막 나 바깥으로 와르르 무너진다
    F0=11.0
    if f<F0: return s5.splitwall(f)
    st=m_stone('#0d0e12','#34363e','#7c7e88'); O=made(s5.splitwall,F0); g=empt(O); rk=[o for o in O if o not in g]; dimall(1-.9*ramp(f,13,17)); t=T(f,F0)
    for k,o in enumerate(g):
        s=1 if o.location.x>0 else -1; an=.16*ei(ramp(f,F0,13.4),1.6); o.rotation_euler.y+=s*an
        throw(cut([o],12,5+k,st,jag=.13),t-.02,7+k,c=(s*.15,.15,.2),out=.62,up=(-.2,1.1),spin=4.4,g=23,shrink=1-ramp(f,20,23),delay=lambda c:.01+.10*max(0,abs(c.x)-.1)+.03*c.z)
    for i,o in enumerate(rk): o.location.z-=.22*ramp(f,18.5,23)
    chunks(f,11.4,16,4,st,size=(.04,.10),speed=(1.0,2.4),up=(1.6,3.6),src=.5)
def timering2(f): # 열린 시간방: 문짝이 떨어져 나가고, 고리 문이 동전처럼 휘돌다 바닥에 눕는다. 검은 모래가 그 둘레로 번진다
    F0=11.2
    if f<F0: return s5.timering(f)
    sa=m_soil('#0a0a12','#232338','#6a6c94'); O=made(s5.timering,F0); g=empt(O)[0]; rest_(O,[g]); bpy.context.view_layer.update(); ch=list(g.children); lf=[c for c in ch if c.type=='EMPTY']; low=[c for c in ch if c.type=='MESH' and c.matrix_world.translation.z<.3]; ring=[c for c in ch if c not in lf and c not in low]; t=T(f,F0); sink=ei(ramp(f,19,23))
    SD={s:[c for c in low if (sum(((c.matrix_world@Vector(q)).x for q in c.bound_box))/8>0)==(s>0)] for s in (-1,1)}; LF=[whole([l]) for l in lf]; FT=[whole(SD[s]) for s in (-1,1)]; e,ce,sz=whole(ring)
    for i,p in enumerate(LF): s=1 if p[1].x>0 else -1; fly(p,t,(s*.42,-.30,2.2),(1.2,s*4.6,.5),g=15,rest=.06,lay=(1.45,s*4.4,.3)); p[0].scale=(1-.75*ramp(f,17,21),)*3
    for i,p in enumerate(FT): s=1 if p[1].x>0 else -1; fly(p,t-.03,(s*.7,-.2,1.2),(1,s*3,0),g=12,rest=.10,lay=(.2,s*1.5,0))
    th=1.44*ei(ramp(f,F0,16.4),1.55); ph=.16+5.4*ei(ramp(f,F0,17.2),1.25); h=Vector((math.sin(ph),-math.cos(ph),0)); k=h.cross(Vector((0,0,1))).normalized(); e.rotation_mode='QUATERNION'; e.rotation_quaternion=Quaternion(k,th)@Quaternion((0,0,1),ph-.16); R=.80; e.location=(ce.x-h.x*.10*math.sin(th),ce.y-h.y*.10*math.sin(th),R*math.cos(th)+.12*math.sin(th)+.02-.6*sink)
    w=eo(ramp(f,9.6,16.5)); fd=1-ei(ramp(f,18.5,23)); a=math.sin(math.pi*ramp(f,10.4,17.5)**.8)
    q=lathe('pile',[(.98*w,0),(.74*w,.07*fd+.004),(.44*w,.15*fd+.006),(.18*w,.21*fd+.008),(.001,.23*fd+.01)],sa,64,at=(0,-.18,0)); displace(q,.05*fd,9,2)
    if a>.04: at((0,-.16,0),crown,sa,.46+.058*(f-10.4),.52*a,15,8,lean=.62,thick=.08,wob=.25)
    chunks(f,10.6,26,6,sa,size=(.014,.040),speed=(1.4,3.0),up=(1.6,3.6),src=.4)
def hand(c,mat,els=None): # 도자기 손: c=0 편 손, 1 움켜쥔 주먹
    from floor12 import meta
    els=[]; H=.13+.16*c; F=[(-.40,-.30,.40),(-.20,-.42,.50),(.03,-.44,.54),(.25,-.38,.48)]
    els+=[((-.22,.04,H),(.18,.04,H),.17,.17),((-.20,.24,H+.02),(.16,.24,H+.02),.17,.16),((-.02,.36,H+.07),(-.02,.62,H+.31),.135,.120),((-.02,.62,H+.31),(-.02,.70,H+.49),.120,.115)]
    for i,(x,y,L) in enumerate(F):
        a=(-.42,-.13,.08,.30)[i]*(1-.6*c); A=Vector((x*.62,-.08,H+.02)); D=Vector((math.sin(a),-math.cos(a),0)); p1=.12+.55*c; p2=-.32-2.05*c; Z=Vector((0,0,1)); B=A+(D*math.cos(p1)+Z*math.sin(p1))*L*.54; C=B+(D*math.cos(p2)+Z*math.sin(p2))*L*.52; els+=[(A,B,.085,.080),(B,C,.080,.058)]
    A=Vector((.24,.10,H+.01)); B=A+Vector((.22-.08*c,-.14-.10*c,.04)); els+=[(A,B,.092,.078),(B,B+Vector((.14-.32*c,-.20-.06*c,-.10+.02*c)),.076,.056)]
    return meta('palm',els,mat,.022,fold=.0,seed=3)
def palm2(f): # 자비로운 단일결론: 흰 도자기 손이 바닥을 짓누르고, 바닥을 움켜쥐어 뜯어 올리다, 금이 가 산산이 깨진다
    F0,F1=10.0,15.0
    if f<F0: return s5.palm(f)
    po=m_pale('#7d7468','#cfc4b2','#f4ecdc',.32); inn=m_pale('#4a4038','#a89884','#fff6e4',.6); em=m_emit('#d8c070',1.8*(1-ramp(f,13,18))+.05,'#4a3a18'); so=m_stone('#121214','#3c3a3a','#8a8680'); c=sm(ramp(f,11.4,13.2)); lf=ei(ramp(f,13.0,F1+.6),1.5); yw=.10+.34*math.sin((f-10)*1.45)*(1-ramp(f,11.6,13.2)); z=-.05*eo(ramp(f,10,11))+.46*lf
    o=[hand(c,po)]; sl=lathe('sl',[(.10,0),(.165,.0),(.180,.03),(.19,.12),(.222,.30),(.236,.42),(.15,.45),(0,.455)],m_plain('#0c0a10',.6),44); sl.location=(-.02,.66,.54+.16*c); sl.rotation_euler=(-.34,0,0); o.append(sl); q=prim('tor',em,major_radius=.176,minor_radius=.018,location=(-.02,.668,.565+.16*c)); q.rotation_euler=(-.34,0,0); o.append(q)
    if c>.5: # 쥔 손아귀에 딸려 오는 흙판
        for i in range(5): a=i*1.257; q=cube(so,(.20,.15,.06),(-.06+math.cos(a)*.20,-.36+math.sin(a)*.09,.05+.04*(i%2)),(.5*math.sin(a),.6*math.cos(a),a),bev=.02); displace(q,.04,6,i); o.append(q)
    g=group(o,(.02*math.sin(f*6)*(c>.2)*(f<13.4),0,z),(.10*lf,.06*math.sin(f*5)*lf,yw),1.16)
    if f>=F1: throw(cut([g],20,9,inn,c=(0,-.2,.9),near=.4,jag=.12),T(f,F1),5,c=(0,.05,.7),out=1.15,up=(-.6,1.0),spin=6,g=24,shrink=1-ramp(f,20.5,23))
    k=back(ramp(f,9.9,11.4),1.5); d=1-ei(ramp(f,18.5,23)) # 눌려 들린 바닥판
    for i in range(9): a=i*.698+.2; R=.66+.08*(i%2)-.10*ramp(f,11.8,13.4); l=(.55+.30*(i%3)*.5)*k*(1-.35*ramp(f,13,16)); q=cube(so,(.30,.24,.08),(math.cos(a)*R,-.10+math.sin(a)*R*.70,.02+.10*k*d-.2*(1-d)),(-math.sin(a)*l,math.cos(a)*l,a),bev=.02); displace(q,.05,6,i)
    chunks(f,9.8,10,4,so,size=(.04,.10),speed=(1.2,2.4),up=(2.0,4.0),src=.5); chunks(f,13.0,14,8,so,size=(.03,.09),speed=(.6,1.6),up=(2.2,4.4),src=.4)
def levstone2(f): # 염동역행: 처박힌 기둥이 토막 나 다시 떠올라 돌다가, 흩어진 자리로 한꺼번에 또 떨어진다
    F0=10.3
    if f<F0: return s5.levstone(f)
    st=m_stone('#121318','#454650','#9a9aa6'); em=m_emit('#a07cff',3.4*ramp(f,10.6,12.5)*(1-ramp(f,14.2,17))+.12,'#241444'); so=m_soil(); O=made(s5.levstone,10.1); g=empt(O); rk=[o for o in O if o not in g]; P=cut(g,10,4,m_stone('#120f1c','#2f2948','#6a5ca0',dark=False),c=(0,0,.4),near=.3,jag=.12)+[whole([o]) for o in rk]; r=random.Random(8); n=len(P)
    for i,(e,ce,sz) in enumerate(P):
        a=math.atan2(ce.y,ce.x)+r.uniform(-.4,.4) if ce.length>.45 else i*2.399; R=.52+.42*((i*.618)%1); H=.62+1.02*((i*.382+.2)%1); up=sm(ramp(f,10.6+.1*(i%4),13.0+.1*(i%4))); dn=ei(ramp(f,13.6+.14*(i%5),14.6+.16*(i%5)),2.6); an=a+.20*(f-10.6)*up*(1-dn*.0); hang=Vector((math.cos(an)*R,math.sin(an)*R*.62,H+.05*math.sin(f*1.3+i))); p=ce.lerp(hang,up); tg=Vector((math.cos(an)*(R+.16),math.sin(an)*(R+.16)*.66,min(sz)*.36+.02)); t1=T(f,14.6+.16*(i%5)); hp=.13*math.sin(math.pi*min(1,max(0,t1)/.16)) if t1>0 else 0; p=p.lerp(tg,dn)+Vector((0,0,hp-.35*ei(ramp(f,19,23)))); w=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))*3.0*(up+.35*dn); e.location=p; e.rotation_euler=Euler((w.x,w.y,w.z))
    for i,t0 in enumerate((14.4,14.8,15.2)): a=i*2.1+.4; at((math.cos(a)*.62,math.sin(a)*.40,0),chunks,f,t0,7,i+3,so,size=(.04,.10),speed=(.9,2.0),up=(1.8,3.8),src=.3,life=8)
def wavefan2(f): return s5.wavefan(f)
def claw2(f): # EGO 환수탈취: 검은 손이 칼을 움켜쥐고, 땅을 긁으며 두 번 당겨 끝내 구덩이 속으로 끌고 들어간다
    F0=10.0
    if f<F0: return s5.claw(f)
    so=m_soil(); bk=m_plain('#020203',.9); O=made(s5.claw,10.0); rk=[o for o in O if o.name.startswith('Ico')]; S=[o for o in O if o not in rk]; sk=keys(f,[(10.2,0),(11.4,.34),(12.2,.28),(13.6,.80),(14.3,.74),(16.4,2.0),(23,2.4)])[0]; jk=.10*math.sin(f*3.1)*(1-ramp(f,14,16)); group(S,(jk*.4,0,-sk),(-.05*min(1,sk),jk,.30*min(1.4,sk)),(1-.16*min(1,sk),1-.16*min(1,sk),1)); cls=1-ei(ramp(f,16.5,21)); hr=(.30+.34*eo(ramp(f,10.4,13)))*cls
    if hr>.03: q=puddle(bk,hr*1.15,.015,5,wob=.22); q.location.z=.012
    for i,o in enumerate(rk): # 둘레 돌: 당길 때마다 들썩이며 구덩이로 끌려든다
        h=sum(.17*math.sin(math.pi*ramp(f,t0+.1*(i%3),t0+1.6+.1*(i%3))) for t0 in (10.4,12.6,14.6)); k=1-.20*min(1.3,sk); e,ce,sz=whole([o]); e.location=(ce.x*k,(ce.y-.05)*k+.05,ce.z+h-.25*ramp(f,18.5,23)); e.rotation_euler=(h*4+sk*.8,0,sk*.6)
    w=1-ramp(f,18,22) # 손톱이 긁은 자국
    for i,(x,y) in enumerate([(-.50,-.16),(-.30,-.34),(.02,-.42),(.34,-.32),(.52,.02)]):
        l=min(1,sk*1.1); 
        if l>.05 and w>.03: d=Vector((x,y,0)).normalized(); A=d*.98; B=d*(.98-.52*l); A.y*=.8; B.y*=.8; n=14; tube('sc',[A.lerp(B,j/(n-1))+Vector((0,0,.018)) for j in range(n)],[(.008+.030*math.sin(math.pi*min(1,.15+.85*j/(n-1)))**.7)*w for j in range(n)],bk,8); at(tuple(B),chunks,f,10.8,4,i+2,so,size=(.03,.07),speed=(.5,1.2),up=(1.4,2.8),src=.15,life=7)
    for t0 in (12.7,14.7): chunks(f,t0,8,int(t0),so,size=(.04,.10),speed=(1.4,2.6),up=(2.0,4.2),src=.6,life=7)
OBJ=dict(scythe2=scythe2,dial2=dial2,signal2=signal2,ribs2=ribs2,splitwall2=splitwall2,timering2=timering2,palm2=palm2,levstone2=levstone2,wavefan2=wavefan2,claw2=claw2)

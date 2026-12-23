# 4부(카이로노미콘)·7~8부 본보스 고유 스킬 입체
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
sys.path.insert(0,'/tmp/r1640/art')
def node(o): e=bpy.data.objects.new('n',None); bpy.context.scene.collection.objects.link(e); o.parent=e; return e
def quake(f,k=.05,w=2.6): return k*math.sin(f*w)*math.exp(-max(0,f-10)*.55)*(f>=10)
def ribs(f): # 뼈 가시: 바닥에서 갈비뼈 다섯 대가 솟아 한가운데로 다물린다
    bo=m_pale('#2e241d','#8b7760','#d2c1a2',.5); so=m_soil('#08080c','#17161f','#3c3a4c'); g=eo(ramp(f,1,7),2); c=ei(ramp(f,7.2,10),2.2); op=.12*eo(ramp(f,5,7.4))*(1-c); fall=ei(ramp(f,17.5,23)); qk=quake(f,.05)
    for i in range(6):
        a=i*1.047+.35; ca,sa=math.cos(a),math.sin(a)*.78; h=1.62+.16*math.sin(i*2.1); R=[.52,.90+op,.92-.22*c+op,.62-.40*c+op*1.4+qk]; Z=[-.22,.46,1.08,h]
        P=[(ca*r,sa*r,z-1.7*fall) for r,z in zip(R,Z)]; o=grow('rib',P,.105,g,bo,i,n=54,tip=.012,power=.62,seg=14,lump=.10)
        if g>.6:
            for k in (.30,.52): r=.52+.40*k*1.6; q=prim('sph',bo,radius=.085,location=(ca*(.70+.22*k+op*k),sa*(.70+.22*k+op*k),.18+.75*k-1.7*fall),segments=14,ring_count=10); q.scale=(1.0,1.0,.62); displace(q,.03,9,i)
    for i in range(11): a=i*.571+.1; k=eo(ramp(f,1+i%3,6))*(1-fall); rock((math.cos(a)*(.60+.10*(i%3)),math.sin(a)*(.46+.08*(i%2)),.03),(.10+.05*(i%3))*k+.001,so,i,rot=k,flat=.6)
    chunks(f,9.8,12,3,bo,size=(.03,.075),speed=(.9,2.2),up=(2.2,4.6),src=.3)
def splitwall(f): # 갈라진 벽: 명령이 새겨진 검은 벽이 솟아 붉은 금을 따라 둘로 벌어진다
    st=m_stone('#0d0e12','#34363e','#7c7e88'); em=m_emit('#ff3a34',1.0+4*ramp(f,6,10)*(1-ramp(f,14,20)),'#3a0608'); so=m_soil(); up=eo(ramp(f,1,7),2.2); op=back(ramp(f,8.8,11.2),1.5); fall=ei(ramp(f,18,23)); J=[(.02,-.05),(-.07,.30),(.08,.62),(-.05,.94),(.09,1.28),(.00,1.72)]
    for s in (-1,1):
        P=[(s*.74,-.05)]+[(s*.76,.8),(s*.70,1.50),(s*.44,1.58),(s*.40,1.72)]+[(x+s*.012,z) for x,z in J[::-1]]; P=P if s>0 else P[::-1]; w=extr('w',P,.34,st,bev=.03); displace(w,.03,4,3+s); o=[w]
        for k,(z,x0,x1) in enumerate(((.36,.20,.62),(.70,.24,.66),(1.06,.18,.58),(1.36,.24,.56))): o.append(cube(em,(x1-x0,.02,.030),(s*(x0+x1)/2,-.176,z),bev=0)); o.append(cube(em,(.030,.02,.17),(s*(x1 if k%2 else x0),-.176,z+.085),bev=0))
        e=[(x,-.0+.0,z) for x,z in J]; o.append(tube('cr',spline([(x+s*.03,-.10,z) for x,z in J],30),.022,em,6))
        g=piv(o,(s*.74,0,0)); put(g,(s*(.60+.10*op),0,-1.85*(1-up)-1.95*fall),(0,s*(.30*op)+quake(f,.03),0),.98)
        g.location.x=s*(.74+.06*op)
    for i in range(10): a=i*.628; k=eo(ramp(f,1+i%3,6))*(1-fall); rock((math.cos(a)*.86,math.sin(a)*.34,.02),(.09+.05*(i%3))*k+.001,so,i,rot=k,flat=.6)
    chunks(f,9.2,16,9,st,size=(.04,.12),speed=(.8,2.2),up=(2.2,4.4),src=.3)
def timering(f): # 열린 시간방: 시계 눈금을 두른 고리 문이 서고, 바늘이 멎는 순간 안에서 검은 모래가 쏟아진다
    br=m_gold('#1c140a','#5f4824','#c2a060',.4); dk=m_plain('#05050a',.2,spec=.7); em=m_emit('#b8c8ff',.6+3.4*ramp(f,7,10)*(1-ramp(f,13,19)),'#222a4a'); sa=m_soil('#0a0a12','#232338','#6a6c94'); up=eo(ramp(f,1,6.5),2); fall=ei(ramp(f,18,23)); cz=.96; R=.72; o=[]
    q=prim('tor',br,major_radius=R,minor_radius=.095,major_segments=72,minor_segments=16); q.rotation_euler=(math.pi/2,0,0); q.location=(0,0,cz); o.append(q); q=prim('tor',br,major_radius=R-.13,minor_radius=.03,major_segments=60,minor_segments=10); q.rotation_euler=(math.pi/2,0,0); q.location=(0,-.03,cz); o.append(q)
    op=back(ramp(f,9.0,11.6),1.2)*(1-.5*ramp(f,16,19)); pl=m_plain('#10132a',.4,emit='#39408c',es=.05+.55*ramp(f,9,10.5)*(1-ramp(f,14,19)))
    q=prim('cyl',pl,vertices=56,radius=R-.05,depth=.03,location=(0,.06,cz)); q.rotation_euler=(math.pi/2,0,0); o.append(q); lf={}
    for s in (-1,1): # 두 짝 문: 바늘이 멎는 순간 앞으로 젖혀 열린다
        P=[(math.sin(math.pi*i/24)*(R-.06)*s,math.cos(math.pi*i/24)*(R-.06)) for i in range(25)]; P=P if s>0 else P[::-1]; lf[s]=[extr('lf',P,.045,dk,bev=0),tube('le',[(0,-.03,-(R-.10)),(0,-.03,R-.10)],.018,br,8)]
    for i in range(12): a=i*math.pi/6; L=.15 if i%3==0 else .09; c=cube(em if i%3==0 else br,(.05 if i%3==0 else .035,.05,L),(math.sin(a)*(R-.24),-.02,cz+math.cos(a)*(R-.24)),(0,a,0),bev=.006); o.append(c)
    sp=(1-eo(ramp(f,3,10),2)); 
    for L,w,t0 in ((.40,.05,0.0),(.27,.065,2.1)): a=t0+sp*9*(1 if t0 else -1.6); hd=extr('hd',[(-w*.5,-.08),(-w,L*.55),(0,L),(w,L*.55),(w*.5,-.08)],.03,em,bev=0); hd.location=(0,-.05-.02*(t0>0),0); hd.rotation_euler=(0,a,0); lf[1 if t0 else -1].append(hd)
    for s in (-1,1): g=piv(lf[s],(s*(R-.06),0,0)); put(g,(s*(R-.06),-.03,cz),(0,0,s*2.05*op),1); o.append(g)
    for s in (-1,1): o.append(cube(br,(.18,.34,.16),(s*.34,0,.06),(0,0,0),bev=.03)); o.append(tube('ft',[(s*.34,0,.1),(s*.44,0,.30),(s*.52,0,.46)],[.075,.06,.05],br,12))
    group(o,(0,.04,-2.0*(1-up)-1.9*fall),(quake(f,.05),0,.16),.98)
    r=random.Random(5); t=(f-9.6)/16 # 모래: 아래 테에서 앞으로 쏟아져 쌓인다
    if t>0:
        k=eo(min(1,t*3.2)); ha=.30*k*(1-ei(ramp(f,17,22.5))); m=lathe('pile',[(.66*k+.02,0),(.50*k,ha*.22),(.30*k,ha*.60),(.13*k,ha*.90),(0,ha)],sa,56,at=(0,-.40,0)); displace(m,.018,16,2)
        if f<16: o=tube('fl',spline([(0,-.05,cz-.05),(0,-.22,cz-.18),(0,-.36,.5),(0,-.40,.06)],24),[(.085-.0012*i+.012*math.sin(i*.9+f*1.7))*(1-ramp(f,13,16))+.004 for i in range(24)],sa,16); displace(o,.016,18,f%4)
    chunks(f,9.8,16,6,sa,size=(.014,.034),speed=(.8,1.9),up=(1.4,3.0),src=.3)
def furnace(f): # 용광로: 무쇠 노가 부풀어 오르다 문이 터지며 불길을 토한다
    ir=m_steel('#0d0c0c','#363130','#8c8078',rust=.6,rough=.5); em=m_emit('#ff8a2a',1.2+4.5*ramp(f,5,10)*(1-ramp(f,14,20)),'#5a1c06'); up=eo(ramp(f,1,6),2); fall=ei(ramp(f,18,23)); sw=.05*math.sin(f*2.9)*ramp(f,6,9.8)*(f<10)+.10*math.exp(-abs(f-10.4)*.9)*(f>=10); op=back(ramp(f,9.2,11),1.3); o=[]
    P=[(0,.10),(.42,.10),(.55,.22),(.60,.52),(.57,.84),(.44,1.08),(.24,1.20),(.19,1.30),(.18,1.62),(.24,1.66),(.24,1.72),(.14,1.72)]; b=lathe('b',[(r*(1+sw*1.3*math.sin(math.pi*min(1,z/1.2))),z) for r,z in P],ir,52); o.append(b)
    for z,r in ((.30,.585),(.80,.60)): q=prim('tor',ir,major_radius=r*(1+sw),minor_radius=.030,location=(0,0,z),major_segments=52,minor_segments=10); o.append(q)
    for i in range(14): a=i*math.tau/14; o.append(prim('sph',ir,radius=.028,location=(math.cos(a)*.625*(1+sw),math.sin(a)*.625*(1+sw),.30),segments=8,ring_count=6))
    q=prim('cyl',em,vertices=36,radius=.27,depth=.06,location=(0,-.575,.54)); q.rotation_euler=(math.pi/2,0,0); o.append(q); q=prim('tor',ir,major_radius=.29,minor_radius=.045,location=(0,-.60,.54)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    d=[]; q=prim('cyl',ir,vertices=36,radius=.27,depth=.06,location=(0,0,0)); q.rotation_euler=(math.pi/2,0,0); d.append(q)
    for k in range(3): d.append(cube(em,(.34,.02,.035),(0,-.034,-.10+.10*k),bev=0))
    g=piv(d,(-.29,0,0)); put(g,(-.29,-.645,.54),(0,0,-2.1*op),1); o.append(g)
    for i in range(3): a=i*2.094+.5; o.append(tube('lg',[(math.cos(a)*.42,math.sin(a)*.42,.20),(math.cos(a)*.56,math.sin(a)*.56,-.02)],[.065,.05],ir,10))
    o.append(tube('pp',spline([(.50,.05,.86),(.78,.04,.90),(.84,.03,.64),(.80,.02,-.05)],24),.062,ir,14))
    group(o,(0,.05,-1.95*(1-up)-1.9*fall),(quake(f,.05),0,.10+.02*math.sin(f*3.3)*ramp(f,6,9.8)*(f<10)),1.0); chunks(f,9.6,14,4,em,size=(.022,.06),speed=(1.0,2.6),up=(1.8,4.2),src=.4)
def palm(f): # 자비로운 단일결론: 흰 도자기 손이 위에서 내려와 바닥을 눌러 덮는다
    from floor12 import meta
    po=m_pale('#7d7468','#cfc4b2','#f4ecdc',.32); em=m_emit('#d8c070',1.8*ramp(f,8,10)*(1-ramp(f,13,18))+.05,'#4a3a18'); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.6,10),2.4); up=ei(ramp(f,16.5,23),1.6); z=.62*(1-d)+.02+quake(f,.03)*.4+.35*up; fl=.30*(1-d); els=[]
    F=[(-.40,-.30,.40),(-.20,-.42,.50),(.03,-.44,.54),(.25,-.38,.48)]
    els+=[((-.22,.04,.13),(.18,.04,.13),.17,.17),((-.20,.24,.15),(.16,.24,.15),.17,.16),((-.02,.36,.20),(-.02,.62,.44),.135,.120),((-.02,.62,.44),(-.02,.70,.62),.120,.115)]
    for i,(x,y,L) in enumerate(F):
        a=(-.42,-.13,.08,.30)[i]; A=Vector((x*.62,-.08,.15)); D=Vector((math.sin(a),-math.cos(a),0)); B=A+D*L*.52+Vector((0,0,.07+fl*.10)); C=A+D*L*(1.0)+Vector((0,0,-.05-fl*.34)); els+=[(A,B,.085,.078),(B,C,.078,.056)]
    A=Vector((.24,.10,.14)); els+=[(A,A+Vector((.22,-.14,.04)),.092,.078),(A+Vector((.22,-.14,.04)),A+Vector((.36,-.34,-.06-fl*.2)),.076,.056)]
    h=meta('palm',els,po,.022,fold=.0,seed=3); o=[h]; sl=lathe('sl',[(.10,0),(.165,.0),(.180,.03),(.19,.12),(.222,.30),(.236,.42),(.15,.45),(0,.455)],m_plain('#0c0a10',.6),44); sl.location=(-.02,.66,.54); sl.rotation_euler=(-.34,0,0); o.append(sl); q=prim('tor',em,major_radius=.176,minor_radius=.018,location=(-.02,.668,.565)); q.rotation_euler=(-.34,0,0); o.append(q)
    s=(.25+.75*hv)*1.16; group(o,(0,.0,z),(-.10*(1-d),0,.10),s)
def levstone(f): # 염동역행: 떨어졌던 기둥 토막과 돌이 거꾸로 떠올랐다가 한꺼번에 처박힌다
    st=m_stone('#121318','#454650','#9a9aa6'); em=m_emit('#a07cff',.5+3.6*ramp(f,5,10)*(1-ramp(f,12,18)),'#241444'); so=m_soil(); up=eo(ramp(f,1,7),2); d=ei(ramp(f,7.8,10),2.6); fall=ei(ramp(f,17.5,23)); z=.92*up*(1-d)+.05*math.sin(f*1.1)*(1-d); ti=2.7*(1-.0)+.20*math.sin(f*.5)*(1-d)-.35*d; o=[]
    o.append(lathe('sh',[(0,-.52),(.30,-.52),(.30,.36),(.34,.42),(.40,.50),(.40,.60),(0,.60)],st,16)); 
    for i in range(16): a=i*math.tau/16; o.append(cube(st,(.035,.035,.80),(math.cos(a)*.305,math.sin(a)*.305,-.08),(0,0,a),bev=.006))
    q=prim('tor',em,major_radius=.325,minor_radius=.022,location=(0,0,-.18)); o.append(q); q=prim('tor',em,major_radius=.325,minor_radius=.016,location=(0,0,.14)); o.append(q)
    g=group(o,(0,0,0),(0,0,.4)); e=node(g); put(e,(.02,0,.44+z-1.5*fall),(.12,ti,.3),(.25+.75*up))
    for i in range(7): a=i*.898+f*.10*(1-d); r=(.74+.12*(i%2))*(1-.10*d); zz=(.50+.26*(i%3)+.10*math.sin(f*.8+i))*up*(1-d)*1.35+.07; rock((math.cos(a)*r,math.sin(a)*r*.7,zz-.7*fall),(.11+.05*(i%3))*up,st,i,rot=f*.12*(1-d)+i,flat=.85)
    chunks(f,9.8,14,8,so,size=(.04,.12),speed=(1.2,2.6),up=(2.2,4.6),src=.45)
def wavefan(f): # 세이렌 파도: 검푸른 물결이 부채처럼 일어서 말려 넘어지고 부서진다
    w=m_liquid('#04121a','#14505c','#7fd0cc',.08,'#1c6a70',.18); fo=m_plain('#cfe8e2',.6); up=eo(ramp(f,1,7.4),2); cu=ramp(f,4,10); br=ramp(f,9.6,12); H=1.36*up*(1-.80*ei(ramp(f,9.4,13),1.4)); 
    if f<17 and H>.05:
        nu,nv=34,22; V=[];Fc=[]
        for i in range(nu+1):
            u=(i/nu-.5)*2; e=math.sqrt(max(0,1-u*u*.94))**.8; h=H*(.10+.90*e)*(1+.07*math.sin(u*11+f*.9)); wd=.86*(.55+.45*up)
            for j in range(nv+1):
                v=j/nv; th=v*(1.75+2.5*cu); L=h*(1-.44*v*cu); y=.34-.95*(1-math.cos(min(th,2.9)*.62))*.52*(.45+.9*cu)-.30*math.sin(max(0,th-2.0)*.8)*cu*.7; z=h*math.sin(min(th,2.2)*.72)-max(0,th-2.2)*.36*h*cu; V.append((u*wd*(1+.18*v),y+.22*u*u,max(-.02,z+.02*math.sin(u*17+v*9+f))))
        for i in range(nu):
            for j in range(nv): a=i*(nv+1)+j; Fc.append((a,a+1,a+nv+2,a+nv+1))
        o=obj('wv',V,Fc,w); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.07; subsurf(o)
        r=random.Random(3) # 물마루 거품
        for i in range(300):
            u=(r.random()-.5)*1.8; j=int((u/2+.5)*nu); p=Vector(V[j*(nv+1)+nv-int(r.random()**3*5)]); k=(.007+.017*r.random()**3)*ramp(f,3,8)*(1-ramp(f,12,16)); 
            if k>.006: prim('sph',fo,radius=k,location=p+Vector((r.uniform(-.03,.03),r.uniform(-.07,.02),r.uniform(-.03,.05))),segments=8,ring_count=6)
    s=ramp(f,9.6,12); 
    if f>=9.6: c=eo(s)*(1-ei(ramp(f,12.5,19),1.3)); crown(w,.52+.22*s,.74*c,15,4,lean=.55,drops=11,dropv=.55*ramp(f,10,16),dropk=1-ramp(f,15,20)); puddle(w,(.5+.42*eo(ramp(f,9.6,14)))*(1-ei(ramp(f,17,23))),.05,3)
    else: puddle(w,.86*eo(ramp(f,0,5)),.05,3)
def claw(f): # EGO 환수탈취: 검은 손이 땅을 뚫고 나와 빛나는 칼을 움켜쥐고 끌고 들어간다
    bk=m_chitin('#040407','#14141d','#4b4c62',.36); go=m_emit('#ffd27a',1.6+2.4*ramp(f,6,9)*(1-ramp(f,10.5,14)),'#5a4018'); st=m_steel('#2a2418','#a08a58','#ffeebc',rust=0,rough=.22); ta=m_horn(); g=eo(ramp(f,.5,6.5),2); c=ei(ramp(f,7.2,10),2.0); fall=ei(ramp(f,15.5,22.5),1.6); so=m_soil(); dz=-1.9*fall; tr=quake(f,.04)
    sw=eo(ramp(f,2,6),2)*(1-ramp(f,20,22)) # 칼
    if sw>.05: o=[extr('bl',[(-.045,.0),(-.055,.5),(-.030,1.0),(.06,1.26),(.052,.5),(.045,0)],.035,st,bev=.010),extr('fu',[(-.010,.05),(-.012,.9),(.012,.9),(.010,.05)],.045,go,bev=0),lathe('gd',[(0,-.03),(.13,-.02),(.14,.02),(0,.03)],go,20),tube('hn',[(0,0,-.03),(0,0,-.34)],.036,m_plain('#241410',.6),10)]; group(o,(0,-.02,.46-.40*(1-sw)+dz+.05*math.sin(f*.8)*(f<8)),(0,.05+tr,0),.05+1.0*sw)
    B=[(-.50,-.16),(-.30,-.34),(.02,-.42),(.34,-.32),(.52,.02)]
    for i,(x,y) in enumerate(B):
        k=1-c; P=[(x*.55,y*.45+.16,-.25+dz),(x*1.25,y*1.05,.34+dz),(x*(1.30+.42*k),y*(1.15+.6*k),.80+.10*(i%2)+dz),(x*(.30+1.35*k),y*(.30+1.2*k),(1.10+.10*(i%3)+.10*k)+dz)]; Q=spline(P,40); m=max(6,int(40*g)); Q=Q[:m]; R=[.135*(1-.50*(j/39))*(1+.16*max(0,1-abs(j-14)/3.0)+.16*max(0,1-abs(j-27)/3.0)) for j in range(m)]; t=tube('fg',Q,R,bk,16); displace(t,.018,9,i)
        if m>=30: d=(Q[-1]-Q[-4]).normalized(); T_=Q[-1]; e=T_+d*.24*(1 if c<.5 else 1)+Vector((-x*.10*c,-y*.10*c,-.05*c)); tube('tl',[T_-d*.03,T_.lerp(e,.5)+Vector((0,0,.02)),e],[.070,.045,.003],ta,12)
    q=prim('sph',bk,radius=.40*g,location=(0,.14,.02+dz),segments=26,ring_count=16); q.scale=(1.25,1,.75); displace(q,.06,5,2)
    for i in range(9): a=i*.698; k=eo(ramp(f,1+i%3,6))*(1-ramp(f,18,22)); rock((math.cos(a)*.78,math.sin(a)*.50+.05,.02),(.10+.05*(i%3))*k+.001,so,i,rot=k,flat=.6)
def cmdstake(f): # 최초명령: 붉은 회로가 새겨진 검은 말뚝이 내리꽂히고, 바닥으로 명령선이 뻗는다
    bk=m_steel('#08080a','#24252b','#74777f',rust=.05,rough=.3); em=m_emit('#ff2f3a',1.0+4.2*ramp(f,7.5,10)*(1-ramp(f,13,19)),'#34060a'); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.6,10),2.6); fall=ei(ramp(f,18,23)); o=[]; so=m_stone()
    n=6; V=[];Fc=[]; prof=[(0.0,-.30),(.17,.18),(.20,.60),(.22,1.36),(.30,1.44),(.30,1.58),(.18,1.70),(0,1.74)]; o.append(lathe('st',prof,bk,n)); bevel(o[0],.018,2)
    for p in o[0].data.polygons: p.use_smooth=False
    for i in range(n):
        a=(i+.5)*math.tau/n; ca,sa=math.cos(a),math.sin(a); r0=.196*math.cos(math.pi/n)+.006
        o.append(cube(em,(.022,.026,.52),(ca*r0*1.0,sa*r0,.92),(0,0,a),bev=0)); o.append(cube(em,(.022,.10,.024),(ca*r0*.985,sa*r0*.985,.66+.18*(i%2)),(0,0,a),bev=0)); o.append(cube(em,(.022,.10,.024),(ca*r0*1.02,sa*r0*1.02,1.18-.14*(i%2)),(0,0,a),bev=0))
    q=prim('tor',em,major_radius=.285,minor_radius=.020,location=(0,0,1.51),major_segments=6,minor_segments=8); o.append(q)
    group(o,(.0,0,.06+.32*(1-d)-2.0*fall),(quake(f,.05),.10*(1-d)+quake(f,.04,3.1),.25+.9*(1-hv)),(.2+.8*hv)*1.0)
    k=eo(ramp(f,9.6,12.5)); r=random.Random(2)
    if k>.02:
        for i in range(8): # 바닥의 직각 명령선
            a=i*.785+.2; L=(.95+.2*(i%2))*k; b=a+(.5 if i%2 else -.5); P=[Vector((math.cos(a)*.16,math.sin(a)*.12,.02)),Vector((math.cos(a)*L*.55,math.sin(a)*L*.42,.025)),Vector((math.cos(a)*L*.55+math.cos(b)*L*.45,math.sin(a)*L*.42+math.sin(b)*L*.34,.02))]; w=1-ei(ramp(f,16,21)); tube('ln',P,[.030*w+.002,.024*w+.002,.012*w+.001],em,8)
        for i in range(8): a=i*.785+.5; q=rock((math.cos(a)*.30,math.sin(a)*.24,.03),.12*k*(1-fall)+.001,so,i,rot=k,flat=.75)
    chunks(f,9.8,12,5,so,size=(.04,.10),speed=(1.0,2.3),up=(2.2,4.4),src=.3)
def goldport(f): # 질서의 방벽: 금빛 창살문이 위에서 떨어져 길을 막는다
    go=m_gold('#1a1006','#6e5220','#d6b260',.34); em=m_emit('#ffcf6a',.4+2.6*ramp(f,9,10)*(1-ramp(f,12,17)),'#4a340c'); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.4,10),2.4); fall=ei(ramp(f,18,23)); W=.86; o=[]; so=m_stone()
    for i in range(7): x=-W+i*W/3; o.append(tube('b',[(x,0,1.42),(x,0,.20)],.042,go,12)); o.append(tube('sp',[(x,0,.24),(x,0,.17),(x,0,-.10)],[.078,.070,.004],go,4 if 0 else 10)); o.append(prim('sph',go,radius=.062,location=(x,0,1.10),segments=12,ring_count=8))
    for z,h in ((.34,.09),(.78,.07),(1.42,.12)): o.append(cube(go,(2*W+.16,.10,h),(0,0,z),bev=.02))
    A=[(-W-.08,1.46),(-W-.08,1.56),(-.52,1.62),(-.24,1.80),(0,1.88),(.24,1.80),(.52,1.62),(W+.08,1.56),(W+.08,1.46)]; o.append(extr('ar',A,.10,go,bev=.02)); q=prim('sph',em,radius=.085,location=(0,-.07,1.66),segments=18,ring_count=12); q.scale=(1,.5,1); o.append(q)
    for x in (-W/1.5,0,W/1.5): q=prim('tor',go,major_radius=.105,minor_radius=.018,location=(x,-.045,.56)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    group(o,(0,0,.03+.52*(1-d)-2.0*fall),(quake(f,.05),quake(f,.02,3.0),.14),.98*(.35+.65*hv)); 
    for i in range(7): x=-W+i*W/3; k=eo(ramp(f,9.7,11))*(1-fall); rock((x+.05,-.06-.05*(i%2),.03),.085*k+.001,so,i,rot=k,flat=.7)
    chunks(f,9.8,12,7,so,size=(.03,.09),speed=(.9,2.1),up=(1.9,3.9),src=.6)
def blacksun(f): # 검은태양: 빛을 먹는 구가 떠올라 검은 가시를 뻗고 안으로 무너진다. 붉은 테는 가장자리에만 얇게
    bk=m_plain('#020203',.10,spec=.9); th=m_chitin('#040305','#120c10','#4a3036',.3); rm=m_emit('#c8241a',1.1+1.9*ramp(f,7,10)*(1-ramp(f,13,19)),'#3a0806'); ir=m_steel('#141010','#4a3c34','#a8907a',rust=.3,rough=.4); g=eo(ramp(f,1,7.5),2); bu=ramp(f,9.0,10.4); sh=ei(ramp(f,16,22),1.6); R=(.12+.30*g)*(1+.16*math.sin(min(1,bu)*math.pi))*(1-sh); cz=.40+.60*g
    if R<.02: return
    prim('sph',bk,radius=R,location=(0,0,cz),segments=40,ring_count=26); q=prim('sph',rm,radius=R*1.07,location=(0,.14,cz),segments=40,ring_count=26); q.scale=(1.03,.5,1.03)
    for i in range(20):
        a=i*2.39996; zc=1-2*(i+.5)/20; rr=math.sqrt(1-zc*zc); d=Vector((math.cos(a)*rr,math.sin(a)*rr*.9,zc)); d=(d+Vector((.05*math.sin(f*.9+i),0,.05*math.cos(f*.8+i*2)))).normalized(); L=(.16+.08*(i%3))*(.35+.65*g)*(1+1.9*eo(bu)*(1-ramp(f,13,18)))*(1-sh)
        tube('th',[Vector((0,0,cz))+d*(R*.86),Vector((0,0,cz))+d*(R+L*.45),Vector((0,0,cz))+d*(R+L)],[R*.17,R*.10,.003],th,10); tube('tg',[Vector((0,0,cz))+d*(R+L*.72),Vector((0,0,cz))+d*(R+L*1.03)],[R*.060,.003],rm,8)
    o=[prim('tor',ir,major_radius=R*1.72,minor_radius=.034*(1-sh)+.002,location=(0,0,0),major_segments=64,minor_segments=10)]
    for i in range(10): a=i*math.tau/10; o.append(cube(ir,(.10*(1-sh)+.004,.055*(1-sh)+.003,.085*(1-sh)+.003),(math.cos(a)*R*1.72,math.sin(a)*R*1.72,0),(0,0,a),bev=.01))
    group(o,(0,0,cz),(.42,.20,f*.13),1)
OBJ={k:globals()[k] for k in ('ribs','splitwall','timering','furnace','palm','levstone','wavefan','claw','cmdstake','goldport','blacksun')}

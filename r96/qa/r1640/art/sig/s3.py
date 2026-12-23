# 1~2부 고유 스킬 입체 3
from kit import *
from s2 import lathe
def piv(o,c): # c 를 축으로 도는 묶음
    g=group(o,tuple(-Vector(c))); p=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(p); g.parent=p; return p
def fall_at(z0,vz,u,g=4.6,floor=.06): z=z0+vz*u-g*u*u; return (z,0) if z>floor else (floor,min(1,(floor-z)/.5))
def mirror(f): # 질투: 거울 조각이 솟고, 비친 얼굴처럼 금이 가 깨진다
    mi=M('mir'); v=coords(mi); n=nz(mi,v,2.2,4,.5,.6); c=mi.ramp(n,[(.34,hx('#1c3a38')),(.52,hx('#7fb8ac')),(.68,hx('#eafff6'))]); mi.link(c,mi.b.inputs['Base Color']); mi.b.inputs['Roughness'].default_value=.07; mi.b.inputs['Metallic'].default_value=.85; mi.b.inputs['Emission Color'].default_value=(*hx('#3f9a86'),1); mi.b.inputs['Emission Strength'].default_value=.10+.5*ramp(f,8,10)*(1-ramp(f,12,16)); ed=m_emit('#8affd8',2.0*ramp(f,7,10)*(1-ramp(f,13,18))+.25,'#1c4a40'); dk=m_plain('#04100e',.5); br=m_gold('#1a140c','#5a4a28','#b09a5c'); r=random.Random(9)
    S=[(-.06,.08,1.92,.40,-.05,0),(-.60,.0,1.22,.30,-.34,1.2),(.52,-.04,1.42,.32,.28,.8),(-.30,-.28,.78,.24,-.20,2.0),(.24,-.30,.66,.22,.16,2.6),(.92,.10,.72,.22,.50,2.2)]; t=max(0,(f-15.6)/16)
    for i,(x,y,h,w,ti,dl) in enumerate(S):
        g=eo(ramp(f,.5+dl*.8,8+dl*.5),1.7)*.46+.54*eo(ramp(f,7.2+dl*.4,10+dl*.35),3); 
        if g<.03: continue
        L=[(-w,-.3),(-w*.82,h*.42),(-w*1.02,h*.60),(-w*.35,h*.86),(w*.12,h),(w*.62,h*.66),(w*.78,h*.44),(w*1.0,h*.2),(w*.86,-.3)]; ctr=(0,h*.45); 
        if t<=0:
            o=[extr('m',L,.05,mi,smooth=False,bev=.012),extr('e',[(a*1.05,b*1.012+.0) for a,b in L],.026,ed,bev=0)]
            ck=eo(ramp(f,9.6+dl*.2,12)); 
            if ck>0: # 금
                for q in range(6): a=q*1.05+i; P=[(ctr[0]+math.cos(a)*w*.9*ck*s+.03*math.sin(s*9+q),-.032,ctr[1]+math.sin(a)*h*.42*ck*s+.03*math.cos(s*7+q)) for s in (0,.25,.5,.75,1)]; o.append(tube('ck',P,[.014,.012,.010,.007,.003],dk,6))
            group(o,(x,y,-(h+.1)*(1-g)),(.06,ti,.25*(1 if x<0 else -1)))
        else:
            for q in range(len(L)):
                a,b=L[q],L[(q+1)%len(L)]; ctr3=((a[0]+b[0]+ctr[0])/3,0,(a[1]+b[1]+ctr[1])/3); 
                if ctr3[2]<0: continue
                o=[extr('m',[ctr,a,b],.05,mi,smooth=False,bev=.008)]; p=piv(o,ctr3); wx=x+ctr3[0]*math.cos(ti)+ctr3[2]*math.sin(ti); wz=ctr3[2]*math.cos(ti)-ctr3[0]*math.sin(ti); s=r.uniform(.5,1.1); zz,lay=fall_at(wz,r.uniform(.2,.9),t); k=1-.8*ramp(f,20,23); put(p,(wx+(wx-x*.6)*s*t*1.6,y-.4*t*r.uniform(-.4,1),zz),(lay*1.3+t*r.uniform(-1,1)*2,ti+t*r.uniform(-1,1)*4*(1-lay),r.uniform(-1,1)*t*2),k)
def pot(f): # 탐식의 폐기주방: 무쇠솥이 떨어져 엎어지고 위액이 쏟아져 튄다
    ir=m_steel('#0d0c0c','#2e2a28','#7a7068',rust=.6,rough=.5); ac=m_liquid('#22280a','#76902a','#d8e85a',.07,emit='#b8d83a',es=.35); d=ei(ramp(f,7.2,10),2.1); hv=eo(ramp(f,1,5),2); tip=eo(ramp(f,9.8,13),2.4); z=1.02*(1-d)+.05*math.sin(f*.6)*(1-d); sh=.04*math.sin(f*2.6)*math.exp(-max(0,f-10)*.5)*(f>=10); fall=ei(ramp(f,18,23)); o=[]
    o.append(lathe('pot',[(.0,.02),(.30,.03),(.50,.14),(.60,.36),(.58,.60),(.50,.72),(.56,.78),(.60,.80),(.60,.86),(.54,.86),(.47,.74),(.53,.58),(.55,.36),(.45,.18),(.28,.08),(.0,.07)],ir,44)); 
    for s in (-1,1): o.append(tube('hd',spline([(s*.57,0,.62),(s*.76,0,.66),(s*.78,0,.50),(s*.60,0,.44)],14),.036,ir,10))
    for i in range(3): a=2.1*i+.6; o.append(tube('ft',[(math.cos(a)*.36,math.sin(a)*.36,.10),(math.cos(a)*.42,math.sin(a)*.42,-.10)],[.07,.045],ir,10))
    if tip<.35: o.append(prim('cyl',ac,vertices=36,radius=.50,depth=.02,location=(0,0,.70+.02*math.sin(f))))
    p=piv(o,(0,0,.35)); put(p,(.30*tip,.08*tip,z+.43+.06*tip-.8*fall),(.12*(1-tip),-.18*(1-d)-1.42*tip*1.0+sh,.35*tip))
    if f>=9.8:
        g=eo(ramp(f,10,15)); q=1-.55*ramp(f,18,23); puddle(ac,(.25+.55*g)*q,.07,3,wob=.28).location=(-.34*g,-.05,0); b=eo(ramp(f,10.2,12.8),2.2)*(1-ei(ramp(f,14,20))); 
        for q in crown(ac,.24+.03*(f-10),1.25*b,10,12,lean=.6,thick=.08,drops=9,dropv=(f-10)*.12,dropk=1.2*(1-ramp(f,14,19))): q.location=(q.location[0]-.40,q.location[1]-.05,q.location[2])
def heel(f): # 색욕: 붉은 하이힐이 내리찍는다
    rd=m_plain('#8c0c16',.10,spec=.9); rd.b.inputs['Coat Weight'].default_value=.7; rd.b.inputs['Coat Roughness'].default_value=.05; dk=m_plain('#0c0608',.4); ins=m_pale('#2a1416','#6a2a30','#a8565a',.5); so=m_soil('#0a0708','#2a1a1e','#523840'); em=m_emit('#ff4a5c',3.0*ramp(f,8.5,10)*(1-ramp(f,12,16)),'#3a060a'); d=ei(ramp(f,7.2,10),2.3); hv=eo(ramp(f,1,5),2); lift=.62*(1-d)+.04*math.sin(f*.6)*(1-d); tilt=-.30*(1-d)-.02; sh=.03*math.sin(f*2.8)*math.exp(-max(0,f-10)*.6)*(f>=10); fall=ei(ramp(f,18,23)); o=[]
    # 발등을 따라 단면을 잇는다 (x: 앞코 +, z: 높이)
    T=[(1.02,.050,.02,.03),(.98,.060,.10,.055),(.86,.075,.185,.085),(.66,.085,.225,.115),(.44,.11,.215,.14),(.22,.20,.180,.15),(.0,.36,.150,.15),(-.22,.56,.145,.16),(-.42,.74,.150,.19),(-.58,.84,.140,.23),(-.66,.88,.100,.25)]
    V=[];Fc=[];ns=18
    for x,z,w,h in T: # 위가 열린 U 단면
        open_=x<.52
        for j in range(ns+1):
            a=math.pi*(1+j/ns) if open_ else None
            if open_: u=j/ns*2-1; yy=w*math.copysign(min(1,abs(u)*1.6),u); zz=z+(h*1.15*max(0,(abs(u)-.55)/.45)**.8)
            else: aa=math.pi*1.5+(j/ns*2-1)*math.pi*.98; yy=w*math.cos(aa); zz=z+h*.5+h*.62*math.sin(aa)
            V.append((x,yy,zz))
    m=ns+1
    for i in range(len(T)-1):
        for j in range(ns): Fc.append((i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))
    b=obj('up',V,Fc,rd); q=b.modifiers.new('so','SOLIDIFY'); q.thickness=.028; subsurf(b); o.append(b)
    sl=[(x,z-.012) for x,z,w,h in T]; W=[w for *_,w,h in T]; V=[];Fc=[]
    for (x,z),w in zip(sl,W): V+=[(x,-w*.98,z),(x,w*.98,z)]
    for i in range(len(sl)-1): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
    s_=obj('so',V,Fc,dk); q=s_.modifiers.new('so','SOLIDIFY'); q.thickness=.035; o.append(s_); o.append(tube('heel',spline([(-.56,0,.84),(-.56,0,.60),(-.50,0,.30),(-.47,0,.0)],20),[.125-.095*min(1,i/9)**.7 for i in range(20)],rd,14)); o.append(prim('cyl',dk,vertices=16,radius=.036,depth=.05,location=(-.47,0,.0)))
    p=piv(o,(-.47,0,0)); put(p,(-.42,.0,lift+.02-.7*fall),(0,tilt+sh,-.42),1.08)
    if f>=9.4: # 뒷굽이 뚫은 자리의 붉은 금
        k=eo(ramp(f,9.6,12)); 
        for i in range(7): a=i*.897+.3; L=(.45+.35*((i*5)%3)/2)*k; P=[(-.42+math.cos(a)*L*s+.03*math.sin(s*8+i),math.sin(a)*L*s*.9+.03*math.cos(s*7+i),.012) for s in (0,.25,.5,.75,1)]; tube('ck',P,[.030,.026,.020,.012,.003],em if ramp(f,16,20)<1 else dk,6)
        chunks(f,9.6,10,3,so,size=(.045,.09),speed=(1.2,2.4),up=(1.8,3.8))
def ledger(f): # 금고 장부: 바닥에 펼쳐진 장부가 덫처럼 '쾅' 닫히고 잠금쇠와 사슬이 걸린다
    le=m_pale('#160a08','#4a2018','#8a4a34',.5); go=m_gold('#2a1a0a','#8a6422','#f0c868',.3); pa=m_pale('#7a6a4c','#c8b68c','#eadfbe',.8); ink=m_plain('#2a1510',.7); ir=m_steel('#0f1012','#3a3e42','#8f979a',rust=.3); em=m_emit('#ffcf6a',1.8*ramp(f,4,8)*(1-ramp(f,9,11))+.02,'#4a3410'); fall=ei(ramp(f,18,23)); L=1.62; W=1.12
    shut=ei(ramp(f,7.8,10),2.6); bn=.05*math.sin(f*2.6)*math.exp(-max(0,f-10)*.6)*(f>=10); th=math.radians(5+7*ramp(f,3,7.5)+3*math.sin(f*1.1)*(f<8)+(84-12)*shut)-bn; o=[]
    for s in (-1,1): # s<0 = 카메라 쪽 앞표지
        g=[]; c=prim('cube',le,size=1,location=(0,W/2,-.03)); c.scale=(L,W,.06); bevel(c,.02,2); g.append(c)
        for x in (-1,1):
            for y in (.09,W-.09): q=prim('cube',go,size=1,location=(x*(L/2-.09),y,-.032)); q.scale=(.20,.20,.085); bevel(q,.02,2); g.append(q)
        if s<0:
            q=lathe('md',[(.0,-.05),(.24,-.05),(.26,-.02),(.26,.0)],go,30); q.location=(0,W/2,-.045); g.append(q); q=lathe('m2',[(.0,-.07),(.11,-.07),(.13,-.05),(.13,-.03)],go,24); q.location=(0,W/2,-.045); g.append(q)
        pg=prim('cube',pa,size=1,location=(0,W/2-.03,.06)); pg.scale=(L-.12,W-.12,.115); bevel(pg,.02,2); g.append(pg)
        for k in range(7): # 적힌 줄(지출·이름)
            for xx,ll in ((-.36,.52-.09*((k*3)%4)),(.40,.40-.07*((k*5)%3))): q=prim('cube',em if k in(2,5) and xx>0 else ink,size=1,location=(xx,.17+.125*k,.120)); q.scale=(ll,.026,.008); g.append(q)
        for q in g: # 앞장은 -y, 뒷장은 +y 로 눕는다
            pass
        h=group(g,(0,0,0),(0,0,math.pi if s<0 else 0)); p=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(p); h.parent=p; put(p,(0,s*.035,0),(th if s>0 else -th,0,0)); o.append(p)
    o.append(tube('sp',[(-L/2,0,-.02),(L/2,0,-.02)],.085,le,14)); 
    for x in (-.52,0,.52): o.append(tube('rb',[(x-.035,0,-.02),(x+.035,0,-.02)],.102,go,14))
    lk=ramp(f,9.4,10.8)
    if lk>0: q=prim('cube',go,size=1,location=(0,0,W+.03)); q.scale=(.30,.40*lk,.20); bevel(q,.03,2); o.append(q); q=prim('cube',go,size=1,location=(0,-.20,W-.07)); q.scale=(.24,.06,.30*lk); bevel(q,.02,2); o.append(q); q=prim('sph',m_plain('#0a0605',.5),radius=.04,location=(0,-.235,W-.05),segments=10,ring_count=8); o.append(q)
    k=eo(ramp(f,9.8,12.4)); n=17
    for i in range(int(n*k)):
        t=i/(n-1); l=prim('tor',ir,major_radius=.080,minor_radius=.023,location=(-.80+1.60*t,-.20-.05*math.sin(math.pi*t),.22+.62*t)); l.scale=(1.35,1,1); l.rotation_euler=((math.pi/2 if i%2 else .35),-.37,0); o.append(l)
    group(o,(0,.02,.06-1.0*fall),(-.03,.05,-.20),.98)
    def coin(at,s,mat,seed,rot=0,flat=1): c=prim('cyl',go,vertices=22,radius=s,depth=s*.28,location=at); bevel(c,s*.08,2); c.rotation_euler=(rot,rot*.6,seed); return c
    chunks(f,9.6,12,21,go,size=(.065,.095),speed=(1.0,2.2),up=(3.4,5.2),src=.4,make=coin)
def beast(f): # 분노의 짐승 불길: 숯이 된 짐승 머리뼈가 솟아 문다
    bo=m_pale('#1a0f0c','#5a3a2c','#b98a66',.55); em=m_emit('#ff7a24',3.6*ramp(f,3,9)*(1-ramp(f,14,20))+.2,'#4a1606'); te=m_pale('#6a5440','#cbb490','#f4e8cc',.4); up=eo(ramp(f,1,7),2); bite=ei(ramp(f,8.2,10),2.4); reop=.16*eo(ramp(f,11,15)); op=(.95*eo(ramp(f,4,8),2))*(1-bite)+reop*(f>10); fall=ei(ramp(f,18,23)); z=-1.6*(1-up)-1.0*fall; o=[]
    def loft(name,S,mat,ns=22,lump=.03,seed=1): # (x, z중심, 반폭, 반높이)
        V=[];Fc=[]
        for x,zc,w,h in S:
            for j in range(ns): a=6.283*j/ns; V.append((x,w*math.copysign(abs(math.cos(a))**.8,math.cos(a)),zc+h*math.copysign(abs(math.sin(a))**.9,math.sin(a))))
        for i in range(len(S)-1):
            for j in range(ns): Fc.append((i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j))
        Fc+= [tuple(range(ns))[::-1],tuple(range((len(S)-1)*ns,len(S)*ns))]; q=subsurf(obj(name,V,Fc,mat)); displace(q,lump,5,seed); return q
    U=[]; U.append(loft('sk',[(-.74,.34,.16,.16),(-.62,.36,.34,.30),(-.36,.38,.42,.34),(-.10,.32,.38,.30),(.10,.22,.25,.21),(.40,.15,.19,.15),(.66,.12,.16,.12),(.78,.10,.09,.08)],bo,seed=3))
    for s in (-1,1):
        U.append(prim('sph',m_plain('#0a0403',.7),radius=.115,location=(-.02,s*.27,.40),segments=16,ring_count=12)); U.append(prim('sph',em,radius=.066,location=(.03,s*.315,.40),segments=14,ring_count=10)); U.append(tube('brow',spline([(-.22,s*.30,.60),(.0,s*.34,.56),(.16,s*.24,.42)],12),[.03+.045*math.sin(math.pi*i/11) for i in range(12)],bo,10)); U.append(tube('horn',spline([(-.50,s*.26,.56),(-.66,s*.44,.84),(-.60,s*.52,1.16)],18),[.10*(1-i/17)+.006 for i in range(18)],bo,12)); U.append(prim('sph',m_plain('#0a0403',.7),radius=.035,location=(.74,s*.06,.17),segments=10,ring_count=8))
        for i,(x,l) in enumerate([(.70,.13),(.58,.34),(.42,.16),(.28,.18),(.14,.16)]): U.append(thorn((x,s*(.115+.02*i),.06),(0,0,-1),l,.036+.018*(l>.3),te))
    L=[loft('jw',[(-.62,.0,.20,.12),(-.40,-.06,.26,.11),(-.10,-.10,.22,.09),(.24,-.12,.16,.075),(.54,-.11,.13,.07),(.66,-.09,.07,.05)],bo,seed=7,lump=.02)]
    for s in (-1,1):
        for i,(x,l) in enumerate([(.60,.12),(.47,.28),(.30,.14),(.16,.15),(.02,.13)]): L.append(thorn((x,s*(.09+.02*i),-.07),(0,0,1),l,.032+.014*(l>.25),te))
    L.append(prim('sph',em,radius=.13,location=(-.30,0,.02),segments=14,ring_count=10)); j=piv(L,(-.60,0,.02)); put(j,(-.60,0,.02),(0,.52*op,0)); hd=group(U+[j]); p=piv([hd],(-.60,0,.1)); put(p,(-.42,.05,.72+z),(0,-.30*op-.12+.05*math.sin(f*2.7)*math.exp(-max(0,f-10)*.5)*(f>=10),-.55),.98)
    for i in range(6): a=i*1.05+.2; rock((math.cos(a)*.62-.1,math.sin(a)*.5,.02),.10*up*(1-fall)+.001,m_soil(),i,flat=.6)
def spears(f): # 성당: 첨탑처럼 솟는 쇠 창
    ir=m_steel('#0e1014','#3c414a','#a8b0ba',rust=.22,rough=.30); go=m_gold('#2a1a0a','#8a6a2c','#f2d68a',.3); em=m_emit('#e8b45a',1.8*ramp(f,8,10)*(1-ramp(f,12,18))+.08,'#4a3410'); so=m_stone('#0f0e10','#2c2a28','#5a544c'); fall=ei(ramp(f,17,23))
    S=[(0,.0,2.02,.0,0,1.0),(-.56,-.05,1.52,-.17,.8,.84),(.58,-.02,1.62,.18,.5,.86)]
    for i,(x,y,h,ti,dl,s) in enumerate(S):
        g=.34*eo(ramp(f,.5+dl*.7,7.4),1.7)+.66*eo(ramp(f,7.6+dl*.7,9.9+dl*.6),3)
        if g<.04: continue
        H=h; o=[lathe('sf',[(.13*s,-.3),(.12*s,.10),(.085*s,.16),(.080*s,H-.86*s),(.11*s,H-.82*s),(.11*s,H-.76*s),(.07*s,H-.70*s),(.07*s,H-.60*s)],ir,8)]
        for p in o[0].data.polygons: p.use_smooth=False
        q=extr('tip',[(0,0),(-.10*s,.05*s),(-.215*s,.26*s),(-.10*s,.40*s),(0,.86*s),(.10*s,.40*s),(.215*s,.26*s),(.10*s,.05*s)],.085*s,ir,bev=.022); q.location=(0,0,H-.80*s); o.append(q); q=extr('in',[(0,.12*s),(-.075*s,.27*s),(0,.62*s),(.075*s,.27*s)],.10*s,em,bev=0); q.location=(0,0,H-.80*s); o.append(q)
        for k in (-1,1): o.append(tube('cu',spline([(0,0,H-.86*s),(k*.20*s,0,H-.90*s),(k*.33*s,0,H-.70*s),(k*.25*s,0,H-.56*s),(k*.19*s,0,H-.64*s)],18),[.044*s*(1-.55*j/17) for j in range(18)],go,8))
        for zz in (H-.92*s,.42*H,.20*H): o.append(lathe('rg',[(.07*s,-.035),(.125*s,-.03),(.140*s,.0),(.125*s,.03),(.07*s,.035)],go,20,at=(0,0,zz)))
        group(o,(x,y,-(h+.05)*(1-g)-.9*h*fall),(.04,ti+.02*math.sin(f*2.8+i)*math.exp(-max(0,f-10)*.5)*(f>=10),.12*i))
        for j in range(5): a=j*1.257+i; k=eo(ramp(f,6+dl,10+dl)); rock((x+math.cos(a)*.20*s,y+math.sin(a)*.17*s,.02+.05*k),.115*s*k*(1-fall)+.001,so,i*5+j,rot=k,flat=.6)
    chunks(f,9.2,12,13,so,size=(.05,.11),speed=(1.1,2.3),up=(2.2,4.4),src=.6)
def wax(f): # 그룹 회장: 도장이 내리찍혀 붉은 밀랍 인장을 남기고, 인장이 금 가 지워진다
    br=m_gold('#1f140a','#6e4f1e','#d8b060',.3); wd=m_pale('#120907','#3c1c14','#7c4430',.35); wx=m_liquid('#3a0508','#8c141c','#d8464c',.22); dk=m_plain('#16080a',.6); em=m_emit('#ff5a50',2.6*ramp(f,9.6,11)*(1-ramp(f,14,18))+.05,'#2a0608'); d=ei(ramp(f,7.2,10),2.3); hv=eo(ramp(f,1,5),2); out=eo(ramp(f,11.4,16),2); z=.60*(1-d)+.06+.05*math.sin(f*.6)*(1-d)+.95*out; fd=ramp(f,14,16.5)
    if fd<1:
        o=[lathe('st',[(.0,.0),(.46,.0),(.48,.03),(.48,.12),(.40,.17),(.20,.22),(.13,.30),(.12,.34)],br,40),lathe('hd',[(.115,.34),(.15,.42),(.105,.58),(.12,.80),(.19,.98),(.20,1.08),(.14,1.20),(.0,1.23)],wd,32)]; o.append(lathe('r',[(.13,.33),(.165,.345),(.165,.375),(.13,.39)],br,28)); group(o,(0,0,z),(.06,-.12*(1-d)+.03*math.sin(f*2.8)*math.exp(-max(0,f-10)*.6)*(f>=10),0),1.12*(1-.0*fd)*(1-.35*fd))
    if f>=9.6:
        g=eo(ramp(f,9.6,12)); br_=max(0,(f-16)/16); n=9; r=random.Random(8); R=.70*g
        for i in range(n):
            a0=6.283*i/n+.1*math.sin(i*3); a1=6.283*(i+1)/n+.1*math.sin((i+1)*3); V=[(0,0,.10)]; m=9; Fc=[]
            for q,h in ((.55,.10),(.62,.15),(.80,.16),(.94,.12),(1.0,.0)):
                for j in range(m+1): a=a0+(a1-a0)*j/m; rr=R*q*(1+(.09*math.sin(a*5+1)+.05*math.sin(a*11))*(q>.9)); V.append((math.cos(a)*rr,math.sin(a)*rr*.94,h))
            for j in range(m): Fc.append((0,1+j,2+j))
            for k in range(4):
                for j in range(m): b=1+k*(m+1); Fc.append((b+j,b+m+1+j,b+m+2+j,b+1+j))
            q=obj('wx',V,Fc,wx); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.03; am=(a0+a1)/2; q.location=(math.cos(am)*br_*.55,math.sin(am)*br_*.45,.02+.10*math.sin(min(1,br_*2.2)*math.pi)*(i%3)*.6); q.rotation_euler=(br_*.8*math.sin(am),-br_*.8*math.cos(am),br_*.6*(1 if i%2 else -1)); s=1-.7*ramp(f,20,23); q.scale=(s,s,s)
            if br_<=0: c=ramp(f,11.5,15); P=[(math.cos(a0)*R*.98*c*s_+.0,math.sin(a0)*R*.92*c*s_,.175-.03*(s_<.5)) for s_ in (.05,.35,.65,1)]; tube('ck',P,[.012,.014,.012,.004],em,6) if c>.05 else None
        if br_<=0: # 인장 무늬(별이 아닌 문장: 지워지는 이름줄)
            for k,(l,yy) in enumerate([(.30,.16),(.42,.0),(.26,-.16)]): q=prim('cube',dk,size=1,location=(0,yy*g,.115)); q.scale=(l*g*2*.9,.05,.03)
def pod(f): # 생체부트로더: 등뼈 같은 기계 척추가 솟아 켜지고, 복제된 몸이 갈라져 나간다(복제·방전은 겹칠 때)
    ir=m_steel('#0d1012','#36434a','#9fb4ba',rust=.15,rough=.3); bo=m_pale('#4a4a44','#9ea69a','#dfe6d8',.4); em=m_emit('#5affc8',3.4*ramp(f,4,10)*(1-ramp(f,14,20))+.15,'#0c3a30'); ca=m_plain('#0c1012',.45); up=eo(ramp(f,1,8.5),2)*.8+.2*eo(ramp(f,8.6,10.2),3); fall=ei(ramp(f,17,23)); o=[]; n=9
    def cur(t): return (.16*math.sin(t*3.4+.3+f*.06),0,1.86*t+.06)
    for i in range(n):
        t=i/(n-1); x,y,z=cur(t); s=1-.45*t; q=lathe('vt',[(.0,-.075),(.17,-.075),(.20,-.03),(.17,.0),(.20,.03),(.17,.075),(.0,.075)],bo if i%2==0 else ir,20,at=(x,y,z)); q.scale=(s,s,1); o.append(q)
        if i<n-1: a,b,c=cur(t+.5/(n-1)); q=prim('cyl',em,vertices=18,radius=.12*s,depth=.07,location=(a,b,c)); o.append(q)
        for sd in (-1,1): L=(.46*math.sin(math.pi*min(1,t*1.05+.12))**.8+.10)*(.55+.45*ramp(f,8.5,10.5)); P=spline([(x+sd*.12*s,0,z),(x+sd*L*.7,-.16,z+.10),(x+sd*L,-.30,z-.05)],12); o.append(tube('rb',P,[.050*s*(1-.75*j/11)+.006 for j in range(12)],ir,8))
    x,y,z=cur(1.06); hd=prim('sph',ir,radius=.17,location=(x,-.02,z+.10),segments=20,ring_count=14); hd.scale=(1,.95,1.15); o.append(hd); o.append(prim('sph',em,radius=.075,location=(x,-.15,z+.10),segments=14,ring_count=10))
    group(o,(0,.05,-2.1*(1-up)-1.2*fall),(.04,.02*math.sin(f*2.9)*math.exp(-max(0,f-10)*.5)*(f>=10),.18),.95)
    for i in range(6): a=i*1.047+.4; l=eo(ramp(f,1+i*.4,8)); P=spline([(math.cos(a)*.14,math.sin(a)*.14,.12),(math.cos(a)*.45*l,math.sin(a)*.42*l,.16*l+.02),(math.cos(a)*.90*l,math.sin(a)*.78*l,.03)],16); tube('cb',P,.036*(1-.6*fall),ca,8) if l>.1 else None
def coins(f): # 소년 맘몬: 금화가 소용돌이로 솟아 고리로 조이고, 쏟아진다
    go=m_gold('#2a1a0a','#94691f','#ffdc7c',.24); em=m_emit('#ffcf5a',1.6*ramp(f,8,10)*(1-ramp(f,12,16))+.05,'#5a3c0c'); r=random.Random(12); n=28
    for i in range(n):
        u=i/n; s=r.uniform(.120,.165); ph=u*6.283*2+f*.42; g=eo(ramp(f,u*4,u*4+4),2); sq=ei(ramp(f,7.4,10),2); R=(.46+.40*math.sin(u*math.pi))*(1-.42*sq)*(.4+.6*g); z=(.10+1.75*u)*g; x,y=math.cos(ph)*R,math.sin(ph)*R*.9; t=max(0,(f-10.2-u*1.2)/16); rot=(math.pi/2*.9+.3*math.sin(i),0,ph+math.pi/2)
        if g<=.02: continue
        if t>0: 
            sp=r.uniform(.4,1.15); x+=math.cos(ph)*sp*(1-math.exp(-t*3.2))*.8; y+=math.sin(ph)*sp*(1-math.exp(-t*3.2))*.7; zz,lay=fall_at(z,r.uniform(.4,1.3),t,floor=.03+.03*(i%3)); z=zz; rot=(rot[0]*(1-lay)+lay*r.uniform(-.25,.25)+t*7*(1-lay),lay*r.uniform(-.2,.2),rot[2]+t*3*(1-lay))
        k=1-ramp(f,19+u*2,21.5+u*1.5); 
        if k<=.03: continue
        c=lathe('c',[(.0,-.13),(.86,-.13),(1,-.10),(1,.10),(.86,.13),(.80,.07),(.0,.07)],go,22); put(c,(x,y,z),rot,s*k); 
        if i%4==0: q=prim('sph',em,radius=.4,location=(0,0,.09),segments=10,ring_count=6); q.scale=(1,1,.2); q.parent=c
def thorns(f): # 겨울숲: 얼어붙은 가시덤불이 솟고 서리가 깨진다
    st=m_root(hi='#5a5a66',tip='#b8c8d8'); ic=m_glass('#bfe4ff',.10,.55); ic.b.inputs['Emission Color'].default_value=(*hx('#6fb8ee'),1); ic.b.inputs['Emission Strength'].default_value=.18+.9*ramp(f,8.5,10)*(1-ramp(f,12,16)); fr=m_plain('#d8ecf8',.5,emit='#9fd0f4',es=.25); fall=ei(ramp(f,17.5,23)); r=random.Random(3); w=.03*math.sin(f*.6)
    S=[((-.10,0),[(-.34,.55),(.10,1.15),(.62,1.72)],.17,0),((.15,-.1),[(.52,.50),(.86,.95),(.60,1.38)],.12,.8),((-.2,.05),[(-.72,.42),(-.98,.92),(-.62,1.36)],.125,.5),((.0,-.2),[(-.30,.22),(-.72,.36),(-1.08,.10)],.085,1.4),((.1,-.15),[(.42,.26),(.80,.34),(1.12,.06)],.085,1.1)]
    for i,((x0,y0),C,rr,dl) in enumerate(S):
        g=.36*eo(ramp(f,.3+dl*.7,7.2),1.7)+.64*eo(ramp(f,7.5+dl*.6,10.2+dl*.4),3); c=[(x0,y0,-.2-.6*fall)]+[(x+w*(k+1)*.5,y0*(1-k*.3),z-.6*fall) for k,(x,z) in enumerate(C)]; o=grow('t%d'%i,c,rr,g,st,i+3,seg=12); P=spline(c,64); m=int(64*g)
        for k in range(6,m-3,5): 
            a=k*2.4; d=(math.cos(a),-.5*abs(math.sin(a))-.2,math.sin(a)*.8+.2); q=rr*(1-k/64)**.8; thorn((P[k][0]+d[0]*q*.7,P[k][1]+d[1]*q*.7,P[k][2]+d[2]*q*.7),d,.11+.09*rr/.17,.026,fr if k%2 else st)
    for i in range(11): # 바닥 얼음 결정
        a=i*.571+.2; k=eo(ramp(f,4+i%4,10.5))*(1-ei(ramp(f,16+i%3,20+i%3))); h=(.18+.30*((i*7)%5)/4)*k; R=.30+.30*((i*3)%4)/3
        if h>.03: d=Vector((math.cos(a)*.6,math.sin(a)*.5,1)).normalized(); at=Vector((math.cos(a)*R,math.sin(a)*R*.85,-.02)); q=tube('ic',[at,at+d*h*.72,at+d*h],[.055+.05*h,.05+.04*h,.004],ic,6); [setattr(p,'use_smooth',False) for p in q.data.polygons]
    def shard(at,s,mat,seed,rot=0,flat=1): q=tube('is',[(0,0,-s*1.5),(0,0,0),(0,0,s*1.7)],[.003,s*.55,.003],ic,5); [setattr(p,'use_smooth',False) for p in q.data.polygons]; put(q,at,(rot,rot*.7,seed)); return q
    chunks(f,9.6,15,6,ic,size=(.05,.10),speed=(1.2,2.8),up=(2.0,4.4),src=.4,make=shard)
OBJ={k:globals()[k] for k in ('mirror','pot','heel','ledger','beast','spears','wax','pod','coins','thorns')}

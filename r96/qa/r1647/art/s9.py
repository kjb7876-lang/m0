# 사몽·역행·엔딩 보스 고유 스킬 입체 (2) : 검은 고리 · 강재헌 · 교주의 인장
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
from floor12 import meta
mixh=lambda a,b,k:'#%02x%02x%02x'%tuple(int(round(int(a[i:i+2],16)*(1-cl(k))+int(b[i:i+2],16)*cl(k))) for i in (1,3,5))
def solidify(o,t,off=0): q=o.modifiers.new('so','SOLIDIFY'); q.thickness=t; q.offset=off; return o
def copy(o): c=o.copy(); bpy.context.scene.collection.objects.link(c); return c
def grid(name,fn,nu,nv,mat,wrap=False,hide=None): # 매개변수 면 fn(i/nu, j/nv)
    V=[fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+(0 if wrap else 1))]; w=nv if wrap else nv+1; Fc=[]
    for i in range(nu):
        for j in range(nv):
            if hide and hide((i+.5)/nu,(j+.5)/nv): continue
            j2=(j+1)%w; Fc.append((i*w+j,i*w+j2,(i+1)*w+j2,(i+1)*w+j))
    return obj(name,V,Fc,mat)
def sawring(R,r,t,n,mat,a0=0.0,a1=6.2832,th=.0): # 한쪽으로 누운 톱니를 두른 고리(되감개): x-z 평면
    m=n*6; V=[];Fc=[]; W=(a1-a0)
    for i in range(m+1):
        a=a0+W*i/m; q=(i%6)/6; ro=R+t*(q**.9 if i%6 else 0)*(1 if i<m else 0); ri=r+.010*math.sin(a*9)
        for y in (-.055,.055): V+=[(math.cos(a)*ro,y*(.55 if q>.6 else 1),math.sin(a)*ro),(math.cos(a)*(ro*.35+ri*.65),y*1.25,math.sin(a)*(ro*.35+ri*.65)),(math.cos(a)*ri,y*.8,math.sin(a)*ri)]
    for i in range(m):
        A=i*6; B=A+6; Fc+=[(A,A+1,B+1,B),(A+1,A+2,B+2,B+1),(A+3,B+3,B+4,A+4),(A+4,B+4,B+5,A+5),(A,B,B+3,A+3),(A+2,A+5,B+5,B+2)]
    Fc+=[(0,3,4,5,2,1),(m*6,m*6+1,m*6+2,m*6+5,m*6+4,m*6+3)]; o=obj('saw',V,Fc,mat); bevel(o,.008,1); return o
def dobok(cloth,dark,belt,lean=0.0): # 속이 빈 도복: 몸판, 깃, 소매, 띠
    S=[(0,.335,.185),(.10,.300,.170),(.24,.255,.150),(.31,.235,.140),(.44,.262,.155),(.60,.298,.160),(.72,.305,.145),(.80,.255,.118),(.86,.165,.098)]; nu=len(S)-1
    def body(u,v):
        q=u*nu; i=min(int(q),nu-1); t=q-i; t=t*t*(3-2*t); z,a,b=[S[i][k]*(1-t)+S[i+1][k]*t for k in range(3)]; an=v*math.tau; w=1+(.050*math.sin(an*7+z*6)+.035*math.sin(an*13-z*11))*(1.25 if z<.34 else .45); c,s=math.cos(an),math.sin(an); return (a*w*(abs(c)**.82)*(1 if c>0 else -1),b*w*s,z)
    o=[solidify(grid('body',body,34,72,cloth,True),.020),]; q=prim('cyl',dark,vertices=30,radius=1,depth=.01,location=(0,0,.80)); q.scale=(.235,.105,1); o.append(q)
    for s,lift in ((1,.012),(-1,.0)): # 여민 깃
        P=spline([(s*.13,.055,.905),(s*.155,-.075,.84),(s*.10,-.168-lift,.66),(-s*.02,-.176-lift,.46),(-s*.11,-.150-lift,.31)],26); t=tube('col',P,.036,cloth,10,shape=lambda u,a:1+.0*u); 
        for v in t.data.vertices: pass
        o.append(t); o.append(tube('cs',[p+Vector((0,-.036,0)) for p in P],.006,dark,6))
    for s in (-1,1): # 힘없이 벌어진 소매
        P=spline([(s*.235,0,.735),(s*.42,-.03,.62),(s*.58,-.10,.43),(s*.66,-.15,.23)],22); t=tube('sl',P,[.118+.050*(i/21)+.010*math.sin(i*1.1+s) for i in range(22)],cloth,20,shape=lambda u,a:1+.05*math.sin(a*5+u*20)); o.append(t); e=P[-1]; d=(P[-1]-P[-3]).normalized(); q=prim('cyl',dark,vertices=22,radius=.145,depth=.014,location=e+d*.006); q.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.append(q)
    b=prim('tor',belt,major_radius=1,minor_radius=.16,location=(0,0,.325)); b.scale=(.243,.150,.24); o.append(b); o.append(cube(belt,(.085,.05,.075),(.0,-.172,.325),(0,.1,0),bev=.015))
    for s in (-1,1): o.append(tube('bt',spline([(s*.02,-.180,.315),(s*.07,-.205,.20),(s*(.10+lean),-.215,.05)],12),.026,belt,8))
    return o
def loopring(f): # S-03 검은 고리: 톱니 고리가 한 칸씩 되감길 때마다 쓰러진 검은 도복이 끌려 일어나 하얗게 되돌아간다. 맞는 순간 다시 검게 물들고 고리가 터진다
    ir=m_steel('#040305','#17151a','#6a6470',rust=.12,rough=.26); hot=ramp(f,7,10)*(1-ramp(f,12.5,18)); em=m_emit('#e0283a',.35+4.2*hot,'#3a060c'); up=eo(ramp(f,.2,3.4),2); st=sum(back(ramp(f,a,a+1.3),2.4) for a in (2.4,4.3,6.2,8.1)); fall=ei(ramp(f,17.5,23)); br=eo(ramp(f,10.2,16),2)*(f>=10); q0=quake(f,.05)
    rot=st*.62; wh=ramp(f,2.6,9.2); bk=ramp(f,10.2,13.6); k=wh*(1-bk); base=mixh('#0c0a0d','#b9b2a6',k); cloth=m_pale(mixh('#040304','#5b554e',k),mixh('#0e0c10','#a89f92',k),mixh('#2b262e','#e2dbce',k),.9); dark=m_plain('#030203',.95); belt=m_plain(mixh('#1b0709','#0a090a',k),.7)
    # 고리(뒤)
    if br<.02:
        o=[sawring(.93,.74,.135,14,ir)]+[prim('sph',em,radius=.030,location=(math.cos(a)*.835,-.075,math.sin(a)*.835),segments=10,ring_count=8) for a in [i*math.tau/7 for i in range(7)]]; g=group(o,(0,0,0),(0,0,0)); e=node(g); put(e,(0,.30,.98*up-.25*(1-up)+q0),(0,rot,0),1)
    else:
        for s in (0,1): # 두 동강으로 튕겨 벌어진다
            a0=math.pi*s+.10; o=[sawring(.93,.74,.135,7,ir,a0,a0+math.pi-.26)]+[prim('sph',em,radius=.030,location=(math.cos(a)*.835,-.075,math.sin(a)*.835),segments=10,ring_count=8) for a in [a0+.35+i*.8 for i in range(4)]]; sg=1 if s==0 else -1; g=group(o,(0,0,0),(0,0,0)); e=node(g); ex=.30*br; put(e,((-1 if s else 1)*ex*.95,.30-.25*br,.98-.34*br*br-1.7*fall-.16*br),(-.25*br,rot+1.2+(1.25*br if s==0 else -1.15*br),0),1-.10*br)
    # 도복(앞): 되감길 때마다 한 뼘씩 일어난다
    ris=sum(back(ramp(f,a,a+1.2),2.0) for a in (2.4,4.3,6.2,8.1))/4; hit=eo(ramp(f,10,11.6)); col=ei(ramp(f,12.2,17.5),1.6); h=(.20+.80*ris)*(1-.86*col); g=group(dobok(cloth,dark,belt,.05*math.sin(f)),(0,0,0),(0,0,0)); e=node(g); put(e,(.03*math.sin(f*2.1)*(f<10)-.10*hit*(1-col),-.10,.10+.42*ris*(1-col)-1.0*fall),((1-ris)*.95-.55*hit*(1-col)+.75*col,.10*math.sin(f*.9)*(1-hit)+.16*hit,.16),(1.12+.22*(1-ris)+.24*col,1.12+.22*(1-ris),1.12*max(.12,h)))
    if 9.6<=f<=17.5: # 가슴에 찍힌 한 대: 비스듬히 찢긴 자리에서 검은 물이 번지고 흘러내린다
        z=.10+.42*(1-col)+1.12*max(.12,h)*.58; c=Vector((-.06*hit,-.345,z)); g_=eo(ramp(f,9.6,11)); sh=1-ramp(f,14.5,17.5); bl=m_liquid('#030203','#10060a','#4a1420',.14); rd=m_emit('#c4081a',1.5*sh+.05,'#5a0610'); D=Vector((.80,0,.60)); N=Vector((-.60,0,.80)); L=.34*g_*sh+.001
        U=[c+D*L*(i/8*2-1)+N*(.060*math.sin(math.pi*i/8)*(1+.35*(-1)**i))*sh for i in range(9)]; W=[c+D*L*(i/8*2-1)-N*(.060*math.sin(math.pi*i/8)*(1-.35*(-1)**i))*sh for i in range(9)]; n=len(U)+len(W)
        obj('gash',[tuple(p) for p in U+W[::-1]],[tuple(range(n))],m_plain('#050203',.6),False); tube('rm',[p+Vector((0,-.012,0)) for p in U+W[::-1]+U[:1]],.013,rd,6)
        for i in range(7):
            x=(i/6*2-1)*.8; q=c+D*L*x; l=(.16+.24*((i*3)%5)/4)*eo(ramp(f,10.2+i%3*.5,13.5))*sh
            if l>.03: tube('dr',[q+Vector((0,-.02,-.01)),q+Vector((.01,-.045,-l*.5)),q+Vector((0,-.035,-l))],[.020,.017,.024],bl,8)
        r=random.Random(3); t=(f-9.8)/16
        for i in range(16):
            a=r.uniform(0,6.28); v=r.uniform(.9,2.2); q=c+Vector((math.cos(a)*v*t,-.25*t-.05,math.sin(a)*v*t*.8+.5*t-2.6*t*t)); u=r.uniform(.020,.050)*(1-ramp(f,12.5,16))
            if t>0 and u>.008 and q.z>.03: k_=prim('sph',bl,radius=u,location=q,segments=10,ring_count=8); k_.scale=(.7,.7,1.4)
    chunks(f,10,16,5,ir,size=(.025,.07),speed=(1.4,3.2),up=(1.6,3.8),src=.5)
def facemask(mat,dk,mouth=.0,brow=.0,w=1.0): # 앞(-y)을 보는 얼굴: 높이 약 1.04, 반폭 .39
    nu,nv=26,44; H=lambda x,z:.25*math.sqrt(max(0,1-(x/.40)**2-(z/.56)**2)); g=lambda v,s:math.exp(-(v/s)**2)
    def y_(x,z):
        y=-H(x,z)-.090*g(x,.050+.02*max(0,-z*3))*g(z+.02,.15)-.030*g(x,.075)*g(z+.115,.045); y+=.060*sum(g(x-s*.150,.088)*g(z-.085,.058) for s in (-1,1)); y-=.034*g(z-.185,.030)*g(x,.26); y-=.026*sum(g(x-s*.20,.09)*g(z+.06,.08) for s in (-1,1)); y-=.040*g(x,.10)*(g(z+.215,.026)+g(z+.285,.030)); y+=.030*g(x,.13)*g(z+.250,.014); y-=.030*g(x,.09)*g(z+.42,.06); return y
    V=[];Fc=[]
    for i in range(nu+1):
        th=math.pi/2*i/nu
        for k in range(nv): a=math.tau*k/nv; x=math.sin(th)*math.cos(a)*.385; z=math.sin(th)*math.sin(a)*(.50 if math.sin(a)>0 else .54); x*=1-.30*max(0,-math.sin(a))*math.sin(th); V.append((x*w,y_(x,z),z-mouth*.10*(z<-.25)*min(1,(-.25-z)/.06)))
    for i in range(nu):
        for k in range(nv): Fc.append((i*nv+k,i*nv+(k+1)%nv,(i+1)*nv+(k+1)%nv,(i+1)*nv+k))
    m=obj('face',V,Fc,mat); solidify(m,.03); return m,y_
def ghostface(mat,dk,mouth=1): # 눈이 꺼지고 입이 벌어진 얼굴
    m,y=facemask(mat,dk,.6*mouth); o=[m]
    for s in (-1,1): e=prim('sph',dk,radius=.090,location=(s*.150,y(s*.15,.085)+.012,.080),segments=18,ring_count=12); e.scale=(1.0,.42,.80+.2*mouth); e.rotation_euler=(0,0,-s*.35); o.append(e)
    q=prim('sph',dk,radius=.085,location=(0,y(0,-.27)+.02,-.300),segments=18,ring_count=12); q.scale=(.82,.5,.45+1.05*mouth); o.append(q); return o
def reach(mat,curl=.35,sp=.24): # 앞으로 뻗은 손: 손목이 원점, 손끝이 +z, 손바닥이 -y
    E=[((0,.02,-.55),(0,0,-.06),.082,.074),((0,0,-.06),(0,0,.12),.074,.098),((-.095,0,.14),(.095,0,.14),.094,.094),((-.115,0,.30),(.115,0,.30),.086,.082)]
    for i,(x,L) in enumerate(((-.135,.29),(-.048,.37),(.044,.36),(.130,.27))):
        a=(i-1.5)*sp; d=Vector((math.sin(a),0,math.cos(a))); A=Vector((x,0,.33)); c=curl*(1+.18*i); B=A+d*L*.48+Vector((0,-.03-c*.10,0)); C=B+Vector((d.x*math.cos(c),-math.sin(c),d.z*math.cos(c)))*L*.36; D=C+Vector((d.x*math.cos(c*2),-math.sin(c*2),d.z*math.cos(c*2)))*L*.30; E+=[(A,B,.060,.050),(B,C,.050,.043),(C,D,.043,.028)]
    E+=[((.10,-.01,.10),(.225,-.05,.22),.066,.054),((.225,-.05,.22),(.285,-.11,.36),.052,.032)]; return meta('hand',E,mat,.026)
def tide(f): # S-04 강재헌: 되밀려 온 감정이 손과 얼굴을 품은 검보랏빛 물결로 일어나 한꺼번에 쏟아진다
    wa=m_liquid('#040208','#150a26','#4c3074',.20); wa.b.inputs['Coat Weight'].default_value=.05; lt=m_liquid('#0a0614','#2a1840','#7a5a9c',.24,'#7a2450',.10); lt.b.inputs['Coat Weight'].default_value=.05; dk=m_plain('#040206',.9); fm=m_pale('#443a52','#8c7e9e','#cfc4da',.55)
    g=eo(ramp(f,.4,8.2),2); cr=ei(ramp(f,8.4,11.4),1.7); sp=eo(ramp(f,10.6,15),2); sink=ei(ramp(f,14,22),1.3); H=1.66*g*(1-.08*math.sin(f*.7)*(f<8))
    def env(x): return max(0,1-(abs(x)/1.18)**2.4)**.6
    def prof(v,x): # v: 뒤 바닥 0 → 물마루 .55 → 말려 내려온 끝 1. 무너질수록 마루가 낮아지고 끝이 앞으로 내달린다
        e=env(x); lump=1+.08*math.sin(x*7+f*.7)+.05*math.sin(x*13-f*.9); h=H*e*lump*(1-.86*cr); run=.42*cr*(.75+.25*math.sin(x*5+1.3))*e
        if v<.55: u=v/.55; y=(.60-.60*u**1.25)*(.35+.65*e)-run*.55*u; z=h*math.sin(u*1.5708)**1.5
        else: u=(v-.55)/.45; a=u*(2.35-.9*cr); R=(.32+.14*e)*e*g; y=-run*.55-R*(1.12+.25*cr)*math.sin(a)-run*.75*u; z=h-R*(1-math.cos(a))*(1-.55*cr)*(1 if cr<.05 else 1); z=max(z,.02+.10*e*(1-u)*cr)
        return y-.10,z
    if sink<.97:
        pm=ramp(f,10.8,14.6); pm=pm*pm*(3-2*pm) # 쏟아진 물은 반듯한 막이 아니라 가장자리가 들쑥날쑥한 웅덩이로 퍼진다
        def P(u,v):
            x=(u*2-1)*1.17; e=env(x); y,z=prof(v,x); A=Vector((x*(1+.05*sp),y,max(.0,z*(1-sink)-.12*sink+(.012*math.sin(x*23+v*31+f)+.030*cr*math.sin(x*11-v*9+f*1.3))*e)))
            if pm<=0: return A
            X=u*2-1; Y=1-2*v; dx=X*math.sqrt(1-Y*Y/2); dy=Y*math.sqrt(1-X*X/2); th=math.atan2(dy,dx); rr=min(1,math.hypot(dx,dy)); ir=1+.085*math.sin(th*3+1.2)+.060*math.sin(th*5+.4)+.035*math.sin(th*8-1)
            return A.lerp(Vector((1.10*dx*ir,-.24+.64*dy*ir,max(.0,.012+.075*(1-rr*rr)+(.030*math.sin(rr*15-f*1.5)+.014*math.sin(x*13+v*17+f))*(1-rr)-.125*sink))),pm)
        w=grid('wave',P,96,44,wa); solidify(w,.045); subsurf(w)
        for i in range(15): # 앞자락의 갈래: 서 있을 땐 고드름, 쏟아질 땐 튀어 오르는 물혀
            x=-1.02+i*.146; e=env(x); y,z=prof(.985,x); L=(.13+.11*((i*5)%4)/3)*g
            if e<.2: continue
            if cr<.6: thorn((x,y,z),(.10*math.sin(i*2.1),-.45-.5*cr,-.75),L*(1-cr),.055*e,lt)
    if 10.2<=f<18.5: # 쏟아진 자리에서 솟는 물보라
        k=ramp(f,10.2,17.5); hh=.98*math.sin(min(1,k*1.9+.10)*1.5708)*(1-ei(ramp(f,12.8,18.2),1.3)); put(group(crown(wa,.40+.55*eo(k,2),max(.02,hh),15,7,lean=.42,thick=.07,wob=.26)),(0,-.36,0),(0,0,0),(1.02,.56,1))
        put(group(crown(lt,.22+.34*eo(k,2),max(.02,hh*.72),9,3,lean=.5,thick=.05,wob=.3)),(.10,-.42,0),(0,0,0),(1.1,.6,1))
    r=random.Random(3); hd=reach(lt,.45,.26) if 2<f<18 else None
    if hd: # 물 속에서 뻗어 나오는 손
        for i,(x,v,s,t0) in enumerate(((-.78,.60,.56,2.2),(-.36,.80,.74,3.6),(.06,.62,.66,2.8),(.46,.82,.78,4.2),(.84,.62,.54,3.2))):
            k=eo(ramp(f,t0,t0+4),2)*(1-ramp(f,14,17.5)); e=env(x); y,z=prof(v*(1-.25*cr),x)
            if k<.05: continue
            c=copy(hd); c.location=(x+.03*math.sin(f+i),y-.16*k*(1-cr)-.05,max(.04,z*(1-sink))-.04); c.rotation_euler=(1.15-.75*cr+.12*math.sin(f*.9+i),.18*math.sin(i*2.0+f*.4)+.35*cr*math.sin(i*2.4),.25*math.sin(i*1.7)); c.scale=(s*k,)*3
        bpy.data.objects.remove(hd,do_unlink=True)
    for i,(x,v,s,t0) in enumerate(((-.56,.70,.44,4.0),(.24,.72,.52,3.0),(.72,.72,.38,5.0))): # 물막을 밀고 나오는 얼굴
        k=eo(ramp(f,t0,t0+4.5),2)*(1-ramp(f,13,16.5)); e=env(x); y,z=prof(v,x)
        if k>.06: g_=group(ghostface(fm,dk,.35+.65*ramp(f,7,10)),(0,0,0),(0,0,0)); n=node(g_); put(n,(x,y-.05-.06*k,max(.13,z*(1-sink))-.03),(-.10-.55*cr,.10*math.sin(i*2+f*.5)+.3*cr*math.sin(i*2.2+1),.12*math.sin(i*3)),s*(.5+.5*k))
    if 10<=f<19: # 부서지며 튀는 물방울
        t=(f-10.4)/16
        for i in range(30):
            a=r.uniform(-1.0,1.0); v=r.uniform(.8,2.1); z,l=fall_at(.12,r.uniform(1.4,3.4),max(0,t),3.9,.03); s=r.uniform(.024,.060)*(1-ramp(f,14,19)); y=-.62-v*.30*min(t,.5)
            if t<0 or s<.008 or l: continue
            q=prim('sph',wa if i%3 else lt,radius=s,location=(a+.35*a*t,y+r.uniform(-.15,.25),z),segments=10,ring_count=8); q.scale=(.8,.8,1.5)
def roseknob(mat,R=1.0): # 겹친 꽃잎의 장미
    o=[prim('sph',mat,radius=.115*R,location=(0,0,.10*R),segments=16,ring_count=12)]
    for ring,(n,r0,z0,til,sz) in enumerate(((3,.055,.13,.30,.115),(5,.110,.095,.72,.150),(6,.165,.045,1.12,.175))):
        for i in range(n):
            a=i*math.tau/n+ring*.55
            def P(u,v,til=til,sz=sz): # 꽃잎: 끝이 젖혀진 숟가락
                x=(v-.5)*2; w=math.sin(max(.02,u)**.72*2.55)**.8; return (x*w*sz*.92,-(.05*(1-x*x)*math.sin(u*2.2)+.045*u*u*u*0)*1.0,u*sz*1.45-.03*x*x)
            q=solidify(grid('pt',P,10,10,mat),.014); 
            for v in q.data.vertices: b=max(0,v.co.z/ (sz*1.45)-.55); v.co.y+=b*b*sz*1.6
            subsurf(q); q.scale=(R,R,R); q.rotation_euler=(til,0,a+math.pi/2); q.location=(math.cos(a)*r0*R*.55,math.sin(a)*r0*R*.55,z0*R); o.append(q)
    return o
def roseprint(em,dk,s): # 종이에 남은 장미 인장: 안에서 밖으로 감기는 꽃잎 홈과 가시 테. 면은 붉고 홈은 종이가 비친다
    o=[]; n=60
    for ring,(m,r0,r1,ph) in enumerate(((3,.0,.150,.3),(5,.165,.300,.0),(5,.315,.470,.63))): # 꽃잎 하나 = 안쪽은 좁고 바깥은 둥근 부채꼴
        for i in range(m):
            a0=i*math.tau/m+ph; w=math.tau/m*.46; V=[];k=14
            for j in range(k+1): u=j/k*2-1; a=a0+u*w+.10*ring; bul=(1-abs(u)**2.6)**.5; V.append((math.cos(a)*(r0+(r1-r0)*bul),math.sin(a)*(r0+(r1-r0)*bul),.016))
            for j in range(k,-1,-1): u=j/k*2-1; a=a0+u*w*.92+.10*ring; V.append((math.cos(a)*(r0+(r1-r0)*.10*(1-u*u)),math.sin(a)*(r0+(r1-r0)*.10*(1-u*u)),.016))
            q=obj('pt',V,[tuple(range(len(V)))],em,False); solidify(q,.010); o.append(q)
    for R_,w_ in ((.520,.018),(.575,.030)): o.append(tube('rr',[(math.cos(i*math.tau/n)*R_,math.sin(i*math.tau/n)*R_,.014) for i in range(n+1)],w_*.6,em,8))
    for i in range(14): a=i*math.tau/14; q=extr('rt',[(-.030,0),(.030,0),(0,.085)],.012,em,bev=0); q.rotation_euler=(-math.pi/2,0,a-math.pi/2); q.location=(math.cos(a)*.585,math.sin(a)*.585,.012); o.append(q)
    return group(o,(0,0,0),(0,0,0),s)
def sealstamp(f): # S-05 교주의 인장: 흑단 도장이 타지 않은 신문지를 내리찍고, 떨어진 자리에 붉은 장미 인장이 남아 종이만 타들어 간다
    eb=m_plain('#0a0708',.22,spec=.6); br=m_gold('#1a120a','#6a5026','#c8a460',.34); ro_=m_steel('#050406','#1a1518','#6a5a60',rust=.05,rough=.34); inkm=m_emit('#c00616',.10+1.5*ramp(f,10.2,12)*(1-ramp(f,17,22)),'#5a0610'); pa=m_pale('#574c3a','#a09070','#cfc09a',.9); ln=m_plain('#2a241c',.9); emb=m_emit('#ff6a24',4.0,'#5a1808'); ch=m_plain('#0a0706',.95)
    un=eo(ramp(f,.3,4),2); d=ei(ramp(f,7.0,10),2.5); up=eo(ramp(f,11.6,16.5),2); hz=(.90+.10*eo(ramp(f,4,7)))*(1-d)+.012+.52*up+.03*math.sin(f*1.1)*(f<7); q0=quake(f,.04); bn=ramp(f,12.2,21); 
    # 신문지: 네모, 접힌 자국, 도장 바람에 들리는 모서리
    def Z(x,y): b=max(abs(x)/.92,abs(y)/.98); lift=.16*max(0,b-.62)**1.5*(1+.8*math.sin(x*5+y*3+f*.8))+.55*max(0,b-.70)*ramp(f,9.8,11)*(1-ramp(f,11,15)); return .012+lift+.010*math.sin(x*17)*math.sin(y*13)+.03*(1-un)*math.sin(x*9+y*7)
    R0=lambda x,y:.62+.05*math.sin(math.atan2(y,x)*5+1)+.035*math.sin(math.atan2(y,x)*11); edge=1.42*(1-bn)+.60*bn
    def hid(u,v): x,y=(u*2-1)*.92,(v*2-1)*.98; e=math.hypot(x,y)+.055*math.sin(x*19+y*7)+.045*math.sin(y*23-x*11); return bn>0 and e>edge*1.02
    if un>.05:
        P=lambda u,v:((u*2-1)*.92*un,(v*2-1)*.98*un,Z((u*2-1)*.92,(v*2-1)*.98)); o=grid('paper',P,130,130,pa,hide=hid); solidify(o,.012); [o.data.materials.append(x.m) for x in (ln,emb,ch)]
        for p in o.data.polygons:
            c=p.center; x,y=c.x/un,c.y/un; e=math.hypot(x,y)+.055*math.sin(x*19+y*7)+.045*math.sin(y*23-x*11); q=(edge*1.02-e) if bn>0 else 9
            p.material_index=2 if q<.022 else 3 if q<.075 else 0
        for c in range(4): # 단과 줄(글자가 아닌 가는 줄무늬)
            for j in range(15):
                x=-.66+c*.44; y=.62-j*.105
                if (c,j) in ((0,0),(1,0),(0,1),(1,1)) or math.hypot(x,y)+.12>edge: continue
                w=.17*(1 if j%5 else .7); tube('ln',[((x-w)*un,y*un,Z(x-w,y)+.010),(x*un,y*un,Z(x,y)+.010),((x+w)*un,y*un,Z(x+w,y)+.010)],.0085,ln,4)
        if 1.02<edge: tube('hd',[(-.80*un,.60*un,Z(-.80,.6)+.012),(-.08*un,.60*un,Z(-.08,.6)+.012)],.030,ln,6); tube('hd',[(-.80*un,.50*un,Z(-.80,.5)+.012),(-.20*un,.50*un,Z(-.2,.5)+.012)],.020,ln,6)
    if f>=10: roseprint(inkm,ch,(.94+.10*eo(ramp(f,10,12)))*(1-.0*bn))
    # 도장
    if f<24:
        o=[cube(eb,(1.02,1.02,.20),(0,0,.16),bev=.045),cube(br,(1.09,1.09,.050),(0,0,.045),bev=.018),cube(br,(1.055,1.055,.028),(0,0,.262),bev=.010)]
        for i in range(4): a=i*math.pi/2+math.pi/4; o.append(prim('sph',br,radius=.055,location=(math.cos(a)*.66,math.sin(a)*.66,.285),segments=14,ring_count=10))
        o.append(lathe('hn',[(.0,.26),(.36,.26),(.33,.31),(.20,.35),(.115,.44),(.105,.56),(.15,.66),(.165,.72),(.10,.78),(.0,.79)],eb,40)); o.append(prim('tor',br,major_radius=.122,minor_radius=.022,location=(0,0,.47))); k=roseknob(ro_,1.75); [setattr(x,'location',Vector(x.location)+Vector((0,0,.74))) for x in k]; o+=k
        g=group(o,(0,0,0),(0,0,0)); e=node(g); put(e,(.27*up,.30*up,hz+q0*.4),(-.10*(1-d)+.05*up,.14*(1-d)*math.sin(f*.9)+.62*up,.38+.10*(1-d)),(.86,.86,.86*(1-.06*math.exp(-abs(f-10.3)*1.6))))
OBJ={k:globals()[k] for k in ('loopring','tide','sealstamp')}

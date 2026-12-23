# 1~2부 베기 물건
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
S=lambda p,k=0.0: math.sin((p+k)*2*math.pi)
# --- 재질 ---
def m_chitin(dark='#0c0a10',mid='#2a2032',hi='#6b5a78',rough=.34):
    m=M('chitin'); v=coords(m,(1,1,1)); n=nz(m,v,4,7,.6,.4); n2=nz(m,v,26,4,.6); h=m.math('ADD',m.math('MULTIPLY',n,.7),m.math('MULTIPLY',n2,.18))
    return finish(m,m.ramp(n,[(.30,hx(dark)),(.52,hx(mid)),(.74,hx(hi))]),rough,h,.45,dist=.04,spec=.8)
def m_horn(seed=0):
    m=M('horn'); t=m.node('ShaderNodeTexCoord'); mp=m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(3,9,1); m.link(t.outputs['UV'],mp.inputs[0]); o=coords(m)
    n=nz(m,mp.outputs[0],1.6,6,.6,.8); n2=nz(m,o,14,6,.6); h=m.math('ADD',n,m.math('MULTIPLY',n2,.4))
    return finish(m,m.ramp(n,[(.28,hx('#17110d')),(.46,hx('#46382b')),(.62,hx('#87745c')),(.8,hx('#c2b293'))]),.5,h,.7,dist=.04,spec=.5)
def m_pale(a='#5a5048',b='#a2927f',c='#d3c4ae',rough=.55):
    m=M('pale'); v=coords(m); n=nz(m,v,5,7,.6,.3); n2=nz(m,v,22,4,.6); h=m.math('ADD',m.math('MULTIPLY',n,.5),m.math('MULTIPLY',n2,.25)); return finish(m,m.ramp(n,[(.3,hx(a)),(.5,hx(b)),(.7,hx(c))]),rough,h,.35,dist=.03,spec=.45)
def m_steel(a='#15171a',b='#4b5257',c='#a9b0b0',rust=.35,rough=.38):
    m=M('steel'); v=coords(m); n=nz(m,v,6,9,.65,.3); n2=nz(m,v,30,4,.6); sc=nz(m,v,3,8,.7,1.5); col=m.ramp(n,[(.28,hx(a)),(.52,hx(b)),(.78,hx(c))]); col=m.mix(m.math('MULTIPLY',m.ramp(sc,[(.52,(0,0,0)),(.66,(1,1,1))]),rust),col,hx('#5a2f1c')); h=m.math('ADD',m.math('MULTIPLY',n,.6),m.math('MULTIPLY',n2,.2))
    return finish(m,col,rough,h,.4,metal=.75,dist=.03,spec=.6)
def m_gold(a='#2a1a0a',b='#7a5a22',c='#d9b45c',rough=.36):
    m=M('gold'); v=coords(m); n=nz(m,v,7,8,.62,.3); h=nz(m,v,24,4,.6); return finish(m,m.ramp(n,[(.28,hx(a)),(.5,hx(b)),(.74,hx(c))]),rough,h,.3,metal=.8,dist=.02,spec=.6)
def m_glass(color='#568B84',rough=.08,dens=.9):
    m=M('glass'); m.b.inputs['Base Color'].default_value=(*hx(color),1); m.b.inputs['Transmission Weight'].default_value=dens; m.b.inputs['Roughness'].default_value=rough; m.b.inputs['IOR'].default_value=1.35; m.b.inputs['Specular IOR Level'].default_value=.9; return m
def m_plain(col,rough=.6,emit=None,es=0,metal=0,spec=.4):
    m=M('p'); m.b.inputs['Base Color'].default_value=(*hx(col),1); m.b.inputs['Roughness'].default_value=rough; m.b.inputs['Metallic'].default_value=metal; m.b.inputs['Specular IOR Level'].default_value=spec
    if emit: m.b.inputs['Emission Color'].default_value=(*hx(emit),1); m.b.inputs['Emission Strength'].default_value=es
    return m
# --- 물건 ---
def root(p):
    sw=S(p); b=m_root(hi='#7d675a',tip='#a58d7a'); s=m_glow(strength=3.2)
    main=spline([(0.0,0,-.12),(-.16,0,.35),(-.30,-.05,.85),(-.08,-.1,1.40),(.36,-.12,1.66+.02*sw),(.78+.03*sw,-.1,1.50),(.97+.06*sw,-.05,1.12),(.84+.08*sw,-.02,.86)],110)
    rad=[.33*(1-i/109)**.78+.018 for i in range(110)]
    bundle('m',main,rad,b,6,1.35,seed=3,spread=.60,thin=.58,flare=.7); tube('core',main,[r*.58 for r in rad],s,18)
    for k,(c,r0) in enumerate([([(-.12,.08,-.1),(-.52,.12,.20),(-.86,.05,.52),(-.94,-.05,.92+.02*sw),(-.72-.02*sw,-.1,1.14)],.16),([(.1,-.1,-.1),(.48,-.25,.12),(.86,-.3,.34),(1.05,-.25,.68-.02*sw),(.98+.02*sw,-.2,.88)],.15),([(0,-.2,-.12),(-.22,-.55,.04),(-.56,-.80,.06),(-.92,-.92,-.02)],.13),([(.1,-.2,-.12),(.30,-.6,.05),(.66,-.86,.05),(1.0,-.92,-.04)],.12)]):
        q=spline(c,60); bundle('s%d'%k,q,[r0*(1-i/59)**.8+.008 for i in range(60)],b,4,1.1,seed=11+k,spread=.55,thin=.64,seg=12)
def spiderleg(p):
    sw=S(p)*.03; c=m_chitin(); j=m_chitin('#120b10','#4a2030','#94506a',.3); h=m_plain('#1a1218',.8)
    A=[(-1.02,.1,-.12),(-.92,.05,.46),(-.44,0,1.28+sw),(-.12,0,1.70+sw)]; B=[(-.12,0,1.70+sw),(.30,-.02,1.52+sw),(.68,-.04,.86+sw*.5),(.88,-.05,.30),(.96,-.06,-.04)]
    a=spline(A,60); tube('fem',a,[.10+.105*math.sin(math.pi*min(1,.10+i/59*.92))**.8 for i in range(60)],c,24,shape=lambda u,g:1+.06*math.cos(g*2))
    b=spline(B,80); tube('tib',b,[(.150*(1-i/79)**.62+.006)*(1+.05*math.sin(i*.9)) for i in range(80)],c,22)
    o=prim('sph',j,radius=.185,location=(-.12,0,1.69+sw),segments=32,ring_count=20); o.scale=(1.05,1,.92)
    k=prim('sph',j,radius=.17,location=(-1.0,.1,.0),segments=28,ring_count=16); k.scale=(1.2,1.1,.8)
    rnd=random.Random(5)
    for path,rr in ((a,.17),(b,.10)):
        for i in range(8,len(path)-10,5):
            for sd in (-1,1):
                t=(path[i+1]-path[i]).normalized(); n=Vector((t.z,0,-t.x))*sd; P0=path[i]+n*rr*(.75 if path is a else (1-i/len(path))**.6*1.2); L=rnd.uniform(.10,.17)*(1 if path is a else .8); tube('h',[P0,P0+n*L*.6-t*L*.1,P0+n*L-t*L*.5],[.017,.010,.002],h,6)
    for i,z in enumerate((.18,.34)):  # 관절 고리
        q=int(len(b)*z); r=prim('tor',j,major_radius=.135*(1-z)**.62+.01,minor_radius=.02,location=b[q]); r.rotation_euler=(b[q+1]-b[q]).to_track_quat('Z','Y').to_euler()
def m_hornd(seed=0):
    m=M('hornd'); t=m.node('ShaderNodeTexCoord'); mp=m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,16,1); m.link(t.outputs['UV'],mp.inputs[0]); o=coords(m)
    n=nz(m,mp.outputs[0],1.2,7,.62,.5); n2=nz(m,o,16,6,.6); h=m.math('ADD',n,m.math('MULTIPLY',n2,.35)); g=m.node('ShaderNodeSeparateXYZ'); m.link(o,g.inputs[0])
    base=m.ramp(n,[(.28,hx('#0e0b0a')),(.48,hx('#33281f')),(.64,hx('#6d5a45')),(.82,hx('#a8937a'))]); tip=m.ramp(n,[(.28,hx('#5b4d3e')),(.5,hx('#97836a')),(.75,hx('#d2c2a4'))])
    return finish(m,m.mix(m.ramp(g.outputs['Z'],[(.35,(0,0,0)),(1.25,(1,1,1))]),base,tip),.45,h,.8,dist=.035,spec=.6)
def head(O,R,mat,dk,rot,calm=False,n=72,m=52):
    """앞(-Y)을 보는 갸름한 얼굴. 움푹한 눈, 콧대, 벌어진 입"""
    V=[]; F=[]; g=lambda x,z,cx,cz,sx,sz: math.exp(-((x-cx)/sx)**2-((z-cz)/sz)**2)
    for i in range(m+1):
        th=math.pi*i/m
        for jn in range(n):
            ph=2*math.pi*jn/n; d=Vector((math.sin(th)*math.sin(ph),-math.sin(th)*math.cos(ph),math.cos(th))); x,z=d.x,d.z; k=0
            jaw=1-.26*max(0,-z)**1.3; sx_=.80*jaw; r=1.0
            if d.y<.25:
                f=min(1,(.25-d.y)/.45)
                for q in (-1,1): k-=.20*g(x,z,q*.34,.12,.18,.15); k+=.07*g(x,z,q*.34,.34,.24,.08); k+=.08*g(x,z,q*.50,-.14,.17,.15); k-=.06*g(x,z,q*.42,-.44,.16,.20)
                k+=.17*g(x,z,0,.02,.085,.20)+.09*g(x,z,0,-.14,.14,.07); k-=(.05 if calm else .24)*g(x,z,0,-.47,.15,.05 if calm else .13); k+=.05*g(x,z,0,-.31,.2,.05)+.06*g(x,z,0,-.72,.18,.10)
                r+=k*f
            V.append(O+rot@(Vector((x*sx_,d.y*.92*(1-.10*max(0,-z)),z*1.12))*r*R))
    for i in range(m):
        for jn in range(n): F.append((i*n+jn,(i+1)*n+jn,(i+1)*n+(jn+1)%n,i*n+(jn+1)%n))
    o=obj('face',V,F,mat); subsurf(o)
    for q in (-1,1):
        e=prim('sph',dk,radius=R*.135,location=O+rot@Vector((q*.265*R,-.735*R,.135*R)),segments=20,ring_count=12); e.scale=(1.0,.5,.62)
    if not calm: e=prim('sph',dk,radius=R*.14,location=O+rot@Vector((0,-.70*R,-.52*R)),segments=20,ring_count=12); e.scale=(.72,.5,1.0)
    return o
def hornface(p):
    sw=S(p)*.03; hm=m_hornd(); f=m_pale('#4c4a40','#94917c','#cfcab0'); dk=m_plain('#070505',1)
    c=spline([(.66,.1,-.16),(.80,.06,.40),(.60,0,1.02),(.10,-.02,1.42+sw),(-.38,-.02,1.52+sw),(-.70,0,1.74+sw)],120); rad=[.30*(1-i/119)**.80+.006 for i in range(120)]
    tube('horn',c,rad,hm,40,shape=lambda u,a:1+.13*max(0,math.cos(a-u*11))**3+.035*math.sin(u*95)*(1-u))
    head(Vector((-.36,-.20,1.22+sw)),.335,f,dk,Matrix.Rotation(math.radians(12),3,'X')@Matrix.Rotation(math.radians(-14),3,'Z')@Matrix.Rotation(math.radians(5),3,'Y'))
    mud=m_root('#0c0b08','#2a2417','#5c5233','#7d7148',fib=8); o=prim('sph',mud,radius=.46,location=(.68,.08,-.10),segments=48,ring_count=24); o.scale=(1.25,1.0,.36); displace(o,.05,3,4)
def armor(p):
    # 부러진 창대에 걸린 부서진 흉갑, 가운데에 돋을새김 날개 문양
    st=m_steel('#24282c','#6b757b','#c4cccb',.45,.34); gd=m_gold('#3a240c','#a57a2c','#f0cc72',.3); wd=m_root(fib=22); em=m_glow('#3a0a10','#b0202c','#ff6a4a',1.6*(1+.5*S(p)),7); lt=m_plain('#22150f',.8)
    tube('pole',spline([(.06,.16,-.12),(.02,.14,.8),(-.03,.12,1.62),(-.05,.12,1.98)],40),[.052*(1+.08*math.sin(i)) for i in range(40)],wd,14)
    n=56; m=40; V=[]; F=[]
    for i in range(m+1):
        v=i/m; z=.34+v*1.18; half=(.44+.20*math.sin(min(1,v*1.15)*math.pi*.62))*(1 if v<.80 else 1-(v-.80)*1.35)
        neck=max(0,(v-.84)/.16)
        for jn in range(n+1):
            u=jn/n*2-1; x=u*half; y=-(.34*math.sqrt(max(0,1-(u*.93)**2))+.07*math.exp(-(u/.12)**2)*(1-v*.3)+.05*math.sin(v*math.pi)); zz=z-(.20*neck*math.exp(-(u/.42)**2))+.03*abs(u)*(v>.8); zz+=(.05*math.sin(u*9)+.05*math.sin(u*17+1))*(1-v)**3 if v<.5 else 0
            V.append((x,y,zz))
    for i in range(m):
        for jn in range(n):
            u=(jn+.5)/n*2-1; v=(i+.5)/m
            if (u-.50)**2/.05+(v-.20)**2/.012<1 or (u>.60 and v>.70 and u+v>1.42): continue   # 깨진 자리
            a=i*(n+1)+jn; F.append((a,a+1,a+n+2,a+n+1))
    o=obj('plate',V,F,st); so=o.modifiers.new('t','SOLIDIFY'); so.thickness=.045; so.offset=-1; subsurf(o)
    y=lambda x,z:-(.40+.02)*math.sqrt(max(.05,1-(x/.62)**2))-.055
    for sx in (-1,1):   # 날개 문양
        for k in range(5):
            a0=math.radians(14+k*20); L=.50-.055*k; pts=[]
            for q in range(12):
                w=q/11; x=sx*(.045+math.cos(a0*(1-.25*w))*L*w); z=.98+.02*k*0+math.sin(a0-.55*w*(1-k*.12))*L*w*.9-.03*k; pts.append((x,y(x,z)-.012,z))
            tube('w',pts,[.040*(1-q/11)**.6+.005 for q in range(12)],gd,10)
    d=prim('sph',em,radius=.075,location=(0,y(0,.96)-.035,.96),segments=20,ring_count=12); d.scale=(.8,.6,1.35)
def vial(p):
    # 세워진 작은 약병(라벨 한 장, 탁한 약액)
    lv=S(p)*.012; gl=m_glass('#b9c8bd',.05,1.0); liq=m_plain('#6f6a2a',.25,'#8a7c30',.38); cap=m_steel('#2a2c2e','#7d8588','#c9cfcf',.1,.3); rub=m_plain('#5a1f22',.6)
    prof=[(.0,.0),(.40,.0),(.455,.03),(.47,.09),(.47,.98),(.455,1.06),(.38,1.16),(.24,1.24),(.205,1.29),(.205,1.40)]
    lathe('glass',prof,gl,64,thick=.03); lathe('liq',[(0,.035),(.39,.035),(.425,.08),(.425,.70+lv),(0,.70+lv)],liq,48)
    lathe('rub',[(0,1.36),(.19,1.36),(.19,1.50),(0,1.50)],rub,40); lathe('cap',[(.0,1.38),(.265,1.38),(.27,1.40),(.27,1.60),(.25,1.625),(.10,1.625),(.09,1.60),(0,1.60)],cap,56)
    paper=m_paper(); n=40; V=[]; F=[]
    for i in range(2):
        for jn in range(n+1):
            a=math.radians(-78+156*jn/n); V.append((math.sin(a)*.478,-math.cos(a)*.478,.24+.50*i))
    for jn in range(n): F.append((jn,jn+1,jn+n+2,jn+n+1))
    obj('label',V,F,paper); ink=m_plain('#5a1218',.8)
    for z,hw in ((.62,.52),(.50,.34),(.42,.46),(.34,.28)):
        V=[]; F=[]
        for i in range(2):
            for jn in range(17): a=(-hw-.12*(z!=.62)+2*hw*jn/16); V.append((math.sin(a)*.482,-math.cos(a)*.482,z+(.055 if z==.62 else .018)*(i-.5)))
        for jn in range(16): F.append((jn,jn+1,jn+18,jn+17))
        obj('ink',V,F,ink)
def lathe(name,prof,mat,seg=48,thick=0):
    V=[]; F=[]; n=len(prof)
    for r,z in prof:
        for j in range(seg): a=2*math.pi*j/seg; V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n-1):
        for j in range(seg): F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    o=obj(name,V,F,mat); 
    if thick: so=o.modifiers.new('t','SOLIDIFY'); so.thickness=thick; so.offset=-1
    b=o.modifiers.new('b','BEVEL'); b.width=.012; b.segments=2; b.limit_method='ANGLE'; return o
def m_paper(a='#8a7a5e',b='#c9b993',c='#e6dabd'):
    m=M('paper'); v=coords(m); n=nz(m,v,5,8,.6); return finish(m,m.ramp(n,[(.3,hx(a)),(.5,hx(b)),(.72,hx(c))]),.85,nz(m,v,20,5,.6),.25,dist=.02,spec=.2)
def glasssnake(p):
    sw=S(p)*.035; g=m_glass('#4f9a8c',.06,.72); m2=m_glow('#0c2a28','#2f8f7e','#a8ffe2',.8,6); eye=m_plain('#D12835',.2,'#D12835',3)
    n=170; c=[]; 
    for i in range(n):
        u=i/(n-1)
        if u<.70: a=u/.70*2*math.pi*2.15+.6; R=.62-.30*(u/.70); c.append(Vector((math.cos(a)*R,math.sin(a)*R*.9,.12+.40*(u/.70)**1.15)))
        else: c.append(None)
    e=c[int(n*.70)-1]; k=int(n*.70); tail=spline([c[k-6],e,(e.x*.4-.05,-.16,.92),(.12+sw*.4,-.10,1.30),(.02+sw,-.22,1.62),(-.22+sw*1.4,-.52,1.60)],n-k+8)[8:]
    for i,q in enumerate(tail): c[k+i]=q
    rad=[(.018+.135*min(1,i/n*2.6)**.7)*(1 if i<n*.88 else 1-.28*math.sin((i/n-.88)/.12*math.pi)*.8) for i in range(n)]
    tube('snake',c,rad,g,26,shape=lambda u,a:1+.05*math.sin(u*150)*math.sin(a*6)); tube('in',c[4:-4],[r*.30 for r in rad[4:-4]],m2,12)
    H=c[-1]; R=Matrix.Rotation(math.radians(-38),4,'Z')@Matrix.Rotation(math.radians(10),4,'X')
    def jaw(z0,z1,L,W,tilt,mat):   # 앞(-Y)으로 뾰족해지는 턱
        V=[]; F=[]; n=18; q=16
        for i in range(n):
            u=i/(n-1); w=W*(1-.80*u**1.7)*(.72+.28*min(1,u*5)); h=(z1-z0)*(1-.72*u**1.4)*(.75+.25*min(1,u*5))
            for k in range(q):
                a=2*math.pi*k/q; V.append(H+(R@Vector((math.cos(a)*w,-L*u+.05,z0+h*.5+math.sin(a)*h*.5-math.tan(tilt)*L*u*0-tilt*L*u))))
        for i in range(n-1):
            for k in range(q): F.append((i*q+k,i*q+(k+1)%q,(i+1)*q+(k+1)%q,(i+1)*q+k))
        F.append(tuple(range(q))[::-1]); F.append(tuple((n-1)*q+k for k in range(q))); o=obj('jaw',V,F,mat); subsurf(o); return o
    jaw(-.02,.20,.46,.185,-.10,g); jaw(-.13,-.01,.40,.150,.42+.10*S(p),g)
    for sx in (-1,1):
        e=prim('sph',eye,radius=.036,location=H+(R@Vector((sx*.115,-.17,.165))),segments=16,ring_count=10); e.scale=(1,1,.8)
        tube('fang',[H+(R@Vector((sx*.055,-.36,.045))),H+(R@Vector((sx*.052,-.385,-.05))),H+(R@Vector((sx*.050,-.375,-.14)))],[.020,.013,.002],m_pale(),10)
    rnd=random.Random(3)
    for i in range(9):   # 등의 유리 날
        q=int(n*(.14+.066*i)); t=(c[q+1]-c[q]).normalized(); out=Vector((c[q].x,c[q].y,0)).normalized()*.7+Vector((0,0,.8)); out.normalize(); b=c[q]+out*rad[q]*.7; w=t*.055; L=rnd.uniform(.16,.26); o=obj('sh',[b-w,b+w,b+out*L+t*.03,b-w*.2+out.cross(t)*.03],[(0,1,2),(0,2,3),(1,3,2),(0,3,1)],g,smooth=False)
def plates(p):
    # 쌓인 더러운 접시 다섯 장, 맨 위에 남은 뼈와 검게 상한 음식
    por=[m_porcelain(k) for k in range(5)]; goo=m_goo(); bone=m_pale('#6a5a42','#b9a583','#e6d7b6'); z=0; rnd=random.Random(8)
    prof=[(0,0),(.26,0),(.30,.03),(.50,.10),(.63,.165),(.655,.185),(.65,.205),(.62,.195),(.49,.13),(.30,.07),(0,.055)]
    for k in range(5):
        dx,dy=rnd.uniform(-.055,.055),rnd.uniform(-.04,.04); o=lathe('pl%d'%k,prof,por[k],72); o.location=(dx,dy,z); o.rotation_euler=(rnd.uniform(-.05,.05),rnd.uniform(-.06,.06),rnd.uniform(0,6)); z+=.132
    top=z-.132+.10; o=prim('sph',goo,radius=.34,location=(0,0,top),segments=48,ring_count=24); o.scale=(1.05,1.0,.40+.03*S(p)); displace(o,.10,3.4,int(1)); 
    for a,l in ((.5,.30),(2.5,.26)):
        c=Vector((math.cos(a)*.10,-.08+math.sin(a)*.06,top+.13)); d=Vector((math.cos(a),math.sin(a)*.3,.62)).normalized(); A,B=c-d*.05,c+d*l
        tube('b',[A,A.lerp(B,.3),A.lerp(B,.7),B],[.040,.026,.026,.040],bone,12)
        for sx in (-1,1): prim('sph',bone,radius=.044,location=B+Vector((sx*.028,0,.012)),segments=16,ring_count=10)
def m_porcelain(k=0):
    m=M('por'); v=coords(m); n=nz(m,v,3.2+k*.3,7,.65,.6); c=m.ramp(n,[(.30,hx('#3c3222')),(.44,hx('#8d8266')),(.58,hx('#cdc6b0')),(.8,hx('#e9e4d2'))]); return finish(m,c,.28,nz(m,v,30,3,.5),.10,dist=.01,spec=.7)
def m_goo():
    m=M('goo'); v=coords(m); n=nz(m,v,6,6,.6,.8); return finish(m,m.ramp(n,[(.3,hx('#0d0c08')),(.52,hx('#2c2a14')),(.72,hx('#6b6a2a'))]),.18,n,.7,dist=.05,spec=.9)
def fade_top(m,z0,z1,seed=0.0):
    # 위쪽 끝이 어둠 속으로 스러지게: 높이에 따라 투명해진다
    g=m.node('ShaderNodeNewGeometry'); x=m.node('ShaderNodeSeparateXYZ'); m.link(g.outputs['Position'],x.inputs[0]); n=nz(m,g.outputs['Position'],5.5,4,.55)
    v=m.math('DIVIDE',m.math('SUBTRACT',m.math('ADD',x.outputs['Z'],m.math('MULTIPLY',m.math('SUBTRACT',n,.5),.22)),z0),z1-z0); c=m.node('ShaderNodeClamp'); m.link(v,c.inputs[0])
    m.link(m.math('SUBTRACT',1.0,c.outputs[0]),m.b.inputs['Alpha']); return m
def threads(p):
    # 총지배인의 거대한 손이 어둠 속에서 내려와 실을 쥐고 있다. 손가락마다 매인 실이 곧게 내려와 바닥의 고리에 걸린다
    from floor12 import meta
    glove=m_pale('#6b5f53','#cdbfa8','#f6ecd8',.78); suit=fade_top(m_plain('#121017',.7),1.98,2.27); cuff=m_plain('#e4d9c4',.6); gold=m_gold(); st=m_steel(rust=.3); seam=m_plain('#7d705f',.85)
    th=m_glow('#6d0f22','#cf2f4b','#ffc2ba',1.9,14); th2=m_glow('#300a14','#8a2036','#dc6076',1.0,14); b=.012*S(p)
    W=Vector((.03,.10,1.70+b)); tips=[]; els=[]
    # 손가락(뿌리, 첫 마디, 둘째 마디, 끝). 손등이 카메라를 보고 손끝이 실을 집는다
    F=[((-.215,-.02,1.50),(-.330,-.15,1.37),(-.372,-.19,1.19),(-.330,-.15,1.045),.066),((-.075,-.04,1.47),(-.125,-.20,1.32),(-.142,-.245,1.10),(-.105,-.19,.945),.071),((.070,-.04,1.47),(.088,-.20,1.32),(.096,-.245,1.11),(.075,-.19,.955),.070),((.205,-.02,1.50),(.290,-.15,1.38),(.322,-.19,1.21),(.290,-.15,1.075),.063),((.235,.03,1.61),(.400,-.06,1.53),(.478,-.14,1.41),(.452,-.17,1.285),.070)]
    els+=[((-.175,.03,1.555+b),(.175,.03,1.555+b),.118,.112),((-.110,.06,1.655+b),(.130,.06,1.655+b),.122,.118),(W-Vector((0,0,.03)),W+Vector((.006,.02,.10)),.118,.112)]
    for k,(A,B,C_,D,r) in enumerate(F):
        q=[Vector(v)+Vector((0,0,b+.008*math.sin(2*math.pi*p+k*1.1))) for v in (A,B,C_,D)]; els+=[(q[0],q[1],r*1.06,r*1.0),(q[1],q[2],r*1.0,r*.92),(q[2],q[3],r*.92,r*.74)]; tips.append(q[3])
    meta('hand',els,glove,.018,fold=.0028,seed=5)
    for k,(x0,x1) in enumerate(((-.150,-.105),(-.012,-.008),(.128,.092))): tube('seam',spline([(x1,-.060,1.665+b),(x0*.98,-.092,1.585+b),(x0,-.108,1.500+b)],12),[.0075*math.sin(math.pi*(i+.8)/12.6)+.002 for i in range(12)],seam,6)
    def at(o,loc,rx): o.location=loc; o.rotation_euler=(math.radians(rx),0,0); return o
    at(lathe('cuff',[(.120,0),(.158,.004),(.166,.02),(.170,.105),(.162,.125),(.09,.125)],cuff,48),W+Vector((.004,.012,.055)),-9)
    at(lathe('sleeve',[(.15,0),(.188,.003),(.200,.018),(.206,.05),(.214,.20),(.232,.42),(.246,.66),(.10,.66)],suit,64),W+Vector((.006,.028,.140)),-9)
    for k in range(3): c=prim('sph',gold,radius=.0235,location=W+Vector((.105,-.150+.012*k,.185+.070*k)),segments=18,ring_count=10); c.scale=(1,.55,1)
    # 실: 손가락 끝마다 네 가닥, 바닥의 작은 고리에 매인다
    rnd=random.Random(4); n=0
    for k,T_ in enumerate(tips):
        o=prim('tor',th,major_radius=.046,minor_radius=.0085,location=T_+Vector((0,.005,.030)),major_segments=28,minor_segments=8); o.rotation_euler=(math.radians(18),0,0)
        for j in range(4):
            a=(j-1.5)*.066+rnd.uniform(-.010,.010); B=Vector((T_.x*1.10+a,-.24+.34*((j*7+k*3)%4)/3,.03)); sway=.008*math.sin(2*math.pi*(p+n*.17)); q=[(T_+Vector((a*.16,0,-.022))).lerp(B,u)+Vector((sway*math.sin(u*math.pi*2),0,0)) for u in [i/16 for i in range(17)]]
            tube('t',q,[.0100 if j%2 else .0078]*17,th if j%2 else th2,7); h=prim('tor',st,major_radius=.026,minor_radius=.008,location=B,major_segments=20,minor_segments=8); h.rotation_euler=(math.radians(90),0,.4*k); n+=1
def coin(p):
    # 앞뒤가 같은 옛 동전이 제자리에서 돈다(반 바퀴 = 한 바퀴)
    g=m_gold('#2a1706','#94691f','#f2cd6e',.28); d=m_gold('#140b04','#5a3c12','#a87c30',.45); em=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(em); parts=[]
    R=.70; body=prim('cyl',d,radius=R*.93,depth=.10,vertices=96); parts.append(body)
    rim=prim('tor',g,major_radius=R*.93,minor_radius=.062,major_segments=96,minor_segments=16); rim.scale=(1,1,1.05); parts.append(rim)
    for k in range(40): a=2*math.pi*k/40; b=prim('sph',g,radius=.021,location=(math.cos(a)*R*.80,math.sin(a)*R*.80,.05),segments=10,ring_count=6); parts.append(b); b=prim('sph',g,radius=.021,location=(math.cos(a)*R*.80,math.sin(a)*R*.80,-.05),segments=10,ring_count=6); parts.append(b)
    for sd in (-1,1):
        for q in (-1,1): parts.append(tube('lid',[Vector((x,q*.235*(1-(x/.46)**2)**.8,sd*.062)) for x in [-.46+.92*i/28 for i in range(29)]],[.010+.026*math.sin(math.pi*i/28) for i in range(29)],g,10))
        e=prim('sph',g,radius=.155,location=(0,0,sd*.05),segments=32,ring_count=16); e.scale=(1,1,.42); parts.append(e); e=prim('sph',d,radius=.070,location=(0,0,sd*.108),segments=24,ring_count=12); e.scale=(.62,1.35,.35); parts.append(e)
        for k in range(7): a=math.radians(38+k*17.3); parts.append(tube('ray',[(math.cos(a)*.34,math.sin(a)*.34,sd*.055),(math.cos(a)*.49,math.sin(a)*.49,sd*.055)],[.017,.006],g,8))
    for o in parts: o.parent=em
    em.rotation_euler=(math.radians(90),0,math.radians(14+180*p)); em.location=(0,0,.86+.035*math.sin(p*2*math.pi))
def cable(p):
    # 바닥에서 올라와 한 연결부로 모이는 일곱 갈래의 검은 줄, 붉은 신호가 줄을 따라 오른다
    bk=m_chitin('#060607','#17181b','#4a4e55',.42); st=m_steel('#101214','#3c4246','#9aa3a5',.25,.36); rd=m_glow('#3a0a10','#D12835','#ff9a7a',3.0,8); K=Vector((0,0,1.12))
    lathe('box',[(0,.98),(.20,.98),(.255,1.02),(.265,1.08),(.265,1.30),(.255,1.36),(.20,1.40),(.13,1.42),(.13,1.52),(.17,1.54),(.17,1.60),(.10,1.63),(0,1.63)],st,48)
    r=prim('tor',rd,major_radius=.262,minor_radius=.020,location=(0,0,1.19),major_segments=64,minor_segments=10)
    for k in range(7):
        a=2*math.pi*k/7+.35; o=Vector((math.cos(a),math.sin(a)*.9,0)); c=spline([o*1.02+Vector((0,0,-.06)),o*.92+Vector((0,0,.10)),o*.62+Vector((0,0,.34+.05*math.sin(k*2))),o*.30+Vector((0,0,.72)),o*.17+Vector((0,0,1.02))],60)
        tube('c',c,[.062*(1+.035*math.sin(i*1.9)) for i in range(60)],bk,14); u=(p+k/7)%1; i0=int(4+u*50)
        for g0 in (0,): j=min(59,i0); s0=prim('tor',rd,major_radius=.064,minor_radius=.020,location=c[j],major_segments=24,minor_segments=8); s0.rotation_euler=(c[min(59,j+1)]-c[max(0,j-1)]).to_track_quat('Z','Y').to_euler()
OBJ={'root':(root,2.55,(.03,0,.80)),'spiderleg':(spiderleg,2.75,(-.02,0,.80)),'hornface':(hornface,2.55,(.10,0,.80)),'armor':(armor,2.35,(0,0,.92)),'vial':(vial,2.05,(0,0,.78)),'glasssnake':(glasssnake,2.35,(0,0,.80)),'plates':(plates,1.75,(0,0,.44)),'threads':(threads,2.62,(.03,0,1.10)),'coin':(coin,1.85,(0,0,.86)),'cable':(cable,2.5,(0,0,.72))}
if __name__=='__main__':
    import time
    names=sys.argv[1].split(',') if len(sys.argv)>1 else list(OBJ); res=int(sys.argv[2]) if len(sys.argv)>2 else 512; sm=int(sys.argv[3]) if len(sys.argv)>3 else 48; fr=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [0.0]
    for nme in names:
        fn,sc,tg=OBJ[nme]
        for q in fr:
            t=time.time(); reset(res,sm); camera(sc,tg,28); rig(k=360,r=300,fill=34); fn(q); render('/tmp/r1640/art/out/%s-%03d.png'%(nme,round(q*1000))); print(nme,q,'sec',round(time.time()-t,1),flush=True)

# 1~2부 밟기·서기 물건
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
from cut12 import m_steel,m_gold,m_pale,m_plain,m_glass,m_chitin,m_paper,m_hornd,lathe,S,m_goo
def m_stone(a='#141518',b='#3b3e42',c='#74777a',d='#a5a69f',scale=3.2,rough=.82):
    m=M('stone'); v=coords(m); n=nz(m,v,scale,10,.66,.4); n2=nz(m,v,scale*6,6,.62); r=vor(m,v,scale*.9,'DISTANCE_TO_EDGE'); ck=m.ramp(r,[(0,(1,1,1)),(.035,(0,0,0))]); col=m.ramp(n,[(.27,hx(a)),(.45,hx(b)),(.62,hx(c)),(.8,hx(d))]); col=m.mix(m.math('MULTIPLY',ck,.55),col,hx('#08080a'))
    h=m.math('ADD',m.math('MULTIPLY',n,.9),m.math('ADD',m.math('MULTIPLY',n2,.30),m.math('MULTIPLY',m.ramp(r,[(0,(0,0,0)),(.05,(1,1,1))]),.22))); return finish(m,col,rough,h,.8,dist=.05,spec=.3)
def slab(R=1.0,h=.16,mat=None,seed=1,rough=.16,seg=96,sx=1.0,sy=1.0,z=0.0,edge=7):
    # 가장자리가 깨진 납작한 돌판
    rnd=random.Random(seed); ph=[rnd.uniform(0,6.28) for _ in range(6)]; f=lambda a: R*(1+rough*(.45*math.sin(a*3+ph[0])+.3*math.sin(a*edge+ph[1])+.2*math.sin(a*13+ph[2])+.12*math.sin(a*23+ph[3])))
    V=[]; F=[]; rings=[(0,h),(.35,h),(.7,h),(.93,h*.98),(1,h*.80),(1.02,h*.35),(.97,0)]
    for q,zz in rings:
        for j in range(seg): a=2*math.pi*j/seg; r=f(a)*q; V.append((math.cos(a)*r*sx,math.sin(a)*r*sy,z+zz))
    for i in range(len(rings)-1):
        for j in range(seg): F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j)[::-1])
    o=obj('slab',V,F,mat); displace(o,.018,2.6,seed); return o,f
def clawgap(p):
    # 사냥개가 비켜난 자리: 가운데는 비어 있고, 옆으로 길게 긁고 지나간 발톱 자국 세 줄
    st=m_stone('#1a1213','#4a3a3a','#84706a','#b8a59a',2.8); lt=m_stone('#3a2c28','#8a766c','#c4b0a2','#e6d8ca',2.8); gl=m_glow('#2a060a','#b01c28','#ff7a5a',1.5+.5*S(p),7); dk=m_plain('#050203',.95)
    slab(1.14,.14,st,4,.12,sy=.96)
    for k in range(3):
        R=.62+.155*k; a0,a1=math.radians(118-6*k),math.radians(238+5*k); n=54; c=[]; w=[]
        for i in range(n): u=i/(n-1); a=a0+(a1-a0)*u; c.append(Vector((math.cos(a)*R*1.12+.04,math.sin(a)*R,.140))); w.append(math.sin(math.pi*min(1,u*1.0)**.62)**.8)
        tube('g',c,[.040*q+.002 for q in w],dk,10); tube('s',[q+Vector((0,0,.020)) for q in c],[.013*q+.001 for q in w],gl,8)
        tube('r',[Vector((q.x*(1+.050*w[i]/R*.9),q.y*(1+.050*w[i]/R*.9),q.z+.004)) for i,q in enumerate(c)],[.017*q+.001 for q in w],lt,8)
def flatpoly(name,pts,z,mat,th=.012):
    n=len(pts); V=[(x,y,z) for x,y in pts]+[(x,y,z+th) for x,y in pts]; F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]; return obj(name,V,F,mat,smooth=False)
def meta(name,els,mat,res=.028,fold=0,seed=1):# 둥근 살덩이를 이어 붙인 몸(메타볼 → 메시). els=[(x,y,z,rx,ry,rz)] 또는 두 점 사이 [(p,q,r0,r1)]
    mb=bpy.data.metaballs.new(name); mb.resolution=res; mb.render_resolution=res; mb.threshold=.12; o=bpy.data.objects.new(name,mb); bpy.context.collection.objects.link(o)
    def put(c,r):
        e=mb.elements.new(type='BALL'); e.co=c; e.radius=r*1.32; e.stiffness=3.2
    for q in els:
        if len(q)==4 and hasattr(q[0],'__len__'):
            A,B=Vector(q[0]),Vector(q[1]); n=max(2,int((B-A).length/(min(q[2],q[3])*.55))+1)
            for i in range(n+1): u=i/n; put(A.lerp(B,u),q[2]+(q[3]-q[2])*u)
        else: put(q[:3],q[3])
    bpy.context.view_layer.update(); d=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o,do_unlink=True)
    m=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(m); me.materials.clear(); me.materials.append(getattr(mat,'m',mat))
    for f in me.polygons: f.use_smooth=True
    subsurf(m,1)
    if fold: displace(m,fold,5.5,seed,True); displace(m,fold*.45,13,seed+3,True)
    return m
def firstself(p):
    # 거리에 쓰러져 있는 '처음의 나'. 젖은 바닥에 달빛이 고이고, 모로 웅크린 채 숨만 쉰다
    st=m_stone('#0c1013','#232c33','#4c5a65','#8294a0',2.6,.34); hood=m_pale('#1d262e','#5a6a77','#b9c8d2',.85); pant=m_pale('#0d1013','#262d34','#5a656f',.85); skin=m_pale('#5a4a44','#b39c8e','#ecdccc',.6); hair=m_plain('#0b0b0e',.75); shoe=m_plain('#17191c',.5); b=.010*S(p)
    slab(1.14,.12,st,9,.10,sy=.98); z=.12
    meta('body',[((-.40,.06,z+.20),(-.16,.10,z+.22+b),.170,.215+b),((-.16,.10,z+.22+b),(.20,.06,z+.19),.215+b,.180),((-.36,-.06,z+.22),(-.20,-.36,z+.12),.105,.080),((-.20,-.36,z+.12),(-.46,-.44,z+.07),.080,.062),((-.34,.14,z+.12),(-.10,-.26,z+.07),.095,.070),((-.10,-.26,z+.07),(-.36,-.30,z+.05),.070,.055)],hood,fold=.028,seed=4)
    meta('hoodcap',[((-.52,.10,z+.16),(-.60,.07,z+.17),.150,.140)],hood,fold=.016,seed=6)
    meta('legs',[((.20,.05,z+.18),(.34,.02,z+.17),.175,.165),((.34,-.04,z+.18),(.34,-.44,z+.11),.135,.095),((.34,-.44,z+.11),(.78,-.36,z+.075),.092,.066),((.38,.06,z+.11),(.58,-.24,z+.08),.130,.090),((.58,-.24,z+.08),(.96,-.06,z+.065),.086,.062)],pant,fold=.020,seed=8)
    meta('head',[(-.655,-.02,z+.150,.112),(-.665,-.075,z+.130,.080)],skin,.02)
    h=meta('hair',[(-.665,.030,z+.180,.118),(-.725,-.015,z+.160,.085),(-.640,-.040,z+.225,.070)],hair,.02,fold=.022,seed=2)
    meta('hand1',[((-.50,-.445,z+.055),(-.585,-.440,z+.040),.044,.034)],skin,.016); meta('hand2',[((-.40,-.305,z+.045),(-.470,-.290,z+.036),.040,.031)],skin,.016)
    meta('shoe1',[((.82,-.355,z+.070),(.95,-.400,z+.055),.070,.052)],shoe,.02); meta('shoe2',[((1.00,-.045,z+.060),(1.10,-.100,z+.048),.064,.048)],shoe,.02)
def blade(p):
    # 바닥에 박힌 검은 칼, 날밑은 희게 시작해 검게 물든 두 날개
    st=m_steel('#101216','#4a5058','#d4dce0',.12,.22); wt=m_pale('#5a5650','#b9b5ab','#f2efe6',.6); bk=m_chitin('#08080a','#1c1a22','#57505f',.4); gd=m_gold('#2a1a0a','#7a5a22','#d9b45c',.35); rd=m_glow('#3a0a10','#D12835','#ff8a6a',1.6+.7*S(p),7); gr=m_plain('#1a0d0e',.7); ro=m_stone('#121316','#33363b','#6a6e72','#9a9c98')
    V=[(-.115,0,1.22),(0,-.036,1.22),(.115,0,1.22),(0,.036,1.22),(-.098,0,.30),(0,-.032,.30),(.098,0,.30),(0,.032,.30),(0,0,-.12)]; F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)]; o=obj('bl',V,F,st,smooth=False); bevel(o,.004,1)
    tube('fuller',[(0,-.038,1.18),(0,-.034,.42)],[.016,.008],gr,8); tube('grip',[(0,0,1.26),(0,0,1.66)],[.044,.040],gr,16)
    for k in range(9): r=prim('tor',gd,major_radius=.044,minor_radius=.008,location=(0,0,1.30+.04*k),major_segments=24,minor_segments=6)
    prim('sph',gd,radius=.070,location=(0,0,1.72),segments=24,ring_count=14); g=prim('sph',rd,radius=.052,location=(0,-.055,1.24),segments=20,ring_count=12); g.scale=(1,.7,1.15)
    for sx in (-1,1):
        for k in range(7):
            L=.66-.065*k; a0=.62-.20*k; c=[]; n=18
            for q in range(n): u=q/(n-1); a=a0+.40*u*(1-k*.05); c.append(Vector((sx*(.05+math.cos(a)*L*u),.012*k-.03,1.25-.035*k+math.sin(a)*L*u)))
            tube('f',c,[(.050*math.sin(math.pi*min(1,.18+u*.82))**.7+.004) for u in [q/(n-1) for q in range(n)]],wt if k<2 else bk,10)
    s,f=slab(.46,.12,ro,6,.22,sy=.9,edge=5); displace(s,.03,5,2)
def darkwater(p):
    # 갈라진 수면이 세로로 섰다: 검은 물막 안에 창백한 형상 하나
    wm=M('water'); v=coords(wm,(1,1,1)); w=wm.node('ShaderNodeTexWave',wave_type='RINGS',rings_direction='SPHERICAL'); w.inputs['Scale'].default_value=2.4; w.inputs['Distortion'].default_value=3.2; w.inputs['Detail'].default_value=2; w.inputs['Phase Offset'].default_value=-p*2*math.pi; wm.link(v,w.inputs['Vector']); n=nz(wm,v,2.6,5,.55,.8)
    finish(wm,wm.ramp(n,[(.3,hx('#04090b')),(.55,hx('#10262a')),(.78,hx('#2f5a5c'))]),.10,w.outputs[0],.30,dist=.05,spec=1.0)
    rim=m_chitin('#050a0c','#12282b','#4b7f7e',.16); fg=M('fig'); nn=nz(fg,coords(fg),4,4,.5); fg.link(fg.ramp(nn,[(.3,hx('#3f5b58')),(.7,hx('#9db8ac'))]),fg.b.inputs['Base Color']); fg.b.inputs['Roughness'].default_value=.22
    n=96; A,B=.62,.98; Z=1.02; V=[(0,0,Z)]; F=[]
    for r in range(1,13):
        for j in range(n): a=2*math.pi*j/n; k=r/12*(1+.02*math.sin(a*6+p*6.283)); V.append((math.cos(a)*A*k,.03*math.sin(r*1.1-p*6.283)*(1-r/13),Z+math.sin(a)*B*k))
    for j in range(n): F.append((0,1+(j+1)%n,1+j))
    for r in range(11):
        for j in range(n): F.append((1+r*n+j,1+r*n+(j+1)%n,1+(r+1)*n+(j+1)%n,1+(r+1)*n+j))
    obj('film',V,F,wm)
    c=[Vector((math.cos(a)*A*(1+.03*math.sin(a*5+p*6.283)),0,Z+math.sin(a)*B*(1+.02*math.sin(a*7-p*6.283)))) for a in [2*math.pi*i/120 for i in range(121)]]; tube('rim',c,[.060+.026*math.sin(i*.42+p*6.283)**2 for i in range(121)],rim,14,cap=False)
    from cut12 import head
    dkk=m_plain('#010303',1); hd=head(Vector((0,.10,1.16)),.385,fg,dkk,Matrix.Rotation(math.radians(4*S(p)),3,'Z')@Matrix.Rotation(math.radians(6),3,'X'),n=80,m=56)
    for sx in (-1,1): tube('horn',spline([(sx*.17,.02,1.50),(sx*.28,-.04,1.64),(sx*.30,-.08,1.80),(sx*.22,-.10,1.92)],26),[.060*(1-u/25)**.8+.004 for u in range(26)],rim,14)
    for sx in (-1,1):
        for f in range(4): tube('fg',spline([(sx*(.40-.052*f),.02,.60-.012*f),(sx*(.385-.050*f),-.055,.66-.010*f),(sx*(.375-.048*f),-.075,.735+.018*(1.5-abs(f-1.5))),(sx*(.370-.046*f),-.040,.80+.022*(1.5-abs(f-1.5)))],14),[.026,.026]+[.025-.0009*u for u in range(12)],fg,10)
    pud=m_chitin('#04080a','#0f2225','#3f6e6c',.10); o,_=slab(.80,.05,pud,3,.16,sy=.62,edge=5)
def ampoule(p):
    # 발치로 굴러온 갈색 유리 앰풀
    gl=m_glass('#a8703a',.05,.95); liq=m_plain('#5a2f12',.2,'#7a4218',.35); w=m_plain('#e9e0cc',.6); em=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(em)
    a=lathe('g',[(0,-.62),(.20,-.62),(.255,-.58),(.27,-.52),(.27,.22),(.25,.30),(.13,.40),(.085,.45),(.085,.52),(.13,.60),(.135,.70),(.09,.86),(.025,.98),(0,.99)],gl,56,thick=.022); b=lathe('l',[(0,-.585),(.235,-.585),(.238,.12),(0,.12)],liq,40); c=lathe('r',[(.275,-.10),(.277,-.10),(.277,.02),(.275,.02)],w,56); d=lathe('n',[(.089,.47),(.093,.47),(.093,.50),(.089,.50)],w,32)
    for o in (a,b,c,d): o.parent=em
    em.rotation_euler=(math.radians(90),math.radians(20*S(p)*.35),math.radians(62+5*S(p))); em.location=(.02,0,.275)
def safetile(p):
    # 기계 다리 사이에 하나 남은 디딜 자리: 테두리에 따뜻한 빛이 도는 철판
    st=m_steel('#15181a','#474f53','#9aa4a5',.25,.42); st2=m_steel('#0c0e10','#2a3034','#5d676a',.2,.5); g=m_glow('#3a2408','#e0a040','#ffe6a8',2.0+.8*S(p),6); R=Matrix.Rotation(math.radians(45),4,'Z')
    a=prim('cube',st2,size=1); a.scale=(1.62,1.62,.12); a.rotation_euler=(0,0,math.radians(45)); a.location=(0,0,.05); bevel(a,.05,3)
    b=prim('cube',st,size=1); b.scale=(1.26,1.26,.10); b.rotation_euler=(0,0,math.radians(45)); b.location=(0,0,.11); bevel(b,.04,3)
    c=[(R@Vector((x,y,0)))+Vector((0,0,.118)) for x,y in ((-.70,-.70),(.70,-.70),(.70,.70),(-.70,.70),(-.70,-.70))]
    for i in range(4): tube('l',[c[i].lerp(c[i+1],.04),c[i].lerp(c[i+1],.96)],[.030,.030],g,10)
    for i in range(5): # 미끄럼 방지 홈
        y=-.40+.20*i; q=[(R@Vector((x,y,0)))+Vector((0,0,.166)) for x in (-.46,.46)]; tube('v',q,[.020,.020],st2,8)
    for x in (-1,1):
        for y in (-1,1): o=prim('cyl',st,radius=.045,depth=.03,location=(R@Vector((x*.555,y*.555,0)))+Vector((0,0,.165)),vertices=20)
def column(z0,z1,r,mat,flutes=16,seg=128,broken=False,seed=2,tilt=None):
    V=[]; F=[]; n=40; rnd=random.Random(seed); ph=[rnd.uniform(0,6.28) for _ in range(4)]
    for i in range(n+1):
        v=i/n
        for j in range(seg):
            a=2*math.pi*j/seg; k=r*(1-.05*v)*(1-.055*(.5+.5*math.cos(a*flutes))**2.2); top=z1+(broken and (.16*math.sin(a+ph[0])+.09*math.sin(a*3+ph[1])+.05*math.sin(a*7+ph[2])) or 0); V.append((math.cos(a)*k,math.sin(a)*k,z0+(top-z0)*v))
    for i in range(n):
        for j in range(seg): F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    # 부러진 단면: 가운데로 부챗살처럼 모으지 않고 동심원 14겹에 울퉁불퉁한 높이를 준다
    edge=[Vector(V[n*seg+j]) for j in range(seg)]; zc=sum(e.z for e in edge)/seg; K=14; last=n*seg
    for k in range(1,K):
        u=1-k/K; base=len(V)
        for j in range(seg):
            e=edge[j]; q=Vector((e.x*u,e.y*u,0)); h=(broken and (.11*noise.noise(q*5.2+Vector((seed*3.7,1.3,0)))+.06*noise.noise(q*13+Vector((0,seed*2.1,4)))) or 0); w=u**2.2; V.append((q.x,q.y,e.z*w+(zc-.02+h*2.0)*(1-w)+h*.6*w))
        for j in range(seg): F.append((last+j,last+(j+1)%seg,base+(j+1)%seg,base+j))
        last=base
    c=len(V); V.append((0,0,zc-.02+(broken and .22*noise.noise(Vector((seed*3.7,1.3,0))) or 0)))
    for j in range(seg): F.append((c,last+j,last+(j+1)%seg))
    o=obj('col',V,F,mat); return o
def brokenpillar(p):
    # 무너진 기둥: 등을 기대고 숨을 고를 만한 밑동과 옆에 쓰러진 토막 하나
    st=m_stone('#17130f','#4b4037','#8a7a68','#c0b098',2.6); b=prim('cube',st,size=1); b.scale=(1.06,1.06,.18); b.location=(-.18,.10,.06); bevel(b,.03,2); b.rotation_euler=(0,0,math.radians(45))
    t=prim('tor',st,major_radius=.42,minor_radius=.075,location=(-.18,.10,.19),major_segments=64,minor_segments=14); o=column(.18,1.42,.385,st,broken=True); o.location=(-.18,.10,0)
    q=column(-.34,.30,.33,st,broken=True,seed=7); q.rotation_euler=(math.radians(90),0,math.radians(58)); q.location=(.66,-.36,.27)
def lightpillar(p):
    # 빛이 새어 나오는 기둥: 갈라진 틈의 빛이 짙고, 기둥 앞쪽은 그늘진 쉼터
    st=m_stone('#101319','#343b47','#6a7482','#a3adb6',2.4); g=m_glow('#3a7c8c','#8fdcea','#f2ffff',4.2+1.6*S(p),5)
    b=prim('cube',st,size=1); b.scale=(1.02,1.02,.18); b.location=(0,0,.06); bevel(b,.03,2); b.rotation_euler=(0,0,math.radians(45)); prim('tor',st,major_radius=.40,minor_radius=.07,location=(0,0,.19),major_segments=64,minor_segments=14); column(.18,2.02,.36,st)
    prim('tor',st,major_radius=.36,minor_radius=.06,location=(0,0,2.02),major_segments=64,minor_segments=14); t=prim('cube',st,size=1); t.scale=(.92,.92,.15); t.location=(0,0,2.14); t.rotation_euler=(0,0,math.radians(45)); bevel(t,.03,2)
    def crack(a0,z0,z1,k,w,sway=.11):
        c=[]; n=34; r_=random.Random(k*7); q=[r_.uniform(-1,1) for _ in range(9)]
        for i in range(n): u=i/(n-1); j=u*8; m_=int(j); f=j-m_; zig=q[m_]*(1-f)+q[min(8,m_+1)]*f; a=a0+sway*zig+.05*math.sin(u*5+k); c.append(Vector((math.cos(a)*.356*(1-.04*(z0+(z1-z0)*u)/2),math.sin(a)*.356*(1-.04*(z0+(z1-z0)*u)/2),z0+(z1-z0)*u)))
        tube('c',c,[w*math.sin(math.pi*(i+.7)/(n+.4))**.55+.0015 for i in range(n)],g,8); return c
    for a0,z0,z1,k,w in ((-1.95,.42,1.86,1,.0125),(-1.12,.80,1.92,2,.0100),(-2.62,.34,1.28,3,.0090)): crack(a0,z0,z1,k,w)
    for a0,z0,z1,k,w,s_ in ((-1.70,1.02,1.40,4,.0070,.20),(-2.22,.86,1.16,5,.0065,.20),(-1.36,1.18,1.46,6,.0060,.18),(-1.62,.52,.80,7,.0060,.20)): crack(a0,z0,z1,k,w,s_)
def fluor(p):
    # 이동식 형광등 하나. 차가운 빛이 아래로 떨어진다
    st=m_steel('#2c3233','#87928f','#d5dcd6',.18,.4); bl=m_plain('#1c2021',.6); fl=1+.10*math.sin(p*2*math.pi*3); g=m_plain('#f2fbf6',.3,'#e6fff4',1.5*fl); wh=m_plain('#111415',.5)
    for a in (.4,1.97,3.54,5.11): d=Vector((math.cos(a)*.52,math.sin(a)*.46,.07)); tube('leg',[(0,0,.16),d+Vector((0,0,.05))],[.036,.028],st,12); w=prim('cyl',wh,radius=.070,depth=.05,location=d+Vector((0,0,-.02)),vertices=24); w.rotation_euler=(math.radians(90),0,a)
    tube('pole',[(0,0,.12),(0,0,1.02),(0,0,1.90)],[.040,.036,.034],st,16); prim('tor',bl,major_radius=.045,minor_radius=.022,location=(0,0,1.05),major_segments=24,minor_segments=10)
    R=Matrix.Rotation(math.radians(-8),3,'Z')@Matrix.Rotation(math.radians(-62),3,'X'); O=Vector((0,-.06,1.90))
    def bx(sz,c,mat,w=.02):
        o=prim('cube',mat,size=1); o.scale=sz; o.rotation_euler=R.to_euler(); o.location=O+R@Vector(c); bevel(o,w,3); return o
    bx((1.46,.40,.06),(0,0,0),st); refl=m_plain('#8fa39b',.35,'#9fd6c4',.26*fl); bx((1.36,.30,.02),(0,0,-.038),refl,.01)
    for x in (-1,1): bx((.05,.36,.12),(x*.70,0,-.05),st,.015)
    for y in (-.075,.075): tube('tube',[O+R@Vector((x,y,-.085)) for x in (-.66,0,.66)],[.036]*3,g,16)
def brazier(p):
    # 언 손을 녹이는 작은 화로(불꽃은 뒤에 얹는다)
    ir=m_steel('#120e0c','#3c332d','#8a7868',.45,.5); em=m_glow('#5a1406','#ff7a24','#ffe08a',3.4+.8*S(p),9); ck=m_root('#0a0807','#241a14','#5a4030','#8a6a4c',fib=16)
    lathe('bowl',[(0,.42),(.20,.42),(.36,.52),(.47,.68),(.50,.80),(.53,.82),(.53,.86),(.47,.86),(.44,.79),(.32,.62),(.18,.54),(0,.52)],ir,64)
    for a in (-2.2,-.94,.9): d=Vector((math.cos(a),math.sin(a)*.95,0)); tube('leg',spline([d*.24+Vector((0,0,.50)),d*.42+Vector((0,0,.34)),d*.40+Vector((0,0,.14)),d*.54+Vector((0,0,-.02))],20),[.040,.040,.038,.036]+[.036-.0006*i for i in range(16)],ir,12)
    rnd=random.Random(2)
    for k in range(26): a=rnd.uniform(0,6.28); r=rnd.uniform(0,.36)**1; q=prim('ico',em if k%3 else ck,radius=rnd.uniform(.055,.095),location=(math.cos(a)*r,math.sin(a)*r,.76+.10*(1-r/.36)+rnd.uniform(-.02,.03)),subdivisions=2); displace(q,.03,9,k)
    for a,t in ((.5,.4),(2.4,.45),(4.2,.42)): d=Vector((math.cos(a),math.sin(a),0)); o=tube('log',[d*.34+Vector((0,0,.80)),d*-.10+Vector((0,0,1.02))],[.050,.040],ck,12); displace(o,.012,9,2)
def coolslab(p):
    # 둘레는 타서 재가 됐고 가운데 한 자리만 불이 비켜났다
    ch=m_stone('#050404','#141010','#2e2522','#54473f',3.0,.9); st=m_stone('#2a2723','#6b645a','#a69c8c','#d2c8b4',2.6,.7); em=m_glow('#3a0a06','#e0501c','#ffc27a',1.8+.9*S(p),11); s,f=slab(1.14,.10,ch,12,.13,sy=.96); slab(.62,.05,st,5,.09,sy=.96,z=.095)
    rnd=random.Random(6)
    for k in range(13):
        a=2*math.pi*k/13+rnd.uniform(-.1,.1); r0=rnd.uniform(.72,.78); r1=rnd.uniform(.92,1.04); b=a+rnd.uniform(-.16,.16); c=spline([(math.cos(a)*r0,math.sin(a)*r0*.96,.112),(math.cos((a+b)/2+.05)*(r0+r1)/2,math.sin((a+b)/2+.05)*(r0+r1)/2*.96,.114),(math.cos(b)*r1,math.sin(b)*r1*.96,.106)],12); tube('e',c,[.017*math.sin(math.pi*(i+.7)/12.4)**.8+.002 for i in range(12)],em,8)
OBJ={'clawgap':(clawgap,2.72,(.04,0,.10)),'firstself':(firstself,2.66,(0,0,.10)),'blade':(blade,2.35,(0,0,.86)),'darkwater':(darkwater,2.45,(0,0,.98)),'ampoule':(ampoule,2.2,(.05,0,.24)),'safetile':(safetile,2.6,(0,0,.08)),'brokenpillar':(brokenpillar,2.45,(.14,0,.66)),'lightpillar':(lightpillar,2.8,(0,0,1.08)),'fluor':(fluor,2.55,(0,0,.98)),'brazier':(brazier,2.2,(0,0,.84)),'coolslab':(coolslab,2.72,(0,0,.08))}
if __name__=='__main__':
    import time
    names=sys.argv[1].split(',') if len(sys.argv)>1 else list(OBJ); res=int(sys.argv[2]) if len(sys.argv)>2 else 512; sm=int(sys.argv[3]) if len(sys.argv)>3 else 48; fr=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [0.0]
    for nme in names:
        fn,sc,tg=OBJ[nme]
        for q in fr:
            t=time.time(); reset(res,sm); camera(sc,tg,30); rig(k=360,r=300,fill=34); fn(q); render('/tmp/r1640/art/out/%s-%03d.png'%(nme,round(q*1000))); print(nme,q,'sec',round(time.time()-t,1),flush=True)

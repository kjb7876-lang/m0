# 1~2부 고유 스킬 입체 2
from kit import *
def lathe(name,prof,mat,seg=40,at=(0,0,0),a0=0.0,a1=6.2832,cap=False): # 옆모습 (반지름,높이)을 돌린다
    n=len(prof); full=abs(a1-a0-6.2832)<1e-3; m=seg if full else seg+1; V=[(r*math.cos(a0+(a1-a0)*j/seg),r*math.sin(a0+(a1-a0)*j/seg),z) for r,z in prof for j in range(m)]; Fc=[]
    for i in range(n-1):
        for j in range(seg): Fc.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    o=obj(name,V,Fc,mat); o.location=at; return o
def fissure(f): # 발록: 검이 가른 땅이 벌어지고 용암이 드러난다(불길은 겹칠 때 그린다)
    st=m_stone('#0b0809','#2a201f','#655049',dark=False); lv=m_plain('#5a1206',.5,emit='#ff6a1c',es=5.5*ramp(f,3,9)*(1-ramp(f,14,21))+.02); k=.12*eo(ramp(f,2,8),2)+.88*eo(ramp(f,8.4,11),2.6); k*=1-.75*ei(ramp(f,17,23)); r=random.Random(3)
    yc=lambda x:.10*math.sin(x*4.6+.6)+.05*math.sin(x*11); n=30; V=[];Fc=[]; g=ramp(f,1,8)
    for i in range(n+1): x=-1.0+2.0*i/n; w=(.02+.16*g+.16*k)*max(0,1-(abs(x)/(.25+.80*g))**2.4)**.7+.001; V+=[(x,yc(x)-w,.03),(x,yc(x)+w,.03)]
    for i in range(n): Fc.append((2*i,2*i+2,2*i+3,2*i+1))
    o=[obj('lv',V,Fc,lv)]
    for s in (1,-1): # 가운데가 들리는 땅판
        x=-1.0
        while x<.92:
            w=r.uniform(.13,.30); d=r.uniform(.30,.52); h=r.uniform(.10,.17); x+=w; q=k*max(.12,1-abs(x)**1.6*.8)*r.uniform(.6,1.15); poly=[(-w*.98,.0),(-w*.9,d*.55),(-w*.3,d*r.uniform(.85,1.1)),(w*.5,d*r.uniform(.8,1.05)),(w*.97,d*.5),(w*.98,.02),(w*.3,-.05),(-w*.4,.03)]
            b=extr('sl',poly,h,st,smooth=False,bev=.018); displace(b,.05,5,int(x*50)+s*9); b.rotation_euler=(-math.pi/2*s,0,0); g2=group([b],(0,0,0)); out=.10+.09*k
            p=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(p); b.location=(0,0,0); g2.parent=p; g2.location=(0,s*-d if 0 else 0,0); put(p,(x,yc(x)+s*(out+d*.0),.03+.62*d*q),(-s*.85*q if 1 else 0,0,0)); o.append(p); x+=w*.98
    group(o,(0,.05,0),(0,0,.30))
    chunks(f,9.2,16,5,st,size=(.05,.13),speed=(1.0,2.6),up=(2.6,5.2)); chunks(f,9.2,8,15,lv,size=(.03,.06),speed=(1.2,2.6),up=(2.6,4.8),life=8)
def pillar(f): # 소환진 검은기둥: 새긴 무늬가 켜지며 기둥이 솟아 막고, 세 토막으로 무너진다
    ob=m_steel('#0a080d','#231c2b','#66587a',rust=0,rough=.26); em=m_emit('#b45aff',3.4*ramp(f,7,10)*(1-ramp(f,14,19))+.15,'#2a1238'); so=m_soil('#070607','#17121a','#332a38'); up=.30*eo(ramp(f,.5,7.4),1.7)+.70*eo(ramp(f,7.8,10.2),3); br=ei(ramp(f,16,23),1.6); H=2.02
    def seg(z0,z1,r0,r1,rot,loc,tilt):
        n=6; V=[];Fc=[]
        for z,r in ((z0,r0),(z1,r1)):
            for j in range(n): a=6.283*j/n+.3; jj=(.04*math.sin(j*5+z*9)) if .1<z<H-.3 else 0; V.append((math.cos(a)*r,math.sin(a)*r,z+jj))
        for j in range(n): Fc.append((j,(j+1)%n,n+(j+1)%n,n+j))
        Fc+= [tuple(range(n))[::-1],tuple(range(n,2*n))]; o=[bevel(obj('sg',V,Fc,ob,False),.018,2)]
        for j in range(n): # 새긴 선
            a=6.283*(j+.5)/n+.3; q=.866
            for u in ((-.0,)):
                zz=[z0+.07+(z1-z0-.14)*t for t in (0,.35,.5,.65,1)]; rr=[(r0+(r1-r0)*((z-z0)/(z1-z0)))*q+.006 for z in zz]; off=(0,0,.05*(-1)**j,0,0); pts=[(math.cos(a)*r-math.sin(a)*o2,math.sin(a)*r+math.cos(a)*o2,z) for z,r,o2 in zip(zz,rr,off)]; o.append(tube('ln',pts,.013,em,6))
        c=Vector((0,0,(z0+z1)/2)); g=group(o,tuple(-c)); piv=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(piv); g.parent=piv; return put(piv,tuple(Vector(loc)+c),tilt)
    dz=-H*1.02*(1-up); sh=.02*math.sin(f*3)*math.exp(-max(0,f-10)*.6)*(f>=10)
    seg(0,.66,.36,.33,0,(-.02,0,dz-.5*br),(0,sh+.10*br,0)); seg(.67,1.28,.33,.28,0,(-.30*br,-.1*br,dz-.95*br*br*1.0),(.2*br,sh-1.15*br,0)); 
    tip=[(.28,1.29),(.24,1.60),(.13,1.86),(.0,H)]; o=lathe('tp',[(max(.004,r),z-1.6) for r,z in tip],ob,6); 
    for p in o.data.polygons: p.use_smooth=False
    b=[o]; 
    for j in range(6): a=6.283*(j+.5)/6; b.append(tube('l',[(math.cos(a)*.247,math.sin(a)*.247,-.28),(math.cos(a)*.205,math.sin(a)*.205,.02),(math.cos(a)*.09,math.sin(a)*.09,.28)],[.012,.012,.004],em,6))
    group(b,(.55*br,-.12*br,dz+1.6-1.35*br*br),(.3*br,sh+1.5*br,.3))
    for i in range(9): a=i*.698+.3; k=eo(ramp(f,3+i%3,10.6)); rock((math.cos(a)*(.40+.16*k),math.sin(a)*(.36+.14*k),.0+.09*k-.12*br),(.10+.05*(i%3))*k+.001,so,i,rot=k,flat=.7) if k>.05 else None
    chunks(f,9.2,12,8,so,size=(.05,.11),speed=(1.2,2.5),up=(2.0,4.2))
def fluor(f): # 백의 안정화 감독: 천장 형광등이 깜빡이다 떨어져 깨진다
    ir=m_steel('#23282a','#69767a','#b9c8c8',rust=.25,rough=.5); ca=m_plain('#0c0e10',.6); fl=[.1,.9,.2,.1,1,.3,1,.15,1,1.3,2.2,1.6,.4,1.2,.2,.7,.1,.3,.05,0,0,0,0,0][f]; tu=m_plain('#dfeeea',.3,emit='#c9fff2',es=.25+3.2*fl); d=ei(ramp(f,7.6,10),2.1); hov=eo(ramp(f,1,5),2); z=1.30*(1-d)+.16; tilt=(.10*math.sin(f*.75)*(1-d)+.20*d*(1-ramp(f,10,12.5))+.05*(f>=10)); o=[]
    b=prim('cube',ir,size=1,location=(0,0,.10)); b.scale=(1.78,.40,.10); bevel(b,.03,2); o.append(b)
    for s in (-1,1): c=prim('cube',ir,size=1,location=(s*.84,0,.0)); c.scale=(.11,.42,.22); bevel(c,.025,2); o.append(c)
    r=random.Random(2)
    for y in (-.12,.12):
        if f<10: t=prim('cyl',tu,vertices=20,radius=.066,depth=1.58,location=(0,y,-.035)); t.rotation_euler=(0,math.pi/2,0); o.append(t)
        else: # 깨진 관: 양 끝 토막
            for s,l in ((-1,.30+.1*(y>0)),(1,.24-.06*(y>0))): t=lathe('g',[(.066,0),(.066,l*.8),(.05,l),(.066,l*.9),(.060,l*.7)],tu if fl>.35 else m_plain('#a9bdb8',.2),14); t.rotation_euler=(0,-s*math.pi/2,0); t.location=(s*.79,y,-.035); o.append(t)
    for s in (-1,1): o.append(tube('w',spline([(s*.6,.05,.14),(s*.6+.05*math.sin(f*.8+s),.26*(1-.6*d),.16),(s*.62+s*.10*d,.62*(1-.55*d),.12)],14),.018,ca,8))
    group(o,(0,0,z+.06*d),(-1.05-.22*d,tilt*.8,-.16),.98)
    gl=m_plain('#e6fff8',.12,emit='#bff8ea',es=.5)
    def shard(at,s,mat,seed,rot=0,flat=1): q=extr('sh',[(0,s*1.6),(s*.7,-s*.5),(-s*.6,-s*.7)],.015,gl,bev=0); put(q,at,(rot,rot*.7,seed)); return q
    chunks(f,9.8,18,6,gl,size=(.045,.095),speed=(1.4,3.0),up=(1.4,3.4),src=.6,make=shard)
def scalpel(f): # 집도의: 메스가 바닥을 그어 붉은 절개선이 벌어지고 실이 꿰맨다
    st=m_steel('#2a3032','#8b989a','#e4eeec',rust=.05,rough=.22); fl=m_pale('#2a1416','#5c2c2c','#9a6058',.6); em=m_emit('#d12835',3.2*ramp(f,9,11)*(1-ramp(f,15,20))+.3,'#3a060a'); th=m_plain('#0e0c10',.5)
    cut=eo(ramp(f,7.2,10.2),1.4); op=eo(ramp(f,9.4,12),2.4)*(1-ei(ramp(f,16.5,22))); L=1.05; x0=-L; x1=-L+2*L*cut
    if cut>.02:
        n=26; V=[];Fc=[]
        for i in range(n+1): t=i/n; x=x0+(x1-x0)*t; w=(.012+.22*op*max(0,math.sin(math.pi*t))**.8*(1+.12*math.sin(t*19))); V+=[(x,-w-.05*math.sin(t*3),.016),(x,w-.05*math.sin(t*3),.016)]
        for i in range(n): Fc.append((2*i,2*i+2,2*i+3,2*i+1))
        obj('slit',V,Fc,em)
        for s in (-1,1):
            P=[(x0+(x1-x0)*i/n,s*(.045+.25*op*max(0,math.sin(math.pi*i/n))**.8*(1+.12*math.sin(i/n*19)))-.05*math.sin(i/n*3),.03+.05*op*math.sin(math.pi*i/n)) for i in range(n+1)]; tube('lip',P,[.008+(.035+.045*op)*max(0,math.sin(math.pi*i/n))**.6 for i in range(n+1)],fl,10)
        for i in range(5): # 꿰매는 실
            k=ramp(f,12+i*.7,13+i*.7); x=-.62+.31*i
            if k>0: w=.26+.05*op; P=spline([(x-.05,-w,.02),(x-.02,-w*.5,.13),(x+.02,w*.5,.13),(x+.05,w,.02)],16); m=max(3,int(16*k)); tube('st',P[:m],.020,th,8)
    out=ramp(f,11,15); mv=ei(ramp(f,7.2,10.2),1.4); x=-.88+1.62*mv;
    if out>=1 or f<1: return
    zz=.55*(1-ei(ramp(f,5,7.4),2))+.02+.55*out; o=[]
    P=[(-.060,.52),(-.105,.72),(-.120,1.10),(-.105,1.66),(0,1.78),(.105,1.66),(.120,1.10),(.105,.72),(.060,.52)]; o.append(extr('hd',P,.10,st,bev=.022))
    for i in range(6): q=prim('cube',m_plain('#1a2022',.4),size=1,location=(0,-.052,.80+.10*i)); q.scale=(.17,.014,.040); o.append(q)
    o.append(extr('bl',[(-.060,.60),(.060,.60),(.130,.46),(.165,.28),(.130,.10),(.02,-.04),(-.045,.06),(-.060,.30)],.030,m_steel('#7d8c90','#c8d6d6','#ffffff',rust=0,rough=.14),bev=.008)); o.append(extr('sl',[(-.020,.52),(.028,.52),(.028,.30),(-.020,.30)],.034,m_plain('#0e1214',.5),bev=0))
    group(o,(x,-.05,zz),(.12,.52-.98*mv-.06*math.sin(f*.8)*(1-mv),.15),.94)
def syringe(f): # 주사기 환영체: 큰 주사기가 꽂히고, 밀대가 눌리며 기억이 거꾸로 솟는다
    gl=m_glass('#cfeee4',.06,.92); st=m_steel('#2a3032','#8b989a','#e4eeec',rust=.1,rough=.25); rb=m_plain('#101214',.55); lq=m_plain('#2c5a26',.15,emit='#86c23c',es=.62); lq2=m_liquid('#0f1d0c','#33631d','#9fd04c',.08,emit='#7ab83c',es=.16); d=ei(ramp(f,7.4,10),2.2); hv=eo(ramp(f,1,5),2); z=.34*(1-d)-.10*d+.05*math.sin(f*.7)*(1-d); pr=eo(ramp(f,10,15),2); sh=.05*math.sin(f*2.8)*math.exp(-max(0,f-10)*.55)*(f>=10); fall=ei(ramp(f,18,23)); o=[]
    o.append(tube('nd',[(0,0,-.02),(0,0,.10),(0,0,.44)],[.004,.022,.024],st,10)); o.append(lathe('hub',[(.0,.42),(.05,.42),(.075,.50),(.09,.58),(.20,.62),(.215,.66)],st,24)); 
    o.append(lathe('brl',[(.215,.65),(.225,.70),(.225,1.42),(.215,1.44)],gl,32)); top=.70+.62*(1-pr)+.02; o.append(lathe('lq',[(.0,.665),(.195,.665),(.20,.70),(.20,top),(.0,top)],lq,28)); o.append(lathe('pl',[(.0,top),(.205,top),(.21,top+.03),(.21,top+.10),(.0,top+.10)],rb,28)); o.append(tube('rod',[(0,0,top+.08),(0,0,top+.55)],.045,st,12)); o.append(lathe('cap',[(.0,top+.53),(.19,top+.53),(.20,top+.56),(.19,top+.60),(.0,top+.60)],st,28)); o.append(lathe('fl',[(.20,1.42),(.34,1.42),(.35,1.445),(.34,1.47),(.20,1.47)],st,28))
    for i in range(6): q=prim('cube',rb,size=1,location=(math.sin(-.25)*.227,-.227*math.cos(.25),.76+.11*i)); q.scale=(.10 if i%2 else .16,.008,.012); q.rotation_euler=(0,0,-.25); o.append(q)
    group(o,(0,0,z-.5*fall),(.06,-.16*(1-d)-.08+sh,.0),1.02)
    if f>=9.8: b=eo(ramp(f,9.6,12.4),2.2)*(1-ei(ramp(f,14,20.5))); puddle(lq2,.30+.50*eo(ramp(f,9.8,15))*(1-.5*ramp(f,18,23)),.05,3,wob=.24); crown(lq2,.24+.032*(f-10),1.30*b,10,9,lean=.55,thick=.07,drops=8,dropv=(f-10)*.12,dropk=1.1*(1-ramp(f,14,19)))
def crownfall(f): # 오만의 폐허핵: 금 간 왕관이 떨어져 스스로 부서진다
    go=m_gold('#2a1a0a','#8a6422','#f0c868',.30); rd=m_plain('#6a0a14',.12,emit='#d12835',es=.25+.7*ramp(f,7,10)*(1-ramp(f,12,18)),spec=.9); st=m_stone('#151213','#3d3633','#7d736a'); d=ei(ramp(f,7.2,10),2.2); z=.98*(1-d)+.06+.05*math.sin(f*.6)*(1-d); t=max(0,(f-10.3)/16); r=random.Random(6); R=.62; n=7; sp=f*.10*(1-d); tilt=.24*(1-d)+.10
    for i in range(n):
        a0=6.283*i/n; a1=6.283*(i+1)/n; am=(a0+a1)/2; V=[];Fc=[]; m=10; q=[]
        for j in range(m+1):
            a=a0+.012+(a1-a0-.024)*j/m; u=1-abs(j/m*2-1); hh=.26+.62*u**1.7*(1 if i%2==0 else .74); fl=1+.14*u; ww=(.020*math.sin(i*5+j*2.1)) if j in (0,m) else 0
            for rr,zz in ((R,0+ww),(R*1.03,.10+ww),(R*fl*1.02,hh),(R*fl*.95,hh),(R*.93,.10+ww),(R*.92,0+ww)): V.append((math.cos(a)*rr,math.sin(a)*rr,zz))
        for j in range(m):
            for k in range(6): Fc.append((j*6+k,(j+1)*6+k,(j+1)*6+(k+1)%6,j*6+(k+1)%6))
        Fc+= [tuple(range(6))[::-1],tuple(range(m*6,m*6+6))]; o=[bevel(obj('c',V,Fc,go),.012,2)]
        tp=.26+.62*(1 if i%2==0 else .74); o.append(prim('sph',go,radius=.055,location=(math.cos(am)*R*1.13,math.sin(am)*R*1.13,tp+.04),segments=14,ring_count=10)); g=prim('sph',rd,radius=.075,location=(math.cos(am)*R*1.04,math.sin(am)*R*1.04,.30),segments=12,ring_count=8); g.scale=(1,1,1.3); o.append(g)
        for zz in (.05,.155): o.append(tube('bd',[(math.cos(a0+.02+(a1-a0-.04)*j/8)*R*1.035,math.sin(a0+.02+(a1-a0-.04)*j/8)*R*1.035,zz) for j in range(9)],.018,go,8))
        s=r.uniform(.28,.50); u=max(0,t-r.uniform(0,.06)); c=(math.cos(am)*R,math.sin(am)*R,.2); dx=math.cos(am)*s*(1-math.exp(-u*3)); dy=math.sin(am)*s*(1-math.exp(-u*3))*.8; dz=1.7*u*r.uniform(.6,1.1)-4.6*u*u; zz=z+.2+dz; lay=0
        if zz<.12: lay=min(1,(.12-zz)/.45); zz=.12
        g=group(o,tuple(-Vector(c))); p=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(p); g.parent=p; cx,cy=c[0]*math.cos(sp)-c[1]*math.sin(sp),c[0]*math.sin(sp)+c[1]*math.cos(sp); T=tilt if t<=0 else .10*(1-lay)
        if t<=0: cz_=zz+cy*math.sin(T); cy=cy*math.cos(T); zz=cz_
        put(p,(cx+dx,cy+dy,zz),(T+u*1.5*math.sin(am)+lay*.9*math.sin(am),-u*1.5*math.cos(am)-lay*.9*math.cos(am),sp+u*.8*(1 if i%2 else -1)))
    chunks(f,9.6,14,11,st,size=(.05,.13),speed=(1.0,2.6),up=(2.2,4.6))
def halo(f): # 웃는 가면: 웃는 얼굴 뒤 광륜의 칼날이 펼쳐졌다 깨진다
    go=m_gold('#2a1a0a','#8a6a2c','#f2d68a',.28); pc=m_pale('#8f8577','#d8cdb8','#f6efdf',.28); dk=m_plain('#0c070a',.5); em=m_emit('#ffd98a',2.6*ramp(f,7,10)*(1-ramp(f,12,18))+.2,'#4a3410'); rd=m_plain('#7a0f18',.2,emit='#d12835',es=.8); inn=eo(ramp(f,1,6),2); ext=.35*inn+.65*back(ramp(f,7.6,10.4),1.4); t=max(0,(f-16)/16); cz=1.16+.04*math.sin(f*.5); ro=f*.05+.55*ei(ramp(f,6,10),2)+.05*max(0,f-10); r=random.Random(5); n=14; o=[]; sc=.25+.75*inn
    for i in range(n): # 조각난 고리 + 칼날
        a=6.283*i/n+ro; g=[]; w=6.283/n*.96; P=[(math.sin(a+w*(j/6-.5))*.60,0,math.cos(a+w*(j/6-.5))*.60) for j in range(7)]; g.append(tube('rg',P,.052,go,10)); g.append(tube('ri',[(x*.86,y-.02,z*.86) for x,y,z in P],.020,em,8)); L=(.52 if i%2==0 else .32)*ext+.02
        b=extr('bl',[(-.055,.05),(-.075,L*.45),(0,L),(.075,L*.45),(.055,.05)],.045,go if i%2 else pc,bev=.010); b.rotation_euler=(0,a,0); b.location=(math.sin(a)*.60,0,math.cos(a)*.60); g.append(b); s=r.uniform(.7,1.3); x,z_=math.sin(a)*s*t*1.6,math.cos(a)*s*t*1.6-3.6*t*t; group(g,(x*.98,.12,max(-cz+.1,z_)+cz),(0,t*1.4*(1 if i%2 else -1),0),sc)
    # 웃는 가면
    V=[];Fc=[]; nu,nv=22,30
    for i in range(nu+1):
        th=math.pi/2*i/nu
        for j in range(nv): a=6.283*j/nv; x=math.sin(th)*math.cos(a)*.36; z_=math.sin(th)*math.sin(a)*(.46 if math.sin(a)>0 else .50); x*=1-.22*max(0,-math.sin(a))*math.sin(th); y=-math.cos(th)*.22-(.07*math.exp(-((x/.06)**2+((z_+.02)/.14)**2))); V.append((x,y,z_))
    for i in range(nu):
        for j in range(nv): Fc.append((i*nv+j,i*nv+(j+1)%nv,(i+1)*nv+(j+1)%nv,(i+1)*nv+j))
    m=obj('mask',V,Fc,pc); q=m.modifiers.new('so','SOLIDIFY'); q.thickness=.03; g=[m]; sy=lambda x,z:-(.22*math.sqrt(max(0,1-(x/.37)**2-(z/.48)**2))+.018)
    for s in (-1,1): P=[(s*.155+.10*u,0,.09+.055*(1-u*u)) for u in [k/6-1 for k in range(13)]]; g.append(tube('eye',[(x,sy(x,z),z) for x,_,z in P],[.004+.022*max(0,math.sin(math.pi*k/12))**.6 for k in range(13)],dk,8)); P=[(s*.155+.11*u,0,.235+.04*(1-u*u)) for u in [k/5-1 for k in range(11)]]; g.append(tube('br',[(x,sy(x,z),z) for x,_,z in P],[.003+.012*max(0,math.sin(math.pi*k/10))**.6 for k in range(11)],dk,8))
    P=[(.215*u,0,-.17-.105*(1-u*u)+.02) for u in [k/9-1 for k in range(19)]]; g.append(tube('sm',[(x,sy(x,z),z) for x,_,z in P],[.004+.034*max(0,math.sin(math.pi*k/18))**.8 for k in range(19)],dk,10)); P=[(.13,0,.04),(.135,0,-.05),(.125,0,-.15)]; g.append(tube('tear',[(x,sy(x,z)+.002,z) for x,_,z in P],[.010,.016,.022],rd,8))
    group(g,(0,-.05-.1*t,cz-2.2*t*t*1.2+.2*t),(.10*math.sin(f*.5)+t*1.2,.08*math.sin(f*.7)+.5*t,0),sc*1.06)
def snail(f): # 나태의 달팽이: 무거운 껍데기가 굴러와 주저앉고 점액이 퍼진다
    m=M('shell'); v=coords(m); n=nz(m,v,6,6,.6,.5); c=m.ramp(n,[(.3,hx('#1b161a')),(.52,hx('#5b4c52')),(.76,hx('#a99a92'))]); finish(m,c,.35,n,.6,dist=.04,spec=.6); sl=m_liquid('#17131c','#4b4259','#a79fb8',.07); go=m_emit('#b9a4e8',1.4*ramp(f,8,10)*(1-ramp(f,13,18))+.1,'#2c2440'); inn=eo(ramp(f,0,4),2); rl=ei(ramp(f,2,9.4),1.6); x=-.62*(1-rl); ang=-3.6*(1-rl); sq=1-.10*math.exp(-abs(f-10.4)*.7)*(f>=9.6); sink=ei(ramp(f,18,23)); P=[];Rr=[]; tu=3.1; N_=170
    for i in range(N_): t=i/(N_-1); a=t*tu*6.283; r=.055*math.exp(.128*a); P.append((math.cos(a)*r,.26*(1-t)**1.0*-1+.05,math.sin(a)*r)); Rr.append(r*.42+.006)
    k=.66/ (.055*math.exp(.128*tu*6.283)); P=[(x_*k,y,z*k) for x_,y,z in P]; Rr=[q*k for q in Rr]; o=[tube('sh',P,Rr,m,20,shape=lambda u,a:1+.05*abs(math.sin(u*150))**.6)]; o.append(tube('gl',[(x_*1.0,y-r*.93,z) for (x_,y,z),r in zip(P,Rr)][20:-4],[r*.10 for r in Rr][20:-4],go,6))
    group(o,(x+.02,.0,.80*sq-.9*sink),(.10,ang,.28),(1.04*inn+.001,1.04*inn+.001,1.04*inn*sq+.001)); puddle(sl,(.28+.16*rl+.52*eo(ramp(f,9.6,14)))*(1-.7*ramp(f,18,23)),.07,6,wob=.26)
    if f>=9.8: crown(sl,.52+.045*(f-10),.62*eo(ramp(f,9.6,11.6))*(1-ei(ramp(f,12.5,18))),11,4,lean=.6,thick=.07,drops=7,dropv=(f-10)*.10,dropk=1-ramp(f,13,17))
OBJ={k:globals()[k] for k in ('fissure','pillar','fluor','scalpel','syringe','crownfall','halo','snail')}

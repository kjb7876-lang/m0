# 사몽·역행·엔딩 보스 고유 스킬 입체 (1) : 근거 문장은 qa/r1647/README.md
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
mixh=lambda a,b,k:'#%02x%02x%02x'%tuple(int(round(int(a[i:i+2],16)*(1-k)+int(b[i:i+2],16)*k)) for i in (1,3,5))
NM=['#7a3ec0','#3a9484','#b8742a','#d0263a','#4666b4'] # 서로 다른 빛깔의 악몽(탁하게)
def shade(at,s,ang,f,k,mat,eye,mo): # 뿌리 속에 기생하던 검은 잔영: 길게 늘어난 머리, 벌어진 입, 앞으로 뻗은 가는 팔, 너덜너덜한 꼬리
    wv=lambda i,c:.05*math.sin(i*.55-f*1.1+c); o=[]
    hd=prim('sph',mat,radius=.115,location=(0,0,.30),segments=18,ring_count=12); hd.scale=(.80,.86,1.34); o.append(hd)
    for q in (-1,1): e=prim('sph',eye,radius=.020,location=(q*.040,-.094,.335),segments=8,ring_count=6); e.scale=(1.25,.5,.42); e.rotation_euler=(0,q*.55,0); o.append(e)
    n=20
    for c,(dx,L,r0) in enumerate(((0,1.05,.098),(-.075,.78,.060),(.075,.86,.060),(-.035,1.22,.045),(.04,1.12,.045))): # 어깨에서 갈라져 나부끼는 자락
        P=[Vector((dx*(1+1.7*i/n)+wv(i,c)*i/n*1.6,.02*c,.20-L*i/n)) for i in range(n)]; o.append(tube('tl',P,[max(.003,r0*(min(1,.45+i/5))*(1-(i/n)**1.5)) for i in range(n)],mat,9))
    for q in (-1,1): # 뒤로 끌리는 가는 팔
        A=spline([(q*.07,0,.13),(q*.19,-.05,-.02+.05*math.sin(f+q)),(q*.27,-.08,-.26),(q*(.30+.04*math.sin(f*.8)),-.06,-.52)],16); o.append(tube('ar',A,[.036*(1-.9*i/15) for i in range(16)],mat,8))
    g=group(o,(0,0,0),(0,0,0)); e=node(g); return put(e,at,(0,ang,0),s)
def rootcore(f): # P 코어 아래의 검은 뿌리: 굵은 가닥들이 꼬인 뿌리관. 가닥 사이로 여러 빛깔의 악몽이 지나가고, 닿는 순간 꼬임이 터져 풀리며 검은 잔영을 토한다
    bk=m_root('#030304','#100b0e','#2e262a','#564648'); so=m_soil('#0c0a09','#2a2320','#5a4c42') if 0 else m_soil(); g=eo(ramp(f,.2,8.4),2); op=eo(ramp(f,9.4,12.4),2.0); lim=ei(ramp(f,13.0,20.0),1.6); fall=ei(ramp(f,17.0,23)); sw=.06*math.sin(f*.8)*(f<10); n=60; NS=5
    C=spline([(-.50,.20,-.46),(-.44,.14,.30),(-.12,.02,1.02),(.22+sw,-.14,1.78)],n); m=max(7,int(n*g))
    for k in range(NS): # 꼬인 다섯 가닥
        P=[];R=[]
        for i in range(m):
            u=i/(n-1); T=(C[min(i+1,n-1)]-C[max(i-1,0)]).normalized(); N=(Vector((0,1,0))-T*T.y).normalized(); B=T.cross(N); an=u*7.4+k*math.tau/NS+.5+.9*ramp(f,3,9.4)*u; ro=.215*(1-.42*u)*min(1,(m-1-i)/7+.06)*(1+.10*math.sin(f*1.3+u*9)*(f<9.5)); w=max(0,(u-.16)/.84)**1.25; D=Vector((math.cos(k*math.tau/NS-.3),math.sin(k*math.tau/NS-.3)*.8,0)); d=N*math.cos(an)+B*math.sin(an)
            cu=math.sin(w*3.1+k)*.16*op; q=C[i]+d*ro*(1-.8*op*w)+D*((1.02+.12*(k%2))*op*w)+Vector((cu,0,.34*op*math.sin(w*3.0)-(.55*op+1.5*lim)*w**1.7)); q.z=max(q.z,.05-.6*fall) if u>.35 else q.z; P.append(q-Vector((0,0,1.2*fall))); ub=(f-3.6)/5.8; R.append(max(.009,(.142+.03*(k%2))*(1-u*.60)*(1+.55*math.exp(-((u-ub)/.10)**2)*(3.6<f<10))*(1+.10*math.sin(i*.7+k*2))*(1-.88*max(0,1-(m-1-i)/11)**1.3)))
        tube('st',P,R,bk,14,shape=lambda u,a,k=k:1+.11*math.sin(a*3+u*13+k)+.06*math.sin(a*7-u*19))
        for i in range(8+k,m-9,7): # 겉에 돋은 가시
            T=(P[i+1]-P[i-1]).normalized(); an=i*1.9+k; D=Vector((math.cos(an),math.sin(an)-.35,.25)); D=(D-T*D.dot(T)).normalized(); thorn(P[i]+D*R[i]*.8,D+T*.55,.16*(1-.5*i/n),R[i]*.36,bk)
    hot=min(1,g*1.3)*(1-ramp(f,13,19)) # 관 안을 스쳐 가는 빛깔들: 가는 빛줄기 다섯이 꼬여 올라간다
    for k in range(5):
        c=NM[k]; pu=.5+.5*math.sin(f*1.15-k*1.26); e=m_emit(c,(1.0+2.2*pu)*hot+.02,dim(c,.30)); Q=[]
        for i in range(0,m-4,2):
            u=i/(n-1); an=-u*11+k*1.2566+f*.35; w=max(0,(u-.25)/.75); D=Vector((math.cos(k*1.2566+.7),math.sin(k*1.2566+.7)*.7,0)); Q.append(C[i]+Vector((math.cos(an),math.sin(an)*.8,0))*.10*(1-.5*u)*(1-op*w)+D*(.80*op*w)+Vector((0,0,.55*op*math.sin(w*2.6)-1.5*lim*w-1.2*fall)))
        if len(Q)>3: tube('co',Q,[.052*(1-.72*i/len(Q))*(1-.55*op) for i in range(len(Q))],e,8)
    r=random.Random(9)
    for i in range(20): # 터진 속에서 흩어지는 빛 조각
        t=(f-9.6-r.uniform(0,1.4))/16; c=NM[i%5]; a=r.uniform(0,6.28); v=r.uniform(.9,2.4); z=.85+r.uniform(-.3,.6)+r.uniform(.4,2.0)*max(0,t)-2.3*t*t; s=r.uniform(.022,.050)*(1-ramp(f,14+r.random()*3,19))
        if t>0 and s>.008 and z>.02: q=prim('ico',m_emit(c,2.6,dim(c,.4)),subdivisions=1,radius=s,location=(math.cos(a)*v*t-.02,math.sin(a)*v*t*.6-.1,z)); q.scale=(.55,.55,2.0); q.rotation_euler=(t*8+i,t*5,i)
    dk=m_plain('#030203',.92,spec=.12); ey=m_emit('#e01020',2.6,'#5a0610'); mo=m_emit('#8a0c1a',1.0,'#2a0408')
    for i,(a,v,d) in enumerate(((-.90,1.0,0),(.80,1.1,.4),(-.10,1.22,.8),(1.45,.86,1.3),(-1.55,.84,1.6))): # 쏟아져 나오는 검은 잔영
        t=(f-9.6-d)/16
        if t<=0 or t>.58: continue
        k=min(1,t/.16); s=(.46+.34*k)*(1-ramp(t,.42,.58)); x=.04+math.sin(a)*(.18+v*1.75*t); z=.95+(.55+1.0*math.cos(a))*v*t*1.5-1.0*t*t
        if s>.08: shade((x,-.26-.5*t,z),s,a*.62,f+i*2,k,dk,ey,mo)
    for i in range(8): # 곁뿌리와 들린 흙
        a=i*.785+.2; L=(.45+.25*((i*3)%4)/3)*eo(ramp(f,1.0+i%3*.6,6.5)); b=Vector((-.44,.16,0)); fz=-.5*fall
        if L>.05: P2=spline([b+Vector((0,0,-.05+fz)),b+Vector((math.cos(a)*L*.5,math.sin(a)*L*.42,.17+fz)),b+Vector((math.cos(a)*L,math.sin(a)*L*.85,-.03+fz))],16); tube('sd',P2,[.070*(1-.7*j/15) for j in range(16)],bk,10)
        k=eo(ramp(f,1+i%3,5))*(1-fall); rock((-.44+math.cos(a)*.44,.12+math.sin(a)*.32,.02),(.09+.05*(i%3))*k+.001,so,i,rot=k,flat=.7)
    chunks(f,1.2,9,3,so,size=(.04,.10),speed=(.8,1.8),up=(1.6,3.2),src=.3,life=9)
def stitch(f): # S-01 봉합부인: 앞치마를 기운 천을 큰 바늘이 뚫고 나와 실을 조이면, 천이 오므라들어 웃는 입을 꿰맨 장미 다발이 된다
    CL=[m_pale(*c,.85) for c in (('#2e2620','#76644f','#ab9678'),('#22080b','#4e1219','#86303a'),('#1d1f1c','#454840','#73766a'),('#2a1c16','#5c4030','#8f6c54'))]; st=m_steel('#2c3036','#98a0a8','#f4f8fa',rust=.05,rough=.18); th=m_plain('#0b0607',.55,spec=.3); rd=m_emit('#c81a28',.35+2.2*ramp(f,9,10.4)*(1-ramp(f,13,18)),'#2c060a'); go=m_plain('#5a0c14',.6)
    sp=eo(ramp(f,.5,6),2); c=back(ramp(f,11.0,14.6),1.1)*(f>=11); fall=ei(ramp(f,18,23)); hitz=quake(f,.05); na,nr=88,17
    def pos(q,a): # q: 가운데 0 → 가장자리 1
        r0=1.0*sp*q*(1+.07*math.sin(a*3+1)+.035*math.sin(a*7)); z0=.022+.030*math.sin(a*5+q*7+f*.5)*q*sp+.10*math.exp(-((q*.9)/.18)**2)*ramp(f,9,10)*(1-ramp(f,10.4,12))+hitz*.6*math.sin(q*9-f)
        if q<.52: u=q/.52; r1=.56*math.sin(u*1.5708)**.8; z1=.02+.46*(1-math.cos(u*1.5708))
        elif q<.72: u=(q-.52)/.20; r1=.56-.41*u*u*(3-2*u); z1=.48+.30*u
        else: u=(q-.72)/.28; r1=.15+.46*u**.8; z1=.78+.30*math.sin(u*2.2)
        fo=1+(.05+.30*max(0,q-.45))*math.sin(a*11+q*3)+.10*max(0,q-.6)*math.sin(a*5); r1*=fo; z1+=.05*max(0,q-.7)*math.sin(a*6)*3
        k=cl(c,0,1.06); r=r0*(1-k)+r1*k; return r*math.cos(a),r*math.sin(a)*(.92+.08*k),z0*(1-k)+z1*k-1.05*fall
    if sp>.04:
        V=[(0,0,pos(0,0)[2])]+[pos(i/nr,j*math.tau/na) for i in range(1,nr+1) for j in range(na)]; Fc=[(0,1+j,1+(j+1)%na) for j in range(na)]+[(1+i*na+j,1+(i+1)*na+j,1+(i+1)*na+(j+1)%na,1+i*na+(j+1)%na) for i in range(nr-1) for j in range(na)]
        o=obj('cloth',V,Fc,CL[0]); [o.data.materials.append(x.m) for x in CL[1:]]
        for k,p in enumerate(o.data.polygons):
            i,j=(0,k) if k<na else ((k-na)//na+1,(k-na)%na); p.material_index=1 if i>=12 else ((j//11)*2+(i//4)*3+(j//22))%4
        q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.022; subsurf(o)
        for j in range(8): # 조각을 이은 거친 시침
            a=(j*11)*math.tau/na
            for i in range(3,nr-1,2): A=Vector(pos((i-.45)/nr,a-.030)); B=Vector(pos((i+.45)/nr,a+.030)); N=Vector((0,-.012,.030)); tube('s',[A+N*.3,(A+B)/2+N,B+N*.3],[.009,.013,.009],th,6)
        # 조임실: 가장자리 안쪽을 돌아 목을 조른다
        qn=.70; P=[Vector(pos(qn+.018*math.sin(j*1.57*2),j*math.tau/44))+Vector((0,0,.018+.024*(j%2)*(1-cl(c)))) for j in range(45)]; k=ramp(f,10,12)
        if k>.02: m=max(3,int(45*k)); tube('dr',P[:m],.017 if c<.5 else .026,rd,8)
    # 바늘
    def needle(g_at,rot):
        o=[tube('nd',[(0,0,0),(0,0,.12),(0,0,.55),(0,0,1.02),(0,0,1.16)],[.004,.036,.056,.060,.040],st,12)]; q=prim('tor',st,major_radius=.062,minor_radius=.026,location=(0,0,1.22)); q.scale=(.62,1,1.7); q.rotation_euler=(math.pi/2,0,0); o.append(q); g=group(o,(0,0,0),(0,0,0)); e=node(g); put(e,g_at,rot,1.12); return e
    d=ei(ramp(f,7.2,10),2.3); 
    if f<11.6:
        hv=eo(ramp(f,1,5),2); z=.60*(1-d)-.10*d-1.5*ei(ramp(f,10,11.6),1.2)+.05*math.sin(f*.9)*(f<7); x=-.20; e=needle((x-.24*(1-d),-.06,z),(-.05,-.34*(1-d)-.10,0)); 
        E=Vector((x-.24*(1-d),-.06,z))+Vector((math.sin(-.34*(1-d)-.10)*1.37,.06,1.37)); 
        if hv>.1 and E.z>.02: tube('t1',spline([E,E+Vector((-.08,.06,.07)),E+Vector((-.13,.10,-.32+.08*math.sin(f*.8))),(-.92+.05*math.sin(f*.6),.10,.50+.08*math.sin(f*.7+1)),(-.70,.16,.05)],30),.015,rd,8)
    else: # 옆으로 뚫고 나와 실을 끌어올린다
        u=eo(ramp(f,11.4,15.5),2); w=ei(ramp(f,14,21),1.4); x=.16+.12*u-.30*w; z=-1.15+1.75*u-1.7*w; ro=2.95-.42*u-.62*w; e=needle((x,-.14,z+1.20),(.10+w*.4,ro,0)); tip=Vector((x+math.sin(ro)*1.37,-.14-.0,z+1.20+math.cos(ro)*1.37)); 
        if f<19: A=Vector(pos(.70,-.5)); B=Vector((tip.x,tip.y,max(.03,tip.z))); tube('t2',spline([A,A+Vector((.12,-.05,.06)),(A+B)/2+Vector((0,-.03,-.16*(1-u)+.10*w)),B],20),.018,rd,8)
    if c>.55 and fall<.9: # 꿰맨 미소
        k=ramp(f,12.8,15); m=15; Q=[]
        for j in range(m): 
            u=j/(m-1)*2-1; a=-math.pi/2+u*.92*k; q=.405+.100*u*u; Q.append(Vector(pos(q,a))+Vector((0,-.035,0)))
        tube('sm',Q,.026,rd,8)
        for j in range(1,m,2): p=Q[j]; tube('sx',[p+Vector((-.014,-.010,.075)),p+Vector((0,-.034,0)),p+Vector((.014,-.010,-.075))],[.011,.016,.011],th,6)
    r=random.Random(7) # 시든 장미 꽃잎
    for i in range(22):
        t=(f-(10 if i<10 else 13.4)-r.uniform(0,.9))/16
        if t<=0: continue
        a=r.uniform(0,6.28); v=r.uniform(.7,1.9); zz,l=fall_at(.15 if i<10 else .85,r.uniform(1.2,2.7),t,3.4); s=r.uniform(.050,.085)*(1-ramp(f,18,22)); 
        if s<.012: continue
        q=prim('sph',go,radius=s,location=(math.cos(a)*(.12+v*min(t,.6)),math.sin(a)*(.12+v*min(t,.6))*.75-.05,max(.02,zz)),segments=10,ring_count=6); q.scale=(1,.8,.22); q.rotation_euler=(t*6*(1-l)+i,t*4*(1-l),i)
def loft(sec,mat,name,n=22,p=2.4): # 단면(x, 아래 z, 위 z, 반폭)을 이어 붙인 몸
    V=[];Fc=[]
    for x,z0,z1,w in sec:
        for j in range(n): a=math.tau*j/n; c,s=math.cos(a),math.sin(a); k=(abs(c)**p+abs(s)**p)**(-1/p); V.append((x,c*k*w,(z0+z1)/2+s*k*(z1-z0)/2))
    for i in range(len(sec)-1):
        for j in range(n): Fc.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    Fc+=[tuple(range(n-1,-1,-1)),tuple(range((len(sec)-1)*n,len(sec)*n))]; return subsurf(obj(name,V,Fc,mat))
def soleprint(at,yaw,s,mat,h=.016): # 구두 밑창 자국(앞창과 뒷굽)
    def pl(pts,z): n=len(pts); c=Vector((sum(p[0] for p in pts)/n,sum(p[1] for p in pts)/n)); V=[(c.x,c.y,z)]+[(x,y,z*.8) for x,y in pts]+[((x-c.x)*1.06+c.x,(y-c.y)*1.06+c.y,0) for x,y in pts]; return obj('pr',V,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+i,1+n+i,1+n+(i+1)%n,1+(i+1)%n) for i in range(n)],mat)
    W=lambda x:(.095+.135*math.sin(max(0,min(1,(x+.12)/.80))*2.55)**.8); X=[-.08+.74*i/15 for i in range(16)]; a=pl([(x,W(x)*(1 if i<15 else .3)) for i,x in enumerate(X)]+[(x,-W(x)*(1 if i<15 else .3)) for i,x in list(enumerate(X))[::-1]],h); b=pl([(-.44+.155*math.cos(t),.150*math.sin(t)) for t in [math.tau*i/18 for i in range(18)]]+[],h); return group([a,b],at,(0,0,yaw),s)
def patrol(f): # S-02·RA 순찰자: 구두가 내리밟고 비틀어 떨어지면, 아무도 없는 자리에 똑같은 자국이 하나 더 찍힌다. 열쇠 꾸러미가 절그럭거린다
    lt=m_plain('#0a090b',.30,spec=.55); lt.b.inputs['Coat Weight'].default_value=.25; cu=m_plain('#17181f',.9,spec=.15); so_=m_plain('#241812',.7); ir=m_steel('#1a1712','#7a6a48','#d8c490',rust=.2,rough=.28); wet=m_liquid('#0a0305','#4a0a12','#9a1a24',.10,'#c80a1c',.05+.75*ramp(f,9.6,11)*(1-ramp(f,14,21))); fl=m_stone('#1c1e1c','#4a4e4a','#868a82'); d=ei(ramp(f,7.0,10),2.4); hv=eo(ramp(f,.5,5),2); up=ei(ramp(f,12.0,17.5),1.7); tw=eo(ramp(f,10.6,12.6))*.34; lift=.70*(1-d)+1.35*up+.03*math.sin(f*.8)*(1-d); tilt=-.42*(1-d)+.50*ramp(f,11.8,14.5); sq=.05*math.exp(-abs(f-10.4)*1.2)*(f>=10); o=[]
    S=[(-.60,.10,.30,.02),(-.58,.08,.42,.10),(-.52,.07,.50,.150),(-.40,.07,.52,.170),(-.24,.07,.50,.165),(-.08,.065,.42,.160),(.10,.06,.335,.175),(.28,.06,.270,.205),(.44,.06,.235,.212),(.58,.065,.210,.185),(.68,.075,.180,.125),(.73,.09,.150,.05)]; o.append(loft(S,lt,'shoe'))
    W=[(-.60,.03),(-.55,.13),(-.42,.170),(-.24,.150),(-.06,.150),(.12,.180),(.30,.215),(.46,.224),(.60,.200),(.70,.140),(.755,.05)]; V=[(x,-w,0) for x,w in W]+[(x,w,0) for x,w in W[::-1]]; n=len(V); q=obj('sole',V,[tuple(range(n))],so_,False); u=q.modifiers.new('so','SOLIDIFY'); u.thickness=.055; u.offset=1; q.location=(0,0,.030); o.append(q); H=[(-.59,.05),(-.52,.14),(-.40,.168),(-.27,.155),(-.24,.10)]; V=[(x,-w,0) for x,w in H]+[(x,w,0) for x,w in H[::-1]]; q=obj('hl',V,[tuple(range(len(V)))],so_,False); u=q.modifiers.new('so','SOLIDIFY'); u.thickness=.085; u.offset=1; q.location=(0,0,-.045); o.append(q)
    o.append(tube('wl',[(x,w*.98,z) for x,w,z in ((.52,-.19,.150),(.40,-.205,.175),(.36,-.12,.262),(.355,0,.276),(.36,.12,.262),(.40,.205,.175),(.52,.19,.150))],.012,lt,8)) # 앞코 장식선
    for k in range(4): x=.02+.075*k; z=.395-.055*k; o.append(tube('lc',[(x-.02,-.10,z-.035),(x,0,z+.014),(x+.02,.10,z-.035)],[.012,.015,.012],m_plain('#050506',.6),8))
    pr=[(.170,.40),(.215,.44),(.222,.56),(.212,.78),(.226,1.02),(.236,1.30),(.240,1.62)]; t=lathe('tr',pr,cu,40); 
    for v in t.data.vertices: a=math.atan2(v.co.y,v.co.x); k=1+.09*math.sin(a*2+v.co.z*7)+.05*math.sin(a*5-v.co.z*13); v.co.x=v.co.x*k-.36; v.co.y*=k*.92
    subsurf(t); o.append(t); o.append(prim('cyl',cu,vertices=28,radius=.225,depth=.02,location=(-.36,0,1.60)))
    # 열쇠 꾸러미
    sw=.55*math.sin(f*1.15)*math.exp(-max(0,f-11)*.10)+quake(f,.5,2.2); K=[]; q=prim('tor',ir,major_radius=.105,minor_radius=.014,location=(0,0,-.10)); q.rotation_euler=(math.pi/2,0,.4); K.append(q)
    for k in range(4):
        a=(k-1.5)*.34+sw*.35*math.sin(k*1.7+f*.9); L=.24+.05*(k%2); D=Vector((math.sin(a),0,-math.cos(a))); A=Vector((0,-.012*k,-.20)); K.append(tube('ky',[A,A+D*L],[.013,.013],ir,8)); q=prim('tor',ir,major_radius=.034,minor_radius=.011,location=A+D*.0); q.rotation_euler=(math.pi/2,0,0); K.append(q); K.append(cube(ir,(.055,.016,.050),A+D*(L-.03)+Vector((.028,0,0)),(0,-a,0),bev=0))
    kg=group(K,(0,0,0),(0,0,0),1.5); e=node(kg); put(e,(-.36,-.235,1.02),(.10,sw,0)); o.append(e); o.append(tube('cn',[(-.36,-.225,1.30),(-.36,-.24,1.03)],.012,ir,8))
    p=piv(o,(-.35,0,0) if f<11.8 else (.62,0,0)); base=(-.35,0) if f<11.8 else (.62,0); put(p,(base[0]-.05,.06,lift-sq),(0,tilt,0),1); g=node(p); put(g,(.02,0,0),(0,0,-.52+tw*(1-up)),(.35+.65*hv)*(1-ramp(f,16,18.5)*.0)); 
    if f>17.6: g.scale=(.001,)*3
    k=ramp(f,9.7,10.3); 
    if k>.02: soleprint((.02,.06,.006),-.52+tw,1.02*(.6+.4*k),wet)
    k2=ramp(f,12.8,13.4) # 뒤따라 찍히는 똑같은 자국
    if k2>.02: soleprint((-.52,-.52,.006),-.40,.96*(.6+.4*k2),wet)
    r=random.Random(5); 
    for i in range(9): # 깨져 들린 바닥 널
        a=i*.698+.2; k=back(ramp(f,9.7,11.4),1.4)*(1-ei(ramp(f,17,22))); 
        if k>.02: c=(.3+.7*k)*(.8+.3*(i%3)/2); cube(fl,(.27*c,.22*c,.045),(math.cos(a)*(.76+.06*(i%2)),math.sin(a)*.58+.02,.02*k+.05*k*(i%2)),(-.50*math.sin(a)*k,-.50*math.cos(a)*k,a+.3),bev=.008)
    chunks(f,9.8,12,5,fl,size=(.03,.075),speed=(1.0,2.3),up=(1.6,3.4),src=.45); chunks(f,12.9,6,9,fl,size=(.025,.055),speed=(.7,1.5),up=(1.2,2.4),src=.30)
OBJ={k:globals()[k] for k in ('rootcore','stitch','patrol')}

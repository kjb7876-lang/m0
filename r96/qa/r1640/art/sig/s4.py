# 3부(u20x)·쉼터(last30x) 고유 스킬 입체
from kit import *
from s2 import lathe
from s3 import piv,fall_at
def cube(mat,size,loc=(0,0,0),rot=(0,0,0),bev=.02): q=prim('cube',mat,size=1,location=loc); q.scale=size; q.rotation_euler=rot; (bevel(q,bev,2) if bev else 0); return q
def drone(f): # 폭격 너머의 정찰 드론: 붉은 눈으로 자리를 찍고 침을 박는다
    ir=m_steel('#0e1112','#363d40','#8d989a',rust=.2,rough=.4); dk=m_plain('#0b0d0e',.5); em=m_emit('#ff3a3a',.8+4.5*ramp(f,5,9.5)*(1-ramp(f,11.5,15)),'#3a0608'); hv=eo(ramp(f,1,5),2); dv=ei(ramp(f,7.6,10),2.2); up=eo(ramp(f,11.5,17),2); z=1.38+.05*math.sin(f*1.3)-.72*dv+.55*up; ti=.10*math.sin(f*.9)*(1-dv)+.05*dv; o=[]
    b=prim('sph',ir,radius=.30,segments=26,ring_count=16); b.scale=(1.25,1,.55); o.append(b); o.append(lathe('rim',[(.30,-.05),(.42,-.03),(.43,.03),(.30,.06)],ir,30)); q=prim('sph',dk,radius=.17,segments=20,ring_count=12,location=(0,-.23,-.05)); o.append(q); q=prim('sph',em,radius=.10,segments=18,ring_count=12,location=(0,-.33,-.06)); o.append(q)
    for i in range(4):
        a=math.pi/4+i*math.pi/2; x,y=math.cos(a)*.78,math.sin(a)*.62; o.append(tube('arm',[(math.cos(a)*.26,math.sin(a)*.22,.02),(x*.7,y*.7,.09),(x,y,.08)],[.055,.045,.04],ir,10)); o.append(prim('cyl',ir,vertices=16,radius=.060,depth=.15,location=(x,y,.12)))
        for k in range(2): w=extr('bl',[(-.36,-.03),(-.32,.03),(0,.018),(.32,.03),(.36,-.03),(0,-.018)],.012,dk,bev=0); w.rotation_euler=(math.pi/2,0,f*2.1+i+k*math.pi/2); w.location=(x,y,.21); o.append(w)
    nl=.14+.62*eo(ramp(f,5.5,8.5),2)*(1-ramp(f,12.5,15)); o.append(tube('nd',[(0,0,-.14),(0,0,-.14-nl*.40),(0,0,-.14-nl*.62),(0,0,-.14-nl)],[.085,.075,.050,.003],ir,14)); q=prim('tor',em,major_radius=.082,minor_radius=.016,location=(0,0,-.14-nl*.40)); o.append(q); group(o,(0,0,z),(.10,ti,.30+.03*f),.92)
def press(f): # 진압 대열: 방패 둘이 양쪽에서 밀고 들어와 '쾅' 맞물린다
    ir=m_steel('#101416','#3f4a50','#a3b0b4',rust=.35,rough=.4); dk=m_plain('#0a0c0d',.5); ye=m_plain('#a8842a',.5); em=m_emit('#ff5a3a',2.6*ramp(f,9.2,10)*(1-ramp(f,11.5,15))+.04,'#3a0c08'); cl=ei(ramp(f,7.4,10),2.4); hv=eo(ramp(f,1,6),2); bk=.16*math.exp(-abs(f-11.2)*.8)*(f>10); fall=ei(ramp(f,18,23)); H=1.62
    for s in (-1,1):
        x=s*(.86-.66*cl+bk); o=[]; n=12; V=[];Fc=[]
        for i in range(n+1):
            a=(i/n-.5)*1.9; 
            for z in (0,.12,H-.16,H): w=.52*(1-(.10 if z in (0,H) else 0)); V.append((s*(.20-.20*math.cos(a)*1.0),math.sin(a)*w,z))
        for i in range(n):
            for j in range(3): Fc.append((i*4+j,(i+1)*4+j,(i+1)*4+j+1,i*4+j+1))
        b=obj('sh',V,Fc,ir); q=b.modifiers.new('so','SOLIDIFY'); q.thickness=.07; o.append(b); 
        o.append(cube(dk,(.06,.46,.16),(s*.045,0,H*.76),bev=.02)); 
        for z in (.42,.60): o.append(cube(ye if z<.5 else dk,(.05,.62,.10),(s*.045,0,z),bev=.01))
        for k in range(4): o.append(thorn((-s*.02,-.30+.2*k,.22+.0*k),(-s,0,0),.20,.042,ir)); o.append(thorn((-s*.02,-.30+.2*k,1.0),(-s,0,0),.20,.042,ir))
        group(o,(x,0,-1.8*(1-hv)-1.3*fall),(0,s*.10*(1-cl)+s*.05*math.sin(f*2.7)*math.exp(-max(0,f-10)*.5)*(f>=10),-.42*s*.9),.98)
    if 9<=f<=15:
        for i in range(5): a=i*1.257; tube('sp',[(0,-.1,.75),(math.cos(a)*.5*eo(ramp(f,9.2,12)),-.12,.75+math.sin(a)*.6*eo(ramp(f,9.2,12)))],[.03*(1-ramp(f,11,15))+.002,.002],em,6)
def gate(f): # 도시 0번지: 거대한 문이 몸을 일으켜 열리고, 안의 흰빛이 지운다
    ir=m_steel('#0d1012','#323b40','#8a989c',rust=.45,rough=.45); st=m_stone('#101314','#3a4244','#7d888a'); em=m_emit('#dff2f4',3.0*ramp(f,8.6,10)*(1-ramp(f,14.5,20))+.02,'#5a6a6e'); dk=m_plain('#050607',.9); up=.22*eo(ramp(f,1,6),2)+.78*eo(ramp(f,5.5,8.6),2.4); op=back(ramp(f,8.8,11),.9); fall=ei(ramp(f,18,23)); H=1.82; W=.62; o=[]
    for s in (-1,1): o.append(cube(st,(.22,.30,H+.10),(s*(W+.11),0,H/2),bev=.03)); o.append(cube(st,(.32,.40,.16),(s*(W+.11),0,.06),bev=.03))
    P=[(-W-.26,H-.02),(-W-.20,H+.12),(-.34,H+.20),(0,H+.34),(.34,H+.20),(W+.20,H+.12),(W+.26,H-.02)]; o.append(extr('ar',P,.34,st,bev=.03)); q=prim('sph',m_emit('#ff4a3a',1.2+2*ramp(f,6,10)*(1-ramp(f,13,18)),'#3a0808'),radius=.075,location=(0,-.18,H+.11),segments=16,ring_count=10); q.scale=(1.5,.6,.8); o.append(q)
    o.append(cube(em,(2*W,.03,H-.06),(0,.10,H/2-.03),bev=0))
    for s in (-1,1):
        g=[cube(ir,(W-.01,.075,H-.05),(-s*W/2,0,H/2-.03),bev=.015)]
        for z in (.34,.92,1.48): g.append(cube(ir,(W-.10,.10,.09),(-s*W/2,-.02,z),bev=.012)); g+= [prim('sph',ir,radius=.030,location=(-s*(W/2+dx),-.075,z),segments=10,ring_count=8) for dx in (-.20,0,.20)]
        g.append(lathe('kn',[(.0,-.03),(.055,-.03),(.055,.02),(.0,.03)],ir,14,at=(-s*(W-.09),-.10,.86))); p=group(g,(s*W,-.06,0),(0,0,s*1.75*op*-1*-1)); o.append(p)
    group(o,(0,.05,-(H+.5)*(1-up)-1.9*fall),(.03,.03*math.sin(f*2.6)*math.exp(-max(0,f-10)*.5)*(f>=10),.16),.94)
    for i in range(8): a=i*.785+.2; k=eo(ramp(f,2+i%3,8)); rock((math.cos(a)*.95,math.sin(a)*.42,.02),(.09+.04*(i%3))*k*(1-fall)+.001,m_soil(),i,rot=k,flat=.6)
def vortex(f): # 공허 기억흡입: 검은 구멍이 사진과 쪽지를 빨아들였다 뱉는다
    bk=m_plain('#030306',.12,spec=.9); rm=m_emit('#8f9ce8',2.4*(.3+.7*ramp(f,6,10))*(1-ramp(f,14,20))+.05,'#20244a'); pa=m_pale('#6e6656','#bcb096','#ece2c8',.8); ph=m_plain('#1c2230',.3,spec=.7); g=eo(ramp(f,1,9),2); bu=ramp(f,10,12); r=random.Random(4); R=(.16+.24*g)*(1+.35*eo(bu)*(1-ramp(f,12,20)))*(1-ramp(f,15,22)); cz=1.05
    if R>.02: prim('sph',bk,radius=R,location=(0,0,cz),segments=30,ring_count=20); q=prim('tor',rm,major_radius=R*1.25,minor_radius=.022,location=(0,0,cz)); q.rotation_euler=(1.15,.25,f*.3); q=prim('tor',rm,major_radius=R*1.55,minor_radius=.013,location=(0,0,cz)); q.rotation_euler=(1.35,-.35,-f*.24)
    for i in range(18):
        u=i/18; ph0=u*6.283*3; inn=eo(ramp(f,u*3,10+u*0),1.6); rr=1.12*(1-.72*inn)+.05; a=ph0+f*(.16+.30*inn); z=cz+(u-.5)*1.5*(1-.65*inn); 
        if f>10.2: t=(f-10.2)/16; sp=r.uniform(1.0,1.9); rr=rr+sp*(1-math.exp(-t*3))*.55; z,l=fall_at(z,r.uniform(.2,1.0),t*.8,g=2.2)
        else: r.uniform(0,1); r.uniform(0,1)
        s=.17*(.35+.65*min(1,rr/.5))*(1-ramp(f,18+u*3,21+u*2)); 
        if s<.015 or f<u*3: continue
        n=5; V=[];Fc=[]
        for k in range(n+1): x=(k/n-.5)*2; V+=[(x*s*.8,.05*s*math.sin(k*1.4+i+f*.5)*2,-s),(x*s*.8,.05*s*math.sin(k*1.4+i+f*.5)*2,s)]
        for k in range(n): Fc.append((2*k,2*k+2,2*k+3,2*k+1))
        q=obj('pg',V,Fc,pa); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.012; put(q,(math.cos(a)*rr,math.sin(a)*rr*.8,z),(.5*math.sin(f*.5+i),.6*math.sin(f*.4+i*2),a+1.57)); 
        if i%3==0: c=cube(ph,(s*1.2,.03,s*1.1),(0,-.012,s*.18),bev=0); c.parent=q
def dogtag(f): # 호출부호 검열: 이름 새긴 인식표 위로 검은 쇠막대가 찍혀 글자를 지운다
    st=m_steel('#2a2f31','#7f8a8c','#dfe8e6',rust=.15,rough=.28); dk=m_steel('#050607','#16191b','#454d50',rust=.1,rough=.35); ink=m_plain('#1a1e20',.6); em=m_emit('#ff5030',3.0*ramp(f,9.4,10.2)*(1-ramp(f,12,17))+.03,'#3a0c06'); hv=eo(ramp(f,1,5),2); d=ei(ramp(f,7.6,10),2.4); fall=ei(ramp(f,18,23)); sh=.05*math.sin(f*2.9)*math.exp(-max(0,f-10)*.5)*(f>=10); o=[]
    def tag(x,z,rot,s=1.0):
        W,H=.44,.74; P=[(W*math.cos(a)*(1),(H-W)*(1 if math.sin(a)>0 else -1)+W*math.sin(a)) for a in [6.283*k/40 for k in range(40)]]; g=[extr('tg',P,.055,st,bev=.012)]; rim=tube('rm',[(a,-.03,b) for a,b in P]+[(P[0][0],-.03,P[0][1])],.022,st,8); g.append(rim); h=prim('cyl',m_plain('#050505',.9),vertices=16,radius=.055,depth=.08,location=(0,0,H-.14)); h.rotation_euler=(math.pi/2,0,0); g.append(h)
        for k in range(5): l=(.24,.29,.20,.27,.16)[k]; g.append(cube(ink,(l*2,.018,.052),(-.02*(k%2),-.034,.28-.17*k),bev=0))
        return group(g,(x,0,z),(0,rot,0),s)
    a=tag(.16,.92,.20,.92); a.location=(.20,.16,.92); b=tag(-.10,.86,-.08+sh,1.0)
    for i in range(26): t=i/25; q=prim('sph',st,radius=.030,location=(-.05+.32*math.sin(t*3.0)-.10*t,-.0+.05*t,1.50+.46*math.sin(t*3.14)),segments=10,ring_count=8); o.append(q)
    group([a,b]+o,(0,0,.10*math.sin(f*.6)*(1-d)-2.0*(1-1)-1.3*fall),(0,0,-.12),.98)
    z=(1.85-1.0*d); ba=[cube(dk,(1.42,.20,.24),(0,0,0),bev=.03),cube(em,(1.30,.03,.05),(0,-.11,-.09),bev=0)]; 
    for s in (-1,1): ba.append(cube(dk,(.12,.26,.32),(s*.70,0,0),bev=.03))
    if f>=3: group(ba,(-.04,-.16,z*1.0+.02-1.3*fall),(0,-.16+sh,-.12),.98)
    else: [bpy.data.objects.remove(q,do_unlink=True) for q in ba]
def scroll(f): # 삭제 목록: 목록 두루마리가 풀려 솟고 붉은 줄이 그어지며 찢긴다
    pa=m_pale('#6e6656','#c4b898','#efe6cc',.8); ink=m_plain('#1c1814',.7); rd=m_emit('#e02a30',2.2*ramp(f,8.5,10)*(1-ramp(f,14,19))+.35,'#5a0a10'); ro=m_steel('#0f1112','#3a4043','#969fa0',rust=.2); g=eo(ramp(f,1,8.5),2); t=max(0,(f-11.2)/16); fall=ei(ramp(f,19,23)); W=.50; H=1.86*g; n=36; r=random.Random(3); cut=(.42,.68); parts=[(0,cut[0]),(cut[0],cut[1]),(cut[1],1.0)]
    for pi,(a,b) in enumerate(parts):
        V=[];Fc=[]; m=max(2,int(n*(b-a))); sg=(0,-1,1)[pi]
        for i in range(m+1):
            u=a+(b-a)*i/m; z=.12+H*u; y=.10*math.sin(u*5+f*.45)*(.3+.7*u); jag=.030*(1 if i%2 else -1)*(t>0)*((i in (0,m)) and 1 or 0)
            for s in (-1,1): V.append((s*W,y,z+jag*s))
        for i in range(m): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
        q=obj('pp',V,Fc,pa); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.014; o=[q]
        for k in range(int(a*13)+1,int(b*13)): u=k/13; 
        for k in range(13):
            u=(k+.6)/13
            if not a<=u<b or H*u<.05: continue
            y=.10*math.sin(u*5+f*.45)*(.3+.7*u)-.016; l=(.62,.74,.50,.68)[k%4]; o.append(cube(ink,(l,.006,.036),(-.08+.03*(k%3),y,.12+H*u),bev=0))
            c=ramp(f,7.2+k*.22,8.6+k*.22); 
            if c>0 and k%2==0: o.append(cube(rd,(.86*c,.010,.050),(-.43+.43*c,y-.012,.125+H*u),(0,.03*math.sin(k),0),bev=0))
        c=(0,0,.12+H*(a+b)/2); p=piv(o,c); zz,l=fall_at(c[2],.9*(pi>0),t*(pi>0)*.75,g=1.9,floor=.14); put(p,(sg*1.0*(1-math.exp(-t*2.2))*.62,-.05*pi,zz),(t*1.3*sg+l*1.2,t*2.2*sg*(1-l),t*.8*sg))
    q=prim('cyl',ro,vertices=24,radius=.13,depth=1.18,location=(0,0,.12-.5*fall)); q.rotation_euler=(0,math.pi/2,0); 
    for s in (-1,1): q=prim('cyl',ro,vertices=20,radius=.07,depth=.16,location=(s*.66,0,.12-.5*fall)); q.rotation_euler=(0,math.pi/2,0); prim('sph',ro,radius=.085,location=(s*.76,0,.12-.5*fall),segments=14,ring_count=10)
def cables(f): # 중앙이주 코어: 굵은 전선 촉수가 솟아 내리친다
    ca=m_plain('#0c1113',.38,spec=.6); ir=m_steel('#14191b','#4a5458','#a8b4b4',rust=.2); em=m_emit('#48e0c0',3.2*ramp(f,6,10)*(1-ramp(f,13,19))+.12,'#0a3a34'); up=eo(ramp(f,1.5,7.5),2); dn=ei(ramp(f,7.8,10),2.2); fall=ei(ramp(f,17.5,23)); S=[(-1,.95,0),(1,1.05,.4),(-1,.55,.9),(1,.62,1.3),(.15,1.15,.2)]
    for i,(s,R,dl) in enumerate(S):
        u=eo(ramp(f,1.5+dl,7.5+dl*.3),2); d=ei(ramp(f,7.8+dl*.3,10+dl*.2),2.2); w=.05*math.sin(f*.7+i*2)*(1-d); h=(1.9 if i==4 else 1.5-.15*i)*u; y=(.10,-.05,-.35,-.40,.25)[i]
        C0=[(s*.10,y*.4,-.2),(s*.16,y*.6,h*.45),(s*(.36+w),y*.8,h*.92),(s*(.62+w),y,h*.90),(s*(.74+w),y,h*.62)]; C1=[(s*.10,y*.4,-.2),(s*.18,y*.6,h*.36),(s*R*.48,y*.8,h*.60),(s*R*.86,y,h*.32),(s*R*1.06,y-.05,.03)]
        C=[tuple(a+(b-a)*d for a,b in zip(p,q)) for p,q in zip(C0,C1)]; C=[(x,yy,z-.9*fall*min(1,z+.3)) for x,yy,z in C]
        if u<.05: continue
        P=spline(C,54); rr=.085 if i<2 or i==4 else .062; tube('cb',P,[rr*(1-.25*k/53) for k in range(54)],ca,14,shape=lambda uu,a:1+.09*(math.sin(uu*120)>0)); 
        for k in (14,30,44): v=P[k]; q=prim('sph',ir,radius=rr*1.35,location=v,segments=14,ring_count=10); q.scale=(1,1,.6)
        a,b=P[-4],P[-1]; dd=(b-a).normalized(); tube('pl',[b-dd*.02,b+dd*.12],[rr*1.4,rr*1.1],ir,12); prim('sph',em,radius=rr*.95,location=b+dd*.13,segments=12,ring_count=8)
        for sg in (-1,1): n=Vector((-dd.z,0,dd.x))*sg*rr*.6; tube('pn',[b+dd*.12+n,b+dd*.27+n],[.018,.012],ir,6)
    q=prim('sph',ir,radius=.24*eo(ramp(f,0,4))*(1-fall)+.001,location=(0,0,.02),segments=22,ring_count=14); q.scale=(1.3,1.1,.7); prim('sph',em,radius=.10*eo(ramp(f,0,4))*(1-fall)+.001,location=(0,-.25,.09),segments=14,ring_count=10)
def club(f): # 고블린 추장: 가시 박힌 통나무 곤봉이 땅을 찍어 울린다
    wd=m_root(hi='#6a5038',tip='#8a7050'); bo=m_pale('#5a4c38','#b8a684','#eadfc4',.5); rp=m_pale('#2a1c10','#6a4a2c','#a88454',.8); ir=m_steel('#141210','#4a4038','#a89a88',rust=.7,rough=.5); so=m_soil('#100c08','#3a2c20','#6a5440'); hv=eo(ramp(f,1,5),2); d=ei(ramp(f,7.2,10),2.4); fall=ei(ramp(f,18,23)); an=.95*(1-d)-.0+.05*math.sin(f*2.6)*math.exp(-max(0,f-10)*.5)*(f>=10)-.0; o=[]
    P=[(-1.35,0,.16),(-.9,0,.15),(-.3,.0,.17),(.2,0,.20),(.62,0,.24),(.86,0,.23)]; q=tube('lg',spline(P,40),[.085+.02*math.sin(i) if i<14 else .085+.26*min(1,(i-13)/12)**1.2 for i in range(40)],wd,18); displace(q,.05,5,3); o.append(q)
    for i in range(3): o.append(prim('tor',rp,major_radius=.105,minor_radius=.030,location=(-1.02+.075*i,0,.155))); o[-1].rotation_euler=(0,math.pi/2,0)
    for i,(x,a) in enumerate([(.30,-1.5),(.55,-1.2),(.72,-2.2),(.42,-2.6),(.62,-.5),(.30,.2),(.72,.3),(.48,1.2),(.70,1.8)]): r=.30; o.append(thorn((x,-math.cos(a)*r*.8*-1*-1,.22+math.sin(a)*r*.8),(0.15,-math.cos(a),math.sin(a)),.24,.055,bo if i%2 else ir))
    o.append(prim('tor',ir,major_radius=.27,minor_radius=.045,location=(.16,0,.20))); o[-1].rotation_euler=(0,math.pi/2,0)
    for q in o: pass
    p=piv(o,(-1.2,0,.12)); put(p,(-.78,.05,.30-.16*d+.30*(1-hv)-.9*fall),(0,-an,-.28),.92)
    if f>=9.4:
        for i in range(9): a=i*.698; k=eo(ramp(f,9.4,12))*(1-ei(ramp(f,17,22))); R=.38+.16*(i%2); q=rock((.42+math.cos(a)*R*(.8+.4*k),math.sin(a)*R*.75,.02+.12*k),.15*k+.001,so,i,rot=k*.7,flat=.8)
        chunks(f,9.5,16,7,so,size=(.05,.13),speed=(1.0,2.4),up=(2.6,5.0),src=.5)
def sixblades(f): # 여섯 형상: 검은 날개를 단 대검 한 자루가 비스듬히 내리꽂혀 땅을 가르고, 깃이 떨어진다(한 자리에 한 자루, 바깥 고리에 여섯 자루)
    st=m_steel('#0a0c12','#2e3546','#a6b3cf',rust=.04,rough=.24); go=m_gold('#1c1610','#5e4e30','#b8a068',.35); em=m_emit('#8fb0ff',3.0*ramp(f,7.5,10)*(1-ramp(f,12,18))+.25,'#141c3a'); fe=m_chitin('#030306','#0d0e16','#343a52',.38); so=m_stone('#0c0d10','#2b2b2f','#57554f'); hv=eo(ramp(f,1,6),2); fall=ei(ramp(f,18,23)); d=ei(ramp(f,7.6,10),2.4); sh=.05*math.sin(f*2.8)*math.exp(-max(0,f-10)*.7)*(f>=10); op=.55+.45*eo(ramp(f,3,8),2)-.35*d
    o=[extr('bl',[(-.125,1.02),(-.135,.36),(-.05,.02),(0,-.10),(.05,.02),(.135,.36),(.125,1.02)],.070,st,bev=.026),extr('fu',[(-.022,.98),(-.018,.34),(0,.16),(.018,.34),(.022,.98)],.082,em,bev=0),extr('gd',[(-.20,1.02),(-.24,1.13),(0,1.17),(.24,1.13),(.20,1.02),(0,.98)],.12,go,bev=.022),tube('hn',[(0,0,1.12),(0,0,1.50)],.042,m_plain('#15100e',.6),12),prim('sph',go,radius=.072,location=(0,0,1.55),segments=16,ring_count=10)]
    for sg in (-1,1): # 날개 모양 코등이: 깃 다섯 장이 겹친다
        for i in range(5):
            L=.78-.10*i; a=(1.02-.34*i)*op+.10; ca,sa=math.cos(a),math.sin(a); P=[(0,-.045),(L*.45,-.075),(L*.82,-.050),(L,.012),(L*.80,.050),(L*.40,.050),(0,.040)]
            o.append(extr('w%d'%i,[(sg*(.16+x*ca-z*sa),1.07+x*sa+z*ca) for x,z in (P if sg>0 else P[::-1])],.030,fe,bev=.012)); o[-1].location=(0,-.052*(4-i)+.10,0)
    g=group(o,(0,0,-.20),(0,0,0),1.06); e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); g.parent=e
    put(e,(.30*(1-d),.05,.46*(1-d)+.02-1.35*fall),(0,.34-.14*d+sh,.30),.35+.65*hv)
    if f>=9.4:
        k=eo(ramp(f,9.4,12))*(1-ei(ramp(f,17,22)))
        for i in range(8): a=i*.785+.2; R=.30+.14*(i%2); q=rock((math.cos(a)*R*(.8+.5*k),math.sin(a)*R*.8,.02+.10*k),.13*k+.001,so,i+3,rot=k*.6,flat=.8)
        chunks(f,9.5,12,11,so,size=(.04,.11),speed=(1.0,2.2),up=(2.4,4.6),src=.4)
def eye(f): # 불면귀: 감기지 않는 눈이 떠서 노려보고, 눈꺼풀이 검은 안개로 흩어진다
    wh=M('sc'); v=coords(wh); n=nz(wh,v,3.5,7,.65,1.2); c=wh.ramp(n,[(.36,hx('#7a1a1e')),(.47,hx('#c9bfae')),(.70,hx('#efe9dc'))]); wh.link(c,wh.b.inputs['Base Color']); wh.b.inputs['Roughness'].default_value=.16; wh.b.inputs['Coat Weight'].default_value=.5; ir_=m_emit('#c8d8e8',.7+1.6*ramp(f,7,10)*(1-ramp(f,13,18)),'#5a6c7c'); pu=m_plain('#020203',.08,spec=.9); li=m_chitin('#060609','#191a22','#4a4c5e',.45); op=eo(ramp(f,2,8),2); wide=back(ramp(f,8.4,10.4),1.6); cl=ramp(f,17,22); O=(.16+.60*op+.34*wide)*(1-ei(cl)*.9); R=.52; cz=1.02+.04*math.sin(f*.6); s=eo(ramp(f,0,4),2)
    o=[prim('sph',wh,radius=R,segments=36,ring_count=24)]; lk=(.16*math.sin(f*1.7) if f<8 else 0); q=prim('sph',ir_,radius=.235,segments=30,ring_count=18,location=(lk*.6,-R*.80,0)); q.scale=(1,.50,1); o.append(q); pr=.135-.075*wide; q=prim('sph',pu,radius=pr,segments=24,ring_count=16,location=(lk*.66,-R*.80-.098,0)); q.scale=(1,.35,1); o.append(q)
    for sg in (-1,1): # 눈꺼풀
        V=[];Fc=[]; nu,nv=14,34; top=math.pi*.5*(1-O)*1.0
        for i in range(nu+1):
            b=math.pi*(.98-0)*i/nu*.5
            for j in range(nv+1): th=math.pi*(j/nv); el=b*(1-.0)+ (O*.92)*math.sin(th)**.7*(1-i/nu); x=-math.cos(th)*R*1.06*math.cos(el*0+0); y=-math.sin(th)*math.cos(el)*R*1.10; z=sg*math.sin(el)*R*1.12*math.sin(th)**.55; V.append((x,y,z))
        for i in range(nu):
            for j in range(nv): Fc.append((i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j))
        q=obj('ld',V,Fc,li); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.05; o.append(q)
        for k in range(9): # 속눈썹 같은 가시
            th=math.pi*(.14+.72*k/8); el=O*.92*math.sin(th)**.7; at=Vector((-math.cos(th)*R*1.08,-math.sin(th)*math.cos(el)*R*1.12,sg*math.sin(el)*R*1.14*math.sin(th)**.55)); o.append(thorn(at,(at.x*.9,at.y*.7,at.z*.6+sg*.35),.24+.05*(k%2),.028,li))
    for k in range(4): # 흘러내리는 검은 눈물
        a=(k-1.5)*.17; L=(.30+.16*(k%2))*eo(ramp(f,6+k*.5,12+k)); 
        if L>.03: o.append(tube('tr',[(a,-R*.90,-R*.42),(a*1.05,-R*.98,-R*.42-L*.5),(a*1.05,-R*.98,-R*.42-L)],[.030,.022,.036],pu,8))
    group(o,(0,0,cz),(.05,0,.10*math.sin(f*.4)),s*1.04)
OBJ={k:globals()[k] for k in ('drone','press','gate','vortex','dogtag','scroll','cables','club','sixblades','eye')}

# 보스가 없는 역행 두 에피소드의 물건: 눈밭의 침대(R-02), 이음매 명령문(R-09)
import sys; sys.path.insert(0,'/tmp/r1640/art'); sys.path.insert(0,'/tmp/r1640/sig')
from cutc import *
def sickbed(p): # 눈밭의 병원 침대: 베개 위에 해바라기 한 송이, 바퀴 차축마다 붉은 교정선이 감겨 꿈쩍하지 않는다
    before=set(bpy.data.objects); en=m_steel('#2c3634','#8fa09a','#d6e0da',rust=.30,rough=.36); mt=m_plain('#b9bfb6',.75); sh=m_paper('#8d948c','#cdd2c8','#f0f2ea'); rb=m_plain('#0d0d0f',.5); hub=m_steel(rust=.2); rs=m_plain('#a8142a',.42,spec=.5); em=m_em('#ff2a3c',.45+.75*S(p),'#a81a2c')
    L,W,z0=.92,.40,.52
    for x,h in ((-L,1.34),(L,1.02)): # 머리판·발판
        tube('f',spline([(x,-W,.17),(x,-W,h-.16),(x,-W+.12,h),(x,W-.12,h),(x,W,h-.16),(x,W,.17)],60),[.036]*60,en,14); tube('f',[(x,-W,.60),(x,W,.60)],[.024,.024],en,10)
        for y in (-.20,0,.20): tube('b',[(x,y,.60),(x,y,h)],[.017,.017],en,10)
    for y in (-W,W): tube('r',[(-L,y,z0-.06),(L,y,z0-.06)],[.034,.034],en,12)
    m=cube(mt,(1.72,.74,.17),(0,0,z0+.06),bev=.06)
    # 시트: 앞쪽으로 흘러내린 천
    nx,ny=60,26; V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny; x=-.40+u*1.24; w=.024*math.sin(u*19+1)*max(0,v-.55)*2.2
            if v<.62: a=v/.62; V.append((x,.38-a*.835,z0+.165+.010*math.sin(u*9+a*5)))
            else: a=(v-.62)/.38; V.append((x,-.455-.022*math.sin(math.pi*min(1,a*1.5))-w,z0+.165-a*(.34+.03*math.sin(u*8+2))))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj('st',V,F,sh); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.016
    pl=prim('sph',sh,radius=.30,location=(-.64,0,z0+.21),segments=36,ring_count=20); pl.scale=(.70,1.08,.34)
    # 해바라기 한 송이
    ye=m_plain('#e0a41c',.55); yd=m_plain('#a8660e',.6); dk=m_plain('#1a0f08',.85); c=Vector((-.60,-.10,z0+.37)); fl=[]; n=Vector((.18,-.66,.72)).normalized()
    for k,(cnt,R,mm) in enumerate(((16,.235,yd),(14,.205,ye))):
        for i in range(cnt):
            a=T2*i/cnt+k*.22; b=prim('sph',mm,radius=.10,location=(math.cos(a)*(R-.03),math.sin(a)*(R-.03),.018+k*.022),segments=14,ring_count=8); b.scale=(.92,.34,.12); b.rotation_euler=(0,-.25-.12*k-.06*S(p),a); fl.append(b)
    d=prim('sph',dk,radius=.135,location=(0,0,.035),segments=28,ring_count=14); d.scale=(1,1,.42); fl.append(d); tr=tor(m_plain('#5a3410',.8),.120,.016,(0,0,.052),seg=36); fl.append(tr)
    q=n.to_track_quat('Z','Y').to_euler(); group(fl,c,(q.x,q.y,q.z))
    # 바퀴와 붉은 교정선
    r=random.Random(5)
    for x in (-L,L):
        for y in (-W,W):
            cy(rb,.098,.062,(x,y,.100),'y',28,.018); cy(hub,.045,.082,(x,y,.100),'y',20,.008); tube('k',[(x,y,.19),(x,y,.30)],[.044,.040],hub,12)
            if y>0: continue
            P=[]
            for i in range(150): t=i/149; a=t*T2*7; R=.066+.010*math.sin(t*19); P.append(Vector((x+math.cos(a)*R,y-.030-.085*t,.100+math.sin(a)*R)))
            tube('t',P,[.016]*150,em,8)
            P=[Vector((x+.060*math.cos(i*.42),y+.060*math.sin(i*.42),.21+.26*i/79)) for i in range(80)]; tube('t',P,[.014]*80,rs,8)
    for k in range(3): # 두 앞바퀴를 잇는 줄
        c=spline([(-L+.05,-W-.10,.10+.02*k),(-.34,-W-.10-.02*k,.055+.055*k),(.30,-W-.09,.075+.045*k+.012*math.sin(p*T2+k)),(L-.05,-W-.10,.10+.02*k)],60); tube('t',c,[.018]*60,(em,rs,rs)[k],8)
    knot([rs,rs,em],(.0,-W-.13,.13),.12,.019)
    e=bpy.data.objects.new('turn',None); bpy.context.scene.collection.objects.link(e); [setattr(o,'parent',e) for o in list(bpy.data.objects) if o not in before and o is not e and o.parent is None]; e.rotation_euler=(0,0,math.radians(24))
def bookcity(p): # 이음매 명령문: 펼친 팝업북처럼 맞붙은 두 도시. 가운데 이음매를 검은 활자로 빽빽한 띠가 꿰매고 있다
    cv=m_plain('#1c1216',.5,spec=.4); pg=m_paper('#83765c','#c2b38e','#e8dcbc'); a1=m_paper('#30383c','#5f6c70','#98a6a6'); a2=m_paper('#4a2e26','#8a5a46','#c49a7c'); b1=m_paper('#22282c','#46525a','#7a8890'); b2=m_paper('#38221e','#6c4438','#a47660'); dk=m_plain('#0c0b0e',.9); wn=m_em('#ffc870',1.1+.5*S(p),'#7a4c14'); ik=m_plain('#08070a',.55); sm=m_paper('#a09070','#dccfa8','#f6edd0'); em=m_em('#ff3038',1.0+1.4*S(p),'#b01420'); rs=m_plain('#a8142a',.42,spec=.5)
    cube(cv,(2.02,1.02,.05),(0,.02,.03),bev=.02)
    for s in (-1,1): o=cube(pg,(.96,.94,.045),(s*.49,.02,.082),(0,s*-.045,0),bev=.012)
    def facade(mat,x,y,w,h,cols,rows,lit,rz=0,roof=0,tower=0): # 종이 판 한 장: 뒤로 살짝 접힌 건물 앞면
        g=[cube(mat,(w,.045,h),(0,0,h/2),bev=.006)]; 
        if roof: g.append(extr('rf',[(-w/2-.03,h-.005),(w/2+.03,h-.005),(w/2*.72,h+roof),(-w/2*.72,h+roof)],.055,mat))
        if tower: g+= [cube(mat,(w*.30,.050,tower),(0,0,h+tower/2-.01),bev=.006),extr('tp',[(-w*.19,h+tower-.02),(w*.19,h+tower-.02),(0,h+tower+.17)],.055,mat)]
        cw=w/(cols+.6)
        for i in range(cols):
            for j in range(rows):
                X=(i-(cols-1)/2)*cw; Z=.17+(h-.26)*(j+.35)/rows; g.append(cube(wn if (i*3+j*5+lit)%4==0 else dk,(cw*.52,.02,(h-.26)/rows*.58),(X,-.026,Z),bev=.004))
        return group(g,(x,y,.10),(0,0,rz))
    facade(b1,-.62,.36,.62,1.16,3,5,1,.10,tower=.0,roof=.10); facade(b2,.60,.36,.66,1.02,4,4,2,-.10,roof=.13)
    facade(a1,-.52,.06,.74,.74,4,3,0,.10,tower=.26); facade(a2,.56,.06,.70,.62,3,2,3,-.10,roof=.16)
    # 가운데 이음매: 활자 띠
    z1=1.50; W=.30; nx,ny=8,60; V=[];F=[]; fy=lambda z:-.30+.42*min(1,z/.55)**.8*.62+.012*math.sin(z*9)
    for j in range(ny+1):
        z=.10+(z1-.10)*j/ny
        for i in range(nx+1): u=i/nx-.5; e=.014*math.sin(z*31+i*2) if i in (0,nx) else 0; V.append((u*W+e,fy(z)-.030*math.cos(u*math.pi),z))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj('sm',V,F,sm); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.020
    r=random.Random(12)
    CON={'m':((0,.5,1,0),(0,-.5,1,0),(-.5,0,0,1),(.5,0,0,1)),'d':((0,.5,1,0),(0,-.5,1,0),(-.5,0,0,1)),'g':((0,.5,1,0),(.5,0,0,1)),'n':((0,-.5,1,0),(-.5,0,0,1)),'l':((0,.5,1,0),(0,0,1,0),(0,-.5,1,0),(.5,.25,0,.5),(-.5,-.25,0,.5))}
    for j in range(10): # 활자: 한글 꼴의 네모난 글자 덩이 두 줄(읽히는 낱말은 없다)
        z=.20+j*.130
        for s in (-1,1):
            x=s*.066; y=fy(z)-.034; c=CON['mdgnl'[r.randrange(5)]]; side=r.random()<.6; w,h,dx,dz=(.046,.074,-.018,0) if side else (.070,.036,0,.024); t=.0135
            for (u,v,a,b) in c: cube(ik,(w*a+t,.022,h*b+t),(x+dx+u*w,y,z+dz+v*h),bev=.002)
            if side: cube(ik,(t,.022,.098),(x+.030,y,z),bev=.002); cube(ik,(.018,.022,t),(x+.030+r.choice((-1,1))*.010,y,z+.004),bev=.002)
            else: cube(ik,(.094,.022,t),(x,y,z-.040),bev=.002); cube(ik,(t,.022,.020),(x,y,z-.026),bev=.002)
    for j in range(5): # 양쪽 도시를 꿰맨 붉은 실
        z=.30+j*.25; y=fy(z)-.05; m=em if j%2==0 else rs
        for s in (-1,1): tube('x',spline([(-.215*s,y+.05,z-.055),(0,y-.030,z),(.215*s,y+.05,z+.055)],16),[.014]*16,m,8)
OBJ={'sickbed':(sickbed,2.7,(0,0,.58)),'bookcity':(bookcity,2.6,(0,0,.74))}

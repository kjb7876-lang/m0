# R1647 스토리 보스 그림 다시 1: 부딪힌 뒤에도 물건이 계속 움직이고 부서진다
from brk import *
from s2 import lathe
from s3 import piv
from s4 import cube
from s5 import node,quake
import s4,s5,s6,s7
def eye2(f): # 불면귀: 감기지 않는 눈이 노려보다 핏발이 서고, 눈동자가 이리저리 튀다가 도자기처럼 깨지며 검은 눈물이 터진다
    wh=M('sc'); v=coords(wh); n=nz(wh,v,3.5,7,.65,1.2); c=wh.ramp(n,[(.36,hx('#7a1a1e')),(.47,hx('#c9bfae')),(.70,hx('#efe9dc'))]); wh.link(c,wh.b.inputs['Base Color']); wh.b.inputs['Roughness'].default_value=.16; wh.b.inputs['Coat Weight'].default_value=.5
    ir_=m_emit('#c8d8e8',.7+1.6*ramp(f,7,10)*(1-ramp(f,13,18)),'#5a6c7c'); pu=m_plain('#020203',.08,spec=.9); li=m_chitin('#060609','#191a22','#4a4c5e',.45); vn=m_plain('#6a0c14',.3,emit='#a01420',es=.5); bk=m_liquid('#020204','#0c0d15','#40445e',.05); inn=m_plain('#1a1014',.5)
    op=eo(ramp(f,2,8),2); wide=back(ramp(f,8.4,10.4),1.6); O=.16+.60*op+.34*wide+.10*ramp(f,10.4,11.6); R=.52; cz=1.02+.04*math.sin(f*.6)+.03*math.sin(f*5.1)*(f>=10)*(f<13); s=eo(ramp(f,0,4),2)
    lk=.16*math.sin(f*1.7) if f<8 else {10:0,11:.19,12:-.19}.get(f,.05); lz={11:.05,12:-.06}.get(f,0)
    o=[prim('sph',wh,radius=R,segments=36,ring_count=24)]; q=prim('sph',ir_,radius=.235,segments=30,ring_count=18,location=(lk*.75,-R*.80,lz)); q.scale=(1,.50,1); o.append(q); pr=.135-.080*wide; q=prim('sph',pu,radius=pr,segments=24,ring_count=16,location=(lk*.80,-R*.80-.098,lz)); q.scale=(1,.35,1); o.append(q)
    g=ramp(f,8.2,11.6)
    if g>0: # 가장자리에서 눈동자 쪽으로 뻗는 핏발
        r=random.Random(5)
        for i in range(13):
            a=i*.483+r.uniform(-.12,.12); m=max(3,int(22*g*r.uniform(.75,1))); P=[]
            for j in range(m): u=j/21; po=1.30-.78*u; b=a+.16*math.sin(u*9+i)+.07*math.sin(u*23+i*2); k=R*1.006; P.append((k*math.sin(po)*math.cos(b),-k*math.cos(po),k*math.sin(po)*math.sin(b)))
            if abs(math.sin(a))<.92: o.append(tube('vn',P,[.017*(1-.85*j/m)+.002 for j in range(m)],vn,6))
    L=[]
    for sg in (-1,1):
        V=[];Fc=[]; nu,nv=14,34
        for i in range(nu+1):
            b=math.pi*.98*i/nu*.5
            for j in range(nv+1): th=math.pi*(j/nv); el=b+(O*.92)*math.sin(th)**.7*(1-i/nu); V.append((-math.cos(th)*R*1.06,-math.sin(th)*math.cos(el)*R*1.10,sg*math.sin(el)*R*1.12*math.sin(th)**.55))
        for i in range(nu):
            for j in range(nv): Fc.append((i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j))
        q=obj('ld',V,Fc,li); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.05; e=[q]
        for k in range(9): th=math.pi*(.14+.72*k/8); el=O*.92*math.sin(th)**.7; at=Vector((-math.cos(th)*R*1.08,-math.sin(th)*math.cos(el)*R*1.12,sg*math.sin(el)*R*1.14*math.sin(th)**.55)); e.append(thorn(at,(at.x*.9,at.y*.7,at.z*.6+sg*.35),.24+.05*(k%2),.028,li))
        L.append(e)
    tr=[]
    for k in range(4): # 흘러내리는 검은 눈물
        a=(k-1.5)*.17; l=(.30+.16*(k%2))*eo(ramp(f,6+k*.5,11.5+k*.4)); 
        if l>.03: tr.append(tube('tr',[(a,-R*.90,-R*.42),(a*1.05,-R*.98,-R*.42-l*.5),(a*1.05,-R*.98,-R*.42-l)],[.030,.022,.036],pu,8))
    t=T(f,12); P=(0,0,cz); rot=(.05,0,.10*math.sin(f*.4)); s*=1.04
    if t<=0: group(o+L[0]+L[1]+tr,P,rot,s)
    else:
        for x in tr: bpy.data.objects.remove(x,do_unlink=True)
        p=cut([group(o,P,rot,s)],22,4,inn,c=(0,-.5,cz),near=.4,jag=.10); throw(p,t,7,c=(0,.15,cz-.15),out=1.95,up=(.6,4.0),spin=7,g=17)
        a=whole([group(L[1],P,rot,s)]); fly(a,t,(.35,.25,3.0),(-4.2,.9,.4),rest=.16,lay=(-2.6,.3,.5)); b=whole([group(L[0],P,rot,s)]); fly(b,t,(-.30,-.55,.5),(2.6,-.6,.3),rest=.16,lay=(1.5,-.2,.3))
    if f>=6: puddle(bk,(.10*ramp(f,6,11.5)+.62*eo(ramp(f,11.8,15),2))*(1-.6*ramp(f,18,23))+.01,.05,3,wob=.30)
    if f>=12: crown(bk,.22+.085*(f-12),.92*eo(ramp(f,11.6,13.4))*(1-ei(ramp(f,14.5,19))),10,5,lean=.80,thick=.07,drops=9,dropv=(f-12)*.14,dropk=1-ramp(f,15,19))
def gate2(f): # 도시 0번지: 거대한 문이 열리며 문짝이 뜯겨 날아가고, 안의 흰빛이 문틀까지 빨아들여 지운다
    if f<10: return s4.gate(f)
    ir=m_steel('#0d1012','#323b40','#8a989c',rust=.45,rough=.45); st=m_stone('#101314','#3a4244','#7d888a'); em=m_emit('#dff2f4',3.4,'#5a6a6e'); inn=m_stone('#181a1c','#4c5456','#97a2a4'); H=1.82; W=.62; F=[]
    for s in (-1,1): F.append(cube(st,(.22,.30,H+.10),(s*(W+.11),0,H/2),bev=.03)); F.append(cube(st,(.32,.40,.16),(s*(W+.11),0,.06),bev=.03))
    P=[(-W-.26,H-.02),(-W-.20,H+.12),(-.34,H+.20),(0,H+.34),(.34,H+.20),(W+.20,H+.12),(W+.26,H-.02)]; F.append(extr('ar',P,.34,st,bev=.03)); q=prim('sph',m_emit('#ff4a3a',3*(1-ramp(f,12,15)),'#3a0808'),radius=.075,location=(0,-.18,H+.11),segments=16,ring_count=10); q.scale=(1.5,.6,.8); F.append(q)
    G=dict(loc=(0,.05,0),rot=(.03,0,.16),s=.94); op=back(ramp(f,8.8,11),.9)
    k=1+.10*math.sin(min(1,ramp(f,10,12))*math.pi/2); wx=k*(1-ei(ramp(f,12.5,17.2),1.7)); hz=1-ei(ramp(f,16.6,18.4),2)
    if wx>.02 and hz>.02: pl=cube(em,(2*W*wx,.03,(H-.06)*hz),(0,.10,H/2-.03),bev=0); group([pl],**G)
    for s in (-1,1):
        g=[cube(ir,(W-.01,.075,H-.05),(-s*W/2,0,H/2-.03),bev=.015)]
        for z in (.34,.92,1.48): g.append(cube(ir,(W-.10,.10,.09),(-s*W/2,-.02,z),bev=.012)); g+=[prim('sph',ir,radius=.030,location=(-s*(W/2+dx),-.075,z),segments=10,ring_count=8) for dx in (-.20,0,.20)]
        g.append(lathe('kn',[(.0,-.03),(.055,-.03),(.055,.02),(.0,.03)],ir,14,at=(-s*(W-.09),-.10,.86))); p=group(g,(s*W,-.06,0),(0,0,s*1.75*op)); t=T(f,10.6)
        if t<=0: group([p],**G)
        else: # 문짝은 경첩에서 뜯겨 바깥으로 튕겼다가, 되돌아 흰빛 속으로 빨려 든다
            e,ce,sz=whole([group([p],**G)]); u=ramp(f,10.6,16.6+.5*(s>0)); k=ei(ramp(f,13.2,16.6+.5*(s>0)),1.7); w=math.sin(math.pi*min(1,u*1.25))**.8 if u<.8 else 0; C=Vector((0,.10,.92)); q=ce.lerp(C,k)+Vector((s*.26*w,-.34*w,.10*w)); e.location=q; e.rotation_euler=Euler((.45*w+1.3*k,s*(.20*w+1.0*k),s*(.6*w+1.1*k))); z=max(.001,1-k**1.4); e.scale=(z,z,z)
    fr=group(F,**G)
    if f>=12: # 문틀은 위에서부터 조각나 흰빛 속으로 빨려 든다
        C=Vector((0,.12,.92))
        for i,(e,ce,sz) in enumerate(cut([fr],20,6,inn,jag=.12)):
            dl=(1.9-ce.z)*1.15+.5*(i%3)*.4; u=ei(ramp(f,11.4+dl,15.4+dl),1.6); a=1.9*u*(1 if ce.x>0 else -1); d=ce-C; r=1-u; x=d.x*math.cos(a)-d.z*math.sin(a); z=d.x*math.sin(a)+d.z*math.cos(a); lift=.20*math.sin(math.pi*min(1,u*1.4)); e.location=C+Vector((x*r,d.y*r-.55*math.sin(math.pi*u),z*r+lift)); e.rotation_euler=Euler((u*3+i*u,u*2.2,u*(i%5-2))); q=max(.001,1-u**1.5); e.scale=(q,q,q)
    for i in range(8): a=i*.785+.2; rock((math.cos(a)*.95,math.sin(a)*.42,.02),(.09+.04*(i%3))*(1-ramp(f,18,23))+.001,m_soil(),i,rot=1,flat=.6)
def sundial2(f): # 검은 해시계: 그림자가 도는 자리마다 가시가 차례로 솟아 판이 들리고 갈라지며, 바늘판이 쓰러진다
    st=m_stone('#0b0c10','#2e3038','#74767f'); em=m_emit('#a86aff',.5+3*ramp(f,6.5,10)*(1-ramp(f,13,18)),'#200c3a'); bk=m_chitin('#0a0414','#2c1256','#7c4ac8',.40); inn=m_stone('#14121a','#443c54','#8c80a4'); up=eo(ramp(f,1,5.5),2); gn=eo(ramp(f,3,7),2); fall=ei(ramp(f,18,23)); o=[lathe('d',[(0,0),(.90,0),(.94,.06),(.90,.13),(.80,.15),(0,.15)],st,64)]
    for i in range(12): a=i*math.pi/6; L=.16 if i%3==0 else .10; o.append(cube(em,(L,.030,.014),(math.cos(a)*(.76-L/2),math.sin(a)*(.76-L/2),.152),(0,0,a),bev=0))
    q=prim('tor',st,major_radius=.80,minor_radius=.026,location=(0,0,.15),major_segments=64,minor_segments=8); o.append(q)
    G=[(-.42,.14),(.40,.14),(.36,.40),(.30,1.22),(.18,1.16),(-.02,.66),(-.26,.30)]; g=[extr('gn',G,.10,st,bev=.018),extr('ge',[(-.24,.33),(0,.70),(.185,1.12),(.205,1.10),(.03,.66),(-.20,.31)],.115,em,bev=0)]
    for q in g: q.location=(0,0,-1.25*(1-gn))
    loc=(0,.06,-.35*(1-up)-1.0*fall); rot=(quake(f,.03),0,.55); S0=9.3; W=lambda a:S0+((a-.55)%6.283)/6.283*3.6 # 그림자가 지나간 자리부터 솟는다
    if f<10.4: group(o+g,loc,rot,1.0)
    else:
        for i,(e,ce,sz) in enumerate(cut([group(o,loc,rot,1.0)],13,8,inn,jag=.10)):
            a=math.atan2(ce.y-.06,ce.x); r=math.hypot(ce.x,ce.y-.06); k=back(ramp(f,W(a)+.6,W(a)+2.6),1.6)*min(1,r*1.8); d=ei(ramp(f,15.5,20)); e.location=ce+Vector((math.cos(a)*.17*k,math.sin(a)*.15*k,.26*k*(1-d)-.05*d)); e.rotation_euler=Euler((math.sin(a)*-.72*k*(1-.6*d),math.cos(a)*.72*k*(1-.6*d),.25*k*(i%3-1)))
        t=T(f,11.6); b=whole([group(g,loc,rot,1.0)]); fly(b,t,(.95,-.25,1.5),(-.6,3.4,.5),rest=.14,lay=(-1.35,1.1,.5))
    a0=.55+f*.62 if f<10 else 6.75+(f-10)*1.5
    if 3<f<13: # 도는 그림자
        P=[(0,0,.0),(math.cos(a0-.13)*.78,math.sin(a0-.13)*.78,0),(math.cos(a0+.13)*.78,math.sin(a0+.13)*.78,0)]; q=obj('sh',P,[(0,1,2)],m_plain('#000000',.9)); q.location=(0,.06,.170)
    for i in range(14):
        a=.55+i*math.tau/14; r=.60+.13*(i%2); w=W(a); k=back(ramp(f,w,w+1.5),1.5)*(1-ei(ramp(f,w+4.6,w+8.5)))
        if k>.02: thorn((math.cos(a)*r,math.sin(a)*r*.96+.06,-.02),(math.cos(a)*.34,math.sin(a)*.30,1),(.92+.32*(i%3))*k,.095,bk)
    chunks(f,10.2,16,5,inn,size=(.03,.08),speed=(1.2,2.8),up=(2.2,4.6),src=.7)
OBJ=dict(eye2=eye2,gate2=gate2,sundial2=sundial2)

# R2700 일반 몹 고유 투사체 물건. 원점 가운데, 앞 = +x, 카메라는 -y 쪽 위에서 본다. u = 0..1 한 바퀴
from kit import *
from cut12 import m_paper,m_porcelain,m_goo,lathe,m_hornd
from cutb import m_wood,m_flesh,cy
from cutf import m_thread
from lib import *
from kit import tube,extr,rock,thorn,group,put
pi=math.pi
def scene(res,sm,scale=2.3):
    reset(res,sm,seed=1); camera(scale,(0,0,0),24); rig(k=430,r=420,fill=60)
def ro(objs,u,ax='x',base=(0,0,0),turns=1,s=1,loc=(0,0,0)): # 축 하나로 구르기 + 처음 기울기
    from mathutils import Matrix
    q=Matrix.Rotation(u*2*pi*turns,4,ax.upper())@Euler(base).to_matrix().to_4x4(); e=group(objs,loc,(0,0,0),s); e.rotation_euler=q.to_euler(); return e
def sph(m,r,at=(0,0,0),s=(1,1,1),n=40): o=prim('sph',m,segments=n,ring_count=n//2,radius=r,location=at); o.scale=s; [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def ink(c='#0a080b',m='#1c171e',h='#4a4148'): return m_chitin(c,m,h,.42)
BLK=lambda:m_plain('#030304',.5,spec=.2)
def m_print(a='#6a614e',b='#b3a88c',c='#dcd3ba',k=11.0,dens=.5,ink_='#0c0a0c'): # 활자 줄이 찍힌 종이
    m=M('print'); v=coords(m); n=nz(m,v,4,7,.6); w=m.node('ShaderNodeTexWave',wave_type='BANDS',bands_direction='Z'); w.inputs['Scale'].default_value=k/3.0; w.inputs['Distortion'].default_value=.5; m.link(v,w.inputs[0]); q=coords(m,(26,3,k*1.05)); g=nz(m,q,1.0,2,.5)
    t=m.math('MULTIPLY',m.ramp(w.outputs[0],[(.60,(0,0,0)),(.70,(1,1,1))]),m.ramp(g,[(dens-.06,(0,0,0)),(dens,(1,1,1))])); c0=m.ramp(n,[(.3,hx(a)),(.5,hx(b)),(.72,hx(c))]); return finish(m,m.mix(m.math('MULTIPLY',t,.88),c0,hx(ink_)),.85,nz(m,v,20,5,.6),.25,dist=.02,spec=.15)
def m_crack(a='#0b0808',b='#2c2220',c='#6a5650',g='#ff5a1c',es=5.0,sc=3.0,w=.05): # 갈라진 틈으로 속불이 비치는 돌
    m=M('crack'); v=coords(m); n=nz(m,v,5,8,.62,.3); r=vor(m,m.mix(.12,v,m.node('ShaderNodeTexNoise').outputs[1]),sc,'DISTANCE_TO_EDGE'); k=m.ramp(r,[(0,(1,1,1)),(w,(0,0,0))]); finish(m,m.ramp(n,[(.3,hx(a)),(.52,hx(b)),(.76,hx(c))]),.8,n,.7,dist=.05,spec=.2); emit_add(m,k,hx(g),es); return m
def m_shard(a,b,c,g=None,es=.0): m=m_chitin(a,b,c,.14); m.b.inputs['Coat Weight'].default_value=.6; (m.b.inputs['Emission Color'].__setattr__('default_value',(*hx(g),1)),m.b.inputs['Emission Strength'].__setattr__('default_value',es)) if g else 0; return m
def zz(L,a,n,ph=0,y=0): return [(x0,y+a*.6*math.cos(i*1.1+ph),a*math.sin(i*1.3+ph)) for i,x0 in enumerate([L[0]+(L[1]-L[0])*k/(n-1) for k in range(n)])]
# --- 앞을 보고 나는 것(구르며 난다)
def thornrose(u):
    v=m_wood('#0d1009','#28301c','#5f6a3f'); t=m_horn(); p=m_flesh('#0e0205','#5a0716','#a81e34'); o=[tube('s',spline([(-1,0,.12),(-.4,0,-.05),(.2,0,.06),(.62,0,0)],40),[.045]*38+[.05,.06],v,12)]
    for i in range(7): a=i*2.4; x=-.85+i*.21; o.append(thorn((x,math.cos(a)*.03,math.sin(a)*.03),(-.35,math.cos(a),math.sin(a)),.24,.045,t))
    for i in range(13): # 찢긴 꽃잎이 앞으로 모여 창끝이 된다
        a=i*2.4; r=.13+.014*i; k=.80-.035*i; q=tube('pt',spline([(.52,math.cos(a)*r*.4,math.sin(a)*r*.4),(.72,math.cos(a)*r*1.3,math.sin(a)*r*1.3),(.74+k*.40,math.cos(a+.5)*r*(1.5-.09*i),math.sin(a+.5)*r*(1.5-.09*i))],14),[.05+.095*math.sin(pi*min(1,j/12+.08)) for j in range(13)]+[.004],p,10,shape=lambda w,b:1-.55*abs(math.sin(b))); o.append(q)
    return ro(o,u)
def syringe(u):
    g=m_glass('#b8c6b4',.05,.8); s=m_steel('#22262a','#767f82','#d4dad6',.2,.3); lq=m_liquid('#1a0508','#5a0d16','#b03a40',.1,'#6a1018',.4); b=ink()
    o=[cy(g,.20,.95,ax='x',bev=.02),cy(lq,.165,.62,(.13,0,0),'x'),cy(b,.17,.09,(-.22,0,0),'x'),cy(s,.035,.62,(-.62,0,0),'x',16),cy(s,.17,.05,(-.92,0,0),'x'),cy(s,.27,.05,(-.49,0,0),'x'),cy(s,.09,.16,(.55,0,0),'x'),tube('n',[(.6,0,0),(1.0,0,0),(1.12,0,0)],[.028,.022,.003],s,10)]
    for i in range(5): o.append(cy(b,.203,.012,(-.1+i*.12,0,0),'x',36,0))
    return ro(o,u,base=(0,0,0))
def rootspear(u):
    w=m_wood('#0b0705','#2e2118','#75604a'); o=[tube('r%d'%k,spline([(-1.0,.10*math.cos(k*2.1),.12*math.sin(k*2.1)),(-.4,.10*math.cos(k*2.1+1.6),.10*math.sin(k*2.1+1.6)),(.3,.06*math.cos(k*2.1+3),.06*math.sin(k*2.1+3)),(1.05,0,0)],44),[.085*(1-j/46)+.012 for j in range(44)],w,12) for k in range(3)]
    for i in range(8): a=i*2.2; x=-.8+i*.19; o.append(tube('b',spline([(x,0,0),(x-.10,math.cos(a)*.17,math.sin(a)*.17),(x-.30,math.cos(a)*.26,math.sin(a)*.26)],12),[.05*(1-j/12)+.004 for j in range(12)],w,8))
    for q in o: displace(q,.02,7,1)
    return ro(o,u)
def harpoon(u):
    s=m_steel('#08090b','#2c2f33','#80868a',.45,.42); d=ink(); g=m_emit('#7a2f9a',2.2,'#2a1038'); o=[tube('h',[(-1.1,0,0),(.45,0,0)],[.04,.05],s,12,shape=lambda w,a:1+.14*math.sin(a*2+w*60)),tube('t',[(.42,0,0),(.55,0,0),(1.12,0,0)],[.05,.135,.004],s,4)]
    for k in range(4): a=k*pi/2+.4; o.append(tube('b',spline([(.62,math.cos(a)*.08,math.sin(a)*.08),(.42,math.cos(a)*.22,math.sin(a)*.22),(.18,math.cos(a)*.30,math.sin(a)*.30)],12),[.045*(1-j/12)+.004 for j in range(12)],s,6))
    for i in range(5): o.append(cy(g,.062,.02,(-.35+i*.13,0,0),'x',18,0))
    for i in range(4):
        t=prim('tor',d,major_radius=.075,minor_radius=.022,location=(-1.02-.0*i+.13*i,0,-.10-.03*math.sin(i))); t.rotation_euler=(i*pi/2,0,0); o.append(t)
    return ro(o,u)
def crystal(u):
    A=[m_shard('#140c22','#4a3570','#b8a0e0','#5a38a0',.30),m_shard('#0a0712','#2c2044','#8a78b4')]; o=[]; r=random.Random(3)
    for i in range(11):
        a=i*2.4; k=1 if i==0 else r.uniform(.34,.72); y,z=(0,0) if i==0 else (math.cos(a)*.15,math.sin(a)*.15); w=.5+.4*k; q=tube('c',[(-.80*k,y*.4,z*.4),(-.15,y,z),(.45*k,y*1.7,z*1.7),(1.08*k,y*2.5,z*2.5)],[.04,.17*w,.145*w,.003],A[i%2],6)
        for p in q.data.polygons: p.use_smooth=False
        bevel(q,.008,1); o.append(q)
    return ro(o,u)
def lipstick(u):
    g=m_gold('#2a1608','#8a6326','#e6c272',.28); b=ink(); r=m_liquid('#2a0206','#8a0c1a','#d03040',.12); o=[cy(b,.21,.5,(-.62,0,0),'x'),cy(g,.215,.06,(-.40,0,0),'x'),cy(g,.18,.36,(-.18,0,0),'x'),cy(b,.215,.03,(-.80,0,0),'x')]
    t=tube('l',[(-.02,0,0),(.45,0,0),(.62,0,0),(.78,0,0),(.92,0,0),(1.0,0,0)],[.15,.15,.145,.12,.075,.02],r,28); o.append(t)
    for i in range(5): a=i*1.3; o.append(sph(r,.03+.012*(i%3),(-.02-.1*i,math.cos(a+u*6)*.24,math.sin(a+u*6)*.24),(2.2,1,1),12))
    return ro(o,u)
def feather(u):
    b=m_wood('#080506','#241a1c','#5a4a48',k=(3,3,14)); h=m_emit('#d8601c',5,'#3a1206'); o=[tube('q',spline([(-1.05,0,.05),(0,0,.10),(1.05,0,0)],30),[.035*(1-j/34) for j in range(30)],h,10)]
    r=random.Random(5)
    for sd in (-1,1):
        for i in range(26):
            x=-.62+i*.062; L=(.33 if sd>0 else .24)*math.sin(pi*(i+3)/30)**.6*r.uniform(.8,1.08); z=.08-.1*abs(x)
            if r.random()<.10: continue
            o.append(tube('b',spline([(x,0,z),(x-.10,.03*sd,z+sd*L*.6),(x-.27,.05*math.sin(i),z+sd*L)],8),[.030,.036,.034,.030,.024,.017,.010,.003],b,6))
    return ro(o,0,base=(.45*math.sin(u*2*pi),0,0))
def rocket(u):
    s=m_steel('#1a1c1e','#5a6062','#b8bdb6',.5,.42); r=m_plain('#7a1d18',.45); f=m_emit('#ffb060',9,'#ff8030'); o=[cy(s,.19,.85,(-.1,0,0),'x'),tube('n',[(.32,0,0),(.48,0,0),(.66,0,0),(.82,0,0)],[.19,.17,.11,.01],r,28),cy(ink(),.196,.05,(.24,0,0),'x'),cy(ink(),.12,.10,(-.56,0,0),'x'),sph(f,.10,(-.64,0,0),(1.5,1,1))]
    for k in range(4): a=k*pi/2+.5; q=extr('f',[(-.60,.16),(-.25,.16),(-.42,.40),(-.70,.42)],.03,s); q.rotation_euler=(a,0,0); o.append(q)
    for i in range(6): a=i*1.05; o.append(sph(s,.018,(.1,math.cos(a)*.19,math.sin(a)*.19),n=10))
    return ro(o,u)
def clockhand(u):
    s=m_steel('#0b1016','#33485c','#9fc0d2',.12,.3); g=m_emit('#5fc8ff',3.2,'#0d3048'); L=[(-1.0,0),(-.86,.10),(-.72,.02),(-.40,.035),(-.18,.17),(.05,.05),(.32,.045),(.46,.17),(.62,.06),(1.12,0),(.62,-.06),(.46,-.17),(.32,-.045),(.05,-.05),(-.18,-.17),(-.40,-.035),(-.72,-.02),(-.86,-.10)]; o=[extr('h',L,.06,s,bev=.016)]
    t=prim('tor',s,major_radius=.19,minor_radius=.035,location=(-.18,0,0)); t.rotation_euler=(pi/2,0,0); o.append(t); o.append(sph(g,.085,(-.18,0,0),(1,.6,1))); q=extr('c',[(.42,.0),(.62,.025),(1.0,0),(.62,-.025)],.075,g,bev=0); o.append(q)
    return ro(o,0,base=(.6*math.sin(u*2*pi),0,0))
def serpent(u):
    m=m_chitin('#070b0c','#1c3034','#6b8f8c',.3); e=m_emit('#b8ff7a',7,'#4a7a1c'); f=m_pale(); N=46; P=[]; 
    for i in range(N): x=-1.05+1.75*i/(N-1); k=(1-i/(N-1))**.6; P.append((x,.05*math.cos(x*5),.24*k*math.sin(x*5.2-u*2*pi)))
    R=[.012+.10*math.sin(pi*min(1,(i/(N-1))*.62+.02)) for i in range(N)]; o=[tube('b',P,R,m,18,shape=lambda w,a:1+.07*math.sin(w*150)*max(0,math.cos(a)))]
    hx0=Vector(P[-1]); g=.5+.2*math.sin(u*2*pi)
    up=tube('u',spline([hx0+Vector((-.05,0,.02)),hx0+Vector((.14,0,.11)),hx0+Vector((.36,0,.06+.10*g))],14),[.10,.125,.14,.145,.14,.135,.125,.115,.10,.09,.075,.06,.045,.02],m,16); dn=tube('d',spline([hx0+Vector((-.05,0,-.02)),hx0+Vector((.12,0,-.10-.05*g)),hx0+Vector((.31,0,-.10-.16*g))],12),[.09,.09,.09,.085,.08,.075,.07,.06,.05,.04,.03,.015],m,14); o+=[up,dn]
    for sy in (-1,1): o+=[sph(e,.028,hx0+Vector((.19,-.105*sy,.16)),n=12),thorn(hx0+Vector((.33,.05*sy,.04+.09*g)),(.1,0,-1),.17,.022,f)]
    return group(o)
def needle(u):
    s=m_steel('#1a1c20','#828a8e','#e4e6e0',.1,.25); t=m_thread('#2a0508','#8a1a22','#d05058'); o=[tube('n',[(-.55,0,0),(-.45,0,0),(.4,0,0),(1.12,0,0)],[.03,.055,.04,.003],s,14)]; e=prim('tor',s,major_radius=.075,minor_radius=.024,location=(-.60,0,0)); e.rotation_euler=(pi/2,0,0); e.scale=(1.5,.7,1); o.append(e)
    ph=u*2*pi; o.append(tube('t',spline([(-.60,0,0),(-.72,.02,.10*math.sin(ph)),(-.86,0,-.16*math.sin(ph+.8)),(-1.0,0,.20*math.sin(ph+1.6)),(-1.14,0,-.20*math.sin(ph+2.4))],30),.022,t,8)); o.append(tube('t2',spline([(-.58,0,.02),(-.70,0,.10+.05*math.sin(ph)),(-.90,.02,.24+.08*math.sin(ph+1)),(-1.10,0,.16+.12*math.sin(ph+2))],24),.018,t,8))
    return group(o)
def fork(u):
    s=m_steel('#101114','#4a4a4e','#b4a888',.25,.3); g=m_gold(); a=.05*math.sin(u*8*pi); o=[tube('h',[(-1.05,0,0),(-.2,0,0)],[.05,.075],s,12,shape=lambda w,q:1+.10*math.sin(w*70)),sph(g,.10,(-1.05,0,0)),sph(g,.095,(-.2,0,0),(.8,1,1))]
    for sd in (-1,1): o.append(tube('p',spline([(-.2,0,0),(-.05,0,.13*sd),(.12,0,(.21)*sd),(.6,0,(.21+a)*sd),(1.05,0,(.20+2*a)*sd)],34),[.07]*30+[.068,.06,.045,.02],s,4))
    return ro(o,0,base=(.5,0,0))
def fist(u):
    f=m_pale('#4a4038','#8d7f6e','#cdbfa6'); w=m_thread('#4a4036','#a69a84','#e6dcc4'); o=[sph(f,.33,(.38,0,0),(.92,.80,.95)),tube('a',[(.2,0,0),(-.3,0,0),(-.95,0,0)],[.21,.17,.03],f,20)]
    for i in range(4): z=.22-.145*i; o+=[sph(f,.115,(.66,-.05,z),(.9,1.5,.72),20),sph(f,.085,(.60,-.23,z),(1.2,.8,.72),18)]
    o.append(tube('th',spline([(.22,-.24,.12),(.42,-.32,.02),(.58,-.30,-.12)],12),[.085]*10+[.07,.04],f,12))
    for i in range(9): t=prim('tor',w,major_radius=.215-.012*i,minor_radius=.026,location=(.16-.10*i,0,0)); t.rotation_euler=(.12*math.sin(i*2),pi/2+.18*math.sin(i*1.7),0); o.append(t)
    o.append(tube('tail',spline([(-.55,-.1,.08),(-.8,-.1,.16+.10*math.sin(u*6.28)),(-1.1,-.05,.12-.14*math.sin(u*6.28+1))],18),[.035]*17+[.01],w,8,shape=lambda q,a:1-.7*abs(math.sin(a))))
    return ro(o,0,base=(.25*math.sin(u*2*pi),0,0))
# --- 돌며 나는 것
def vial(u):
    g=m_glass('#a9cdbb',.05,.86); q=m_liquid('#04180f','#175a3c','#6ac898',.1,'#2a9a66',.7); c=m_wood(); p=m_paper(); o=[lathe('v',[(0,-.52),(.26,-.52),(.31,-.45),(.31,.12),(.25,.28),(.12,.38),(.12,.60),(.16,.62)],g,40,.02),lathe('l',[(0,-.48),(.23,-.48),(.27,-.42),(.27,.02),(0,.03)],q,36),cy(c,.115,.20,(0,0,.62),'z',20)]
    o.append(extr('lb',[(-.17,-.32),(.17,-.30),(.16,-.02),(-.16,-.04)],.012,p)); o[-1].location=(0,-.315,0); s=ink(); o.append(sph(s,.05,(0,-.33,-.14),(1,.3,1),14)); o.append(sph(s,.028,(-.04,-.335,-.21),(1,.3,1.6),10)); o.append(sph(s,.028,(.04,-.335,-.21),(1,.3,1.6),10))
    return ro(o,u,'y',s=1.35)
def eye(u):
    w=m_porcelain(2); w=m_liquid('#7a5a4c','#c9b8a2','#efe6d2',.12); i=m_glow('#2a0a04','#7a2c10','#d8903c',.6,11); b=BLK(); n=m_flesh(); o=[sph(w,.50,(.28,0,0),n=56)]; d=(.62,-.70,.36); d=Vector(d).normalized()
    for r,m,k in ((.27,i,.500),(.15,b,.66)): o.append(sph(m,r,Vector((.28,0,0))+d*k*.93,(1,1,1),30)); 
    for k in range(9): a=k*.7; P=[]; 
    r=random.Random(4)
    for k in range(10):
        a=r.uniform(0,6.28); pts=[]; 
        for j in range(9): t=.55+j*.16; v=Vector((-math.cos(t*.9),math.sin(t*.9)*math.cos(a+.25*math.sin(j*1.7+k)),math.sin(t*.9)*math.sin(a+.25*math.sin(j*1.7+k)))); pts.append(Vector((.28,0,0))+v*.503)
        o.append(tube('v',pts,[.018*(1-j/10) for j in range(9)],n,6))
    ph=u*2*pi
    for k in range(5): a=k*1.26; o.append(tube('nv',spline([(-.14,.08*math.cos(a),.08*math.sin(a)),(-.5,.10*math.cos(a),.10*math.sin(a)+.05*math.sin(ph+k)),(-.85-.06*k,.05*math.cos(a),.16*math.sin(a)+.10*math.sin(ph+k+1.4))],20),[.06*(1-j/21)+.004 for j in range(20)],n,8))
    return group(o,(0,0,.03*math.sin(ph)),(0,.18*math.sin(ph),.25*math.sin(ph+1)))
def skullbase(b,d,g=None,jaw=.25,horn=None):
    o=[sph(b,.46,(-.06,0,.16),(1.05,.86,.92),48),sph(b,.27,(.10,-.16,-.12),(1.0,.95,.85),30)]
    # 얼굴은 -y,+x 쪽(카메라 비스듬)
    for sx in (-1,1): o+=[sph(d,.140,(.03+sx*.19,-.385,.06),(1.05,.62,1.10),24),sph(b,.10,(.03+sx*.30,-.30,-.10),(1.3,.8,.7),18)]
    if g: o+=[sph(g,.030,(.03+sx*.19,-.485,.05),n=14) for sx in (-1,1)]
    o.append(tube('n',[(.03,-.44,-.02),(.03,-.46,-.14)],[.02,.065],d,3))
    for i in range(7): x=.03+(i-3)*.062; o.append(sph(b,.036,(x,-.415+abs(i-3)*.012,-.30),(.85,.7,1.6),10)); o.append(sph(b,.033,(x,-.42+abs(i-3)*.014,-.38-jaw*.45),(.85,.7,1.4),10))
    o.append(tube('j',spline([(-.30,-.02,-.10-jaw*.1),(-.24,-.24,-.40-jaw*.45),(.03,-.35,-.50-jaw*.5),(.30,-.24,-.40-jaw*.45),(.36,-.02,-.10-jaw*.1)],26),[.10+.035*math.sin(pi*k/25) for k in range(26)],b,14)); return o
def skull(u):
    b=m_pale('#1c1a10','#5d5638','#a89d74'); d=ink('#040403','#0b0b08','#1c1c14'); m=m_goo(); o=skullbase(b,BLK(),m_emit('#a8d860',4,'#3a5a18'),.22+.12*math.sin(u*2*pi)); r=random.Random(2)
    for i in range(9): a=r.uniform(2.6,6.0); x=math.cos(a)*.40; o.append(tube('d',spline([(x,-.12+.1*math.sin(a*3),.42-.3*abs(x)),(x*1.1,-.30,.18),(x*1.12,-.34,-.05-.25*r.random())],14),[.06,.062,.058,.05,.045,.04,.036,.032,.028,.028,.03,.034,.036,.02],m,8))
    return group(o,(0,0,.05*math.sin(u*6.28)),(0,.16*math.sin(u*6.28),.35),1.25)
def hellskull(u):
    b=m_crack('#0c0807','#2a1c18','#5c443a','#ff5a18',4.5,3.4,.045); d=m_plain('#0a0201',.6,'#6a1404',.5); o=skullbase(b,d,m_emit('#ffd070',9,'#ff9030'),.35+.12*math.sin(u*2*pi)); h=m_hornd(1)
    for sx in (-1,1): o.append(tube('h',spline([(sx*.30-.06,.02,.42),(sx*.55-.10,.05,.66),(sx*.50-.32,.08,.92)],18),[.10*(1-j/18)+.004 for j in range(18)],h,10))
    return group(o,(0,0,.04*math.sin(u*6.28)),(0,.10*math.sin(u*6.28),.35),1.12)
def goat(u):
    b=m_pale('#16150e','#5a5440','#a39a7c'); d=ink('#040403','#0b0b08','#1c1c14'); h=m_hornd(2); g=m_emit('#a8d860',6,'#3a5a18'); o=[tube('f',spline([(-.10,.10,.34),(.10,-.12,.18),(.30,-.30,-.18),(.40,-.38,-.52)],20),[.22,.27,.29,.29,.28,.27,.255,.24,.225,.21,.20,.19,.18,.17,.165,.16,.15,.135,.11,.05],b,22,shape=lambda w,a:1-.12*abs(math.sin(a*1.0)))]
    for sx in (-1,1):
        o+=[sph(d,.10,(.12+sx*.17,-.27+.05*sx,.10),(1,.8,1.1),18),sph(g,.04,(.13+sx*.19,-.35+.05*sx,.09),n=12),sph(d,.035,(.40+sx*.05,-.47,-.42),(.8,.7,1.8),10)]
        o.append(tube('h',spline([(sx*.12-.05,.08,.42),(sx*.36-.10,.12,.78),(sx*.72-.14,.10,.80),(sx*.90-.05,-.05,.46),(sx*.80+.02,-.22,.20)],34),[.115*(1-j/35)+.006 for j in range(34)],h,12,shape=lambda w,a:1+.08*math.sin(w*70)))
    return group(o,(0,0,-.05+.04*math.sin(u*6.28)),(0,.14*math.sin(u*6.28),.1),1.0)
def lava(u):
    m=m_crack(); o=[rock((0,0,0),.60,m,3)]
    for i in range(9): a=i*2.4; b=1-2*(i+.5)/9; q=(1-b*b)**.5; d=Vector((q*math.cos(a),q*math.sin(a),b)); o.append(rock(d*.40,.19+.05*(i%3),m,i+9))
    return ro(o,u,'y',s=1.15)
def glob(u):
    m=m_liquid('#141c08','#48591a','#a8b85a',.08,'#6a8a20',.22); d=BLK(); t=m_pale(); ph=u*2*pi; b=sph(m,.50,(.18,0,0),(1.10+.08*math.sin(ph),1,1-.08*math.sin(ph)),64); displace(b,.10,2.4,2+math.sin(ph)*.12); o=[b]
    for i in range(6): a=i*1.05; k=.5+.5*math.sin(ph+i*1.3); o.append(tube('t',spline([(-.10,.2*math.cos(a),.24*math.sin(a)),(-.50,.15*math.cos(a),.24*math.sin(a+.1)),(-.70-.25*k,.05,.18*math.sin(a+.2))],16),[.17*(1-j/16)**1.3+.012 for j in range(16)],m,12)); o.append(sph(m,.035+.03*(i%2),(-.85-.2*((k+i*.3)%1),0,.22*math.sin(a+.4)),(1.5,1,1),14))
    o.append(sph(d,.24,(.38,-.33,-.02),(1.0,.55,.60+.25*math.sin(ph)),26))
    for i in range(6): x=.20+i*.072; o+=[thorn((x,-.47,.12-.015*abs(i-2.5)),(.1,-.1,-1),.12,.028,t),thorn((x,-.46,-.17+.015*abs(i-2.5)),(.1,-.1,1),.10,.026,t)]
    return group(o)
def trash(u):
    m=m_plain('#101116',.20,spec=.9); b=sph(m,.54,(0,0,-.08),(1.06,.95,.95),80); displace(b,.16,1.6,3); displace(b,.05,4.5,1,True); o=[b,tube('k',spline([(0,0,.34),(.03,0,.50),(-.02,0,.62)],10),[.24,.15,.075,.055,.055,.08,.11,.15,.19,.22],m,40,shape=lambda w,a:1+.20*math.sin(a*7)+.10*math.sin(a*3+1))]
    t=m_thread('#5a1010','#a02a20','#d8685a'); o.append(prim('tor',t,major_radius=.075,minor_radius=.028,location=(.02,0,.49))); p=m_pale(); g=m_goo()
    o.append(tube('bn',spline([(.35,-.38,.02),(.62,-.45,.12),(.80,-.48,.20)],10),[.05,.045,.04,.04,.04,.04,.045,.06,.075,.05],p,10)); o+=[tube('tr%d'%i,spline([(-.10+.2*i,-.50,.10),(-.08+.2*i,-.54,-.16),(-.06+.18*i,-.44,-.48)],12),[.05,.06,.055,.045,.04,.04,.04,.045,.05,.05,.045,.02],g,10) for i in (0,1)]
    for i in range(6): a=i*1.05+u*6.28; f=BLK(); o.append(sph(f,.030,(.80*math.cos(a),-.40,.66*math.sin(a+i)),(1.6,1,1),10))
    return ro(o,0,base=(0,.30*math.sin(u*6.28),.25*math.sin(u*6.28+1)),s=1.12)
def coin(u):
    g=m_gold('#1c1006','#7a5520','#e0b858',.32); d=ink('#120a04','#2a1a0a','#4a3216'); o=[cy(g,.60,.10,ax='y',v=72,bev=.02)]
    for y in (-.055,.055):
        t=prim('tor',g,major_radius=.52,minor_radius=.035,location=(0,y,0)); t.rotation_euler=(pi/2,0,0); o.append(t); o+=[sph(g,.30,(0,y*.9,.06),(.95,.22,1.05),30),sph(g,.20,(0,y*.9,-.20),(.95,.28,.8),24)]+[sph(d,.095,(sx*.13,y*1.9,.06),(1.0,.35,1.15),18) for sx in (-1,1)]+[tube('nn',[(0,y*2.1,-.04),(0,y*2.1,-.12)],[.012,.040],d,3)]
        for i in range(5): o.append(tube('s',[(-.12+i*.06,y*2.1,-.19),(-.12+i*.06,y*2.1,-.31)],.013,d,6))
        for i in range(24): a=i*.2618; o.append(sph(g,.018,(math.cos(a)*.455,y*1.05,math.sin(a)*.455),n=8))
    return ro(o,u,'z',base=(0,.3,.35),s=1.25)
def bill(u):
    p=m_paper('#4a5a40','#93a27a','#cdd4b0'); k=ink('#0e160c','#1c2a14','#3a4c2c'); s=m_steel(); ph=u*6.28; o=[]
    def one(dx,dz,tilt,q):
        f=lambda a,b:Vector((-.62+1.42*a,.10*math.sin(a*4.6+ph+q)+.05*math.sin(b*3+ph),(-.34+.68*b)+.07*math.sin(a*4-ph+q)-(.30*max(0,(a-.80)/.20) if b>.5 else 0)*(b-.5)*2)); V=[];F=[]; L=[]
        for i in range(27):
            for j in range(11): V.append(f(i/26,j/10))
        for i in range(26):
            for j in range(10): z=i*11+j; F.append((z,z+1,z+12,z+11))
        b=obj('b',V,F,p); m=b.modifiers.new('s','SOLIDIFY'); m.thickness=.016; L.append(b); up=Vector((0,-.022,0))
        for w,r in ((.08,.016),(.15,.007)): 
            for A in ([(w*.6+(1-w*1.2)*i/18*.94,w) for i in range(19)],[(w*.6+(1-w*1.2)*i/18*.80,1-w) for i in range(19)],[(w*.6,w+(1-2*w)*i/8) for i in range(9)]): L.append(tube('e',[f(*c)+up for c in A],r,k,5))
        c=f(.44,.5)+up; L.append(tube('ov',[f(.44+.15*math.cos(t*.349),.5+.33*math.sin(t*.349))+up for t in range(19)],.013,k,5)); L+=[sph(k,.12,c+Vector((0,.02,.03)),(.85,.25,1.05),18),sph(k,.17,c+Vector((0,.02,-.16)),(1.0,.18,.55),18)]+[sph(p,.030,c+Vector((x,-.02,.06)),(1,.5,1.2),10) for x in (-.045,.045)]
        for x in (.14,.76): L.append(tube('n',[f(x+.045*math.cos(t*.7),.5+.12*math.sin(t*.7))+up for t in range(10)],.013,k,5))
        L.append(tube('bl',[f(1,i/10) for i in range(11)],.020,s,6)); L.append(tube('bl2',[f(i/16,0) for i in range(17)],.014,s,6)); return group(L,(dx,.12*q,dz),(0,tilt,0))
    e=[one(.10,0,0,0),one(-.16,.16,-.35,1)]; return group(e,(0,0,0),(.18,0,0),1.05)
def candy(u):
    m=m_liquid('#2a0e04','#8a4210','#e09a44',.10,'#a04808',.10); t=m_gold('#2a1206','#8a4a18','#e0a858',.25); b=sph(m,.44,n=48); displace(b,.05,4,1); o=[b]; n=26
    for i in range(n): z=1-2*(i+.5)/n; r=(1-z*z)**.5; a=i*2.4; d=Vector((r*math.cos(a),r*math.sin(a),z)); o.append(thorn(d*.40,d,.30,.095,t if i%3 else m))
    return ro(o,u,'y',base=(.3,0,.4),s=1.1)
def yoyo(u):
    w=m_wood('#1c0a08','#5a1e16','#a8503a'); g=m_gold(); s=m_thread('#6a5a44','#b8a888','#ece0c4'); d=ink(); o=[]
    for y in (-.16,.16): c=cy(w,.55,.20,(0,y,0),'y',60,.06); o.append(c); o.append(cy(g,.16,.24,(0,y*1.05,0),'y',30,.02))
    for i in range(6): a=i*1.047; o.append(tube('cr',[(math.cos(a)*.20,-.265,math.sin(a)*.20),(math.cos(a+.2)*.36,-.268,math.sin(a+.2)*.36),(math.cos(a+.1)*.50,-.255,math.sin(a+.1)*.50)],[.018,.014,.004],d,6))
    e=ro(o,u,'y',s=1.0); q=[tube('st',spline([(-.05,0,.12),(-.45,0,.30),(-.80,0,.14+.12*math.sin(u*6.28)),(-1.12,0,.24-.14*math.sin(u*6.28+1))],30),.022,s,8)]; g2=group(q); return group([e,g2],(0,0,0),(.10,0,.45),1.05)
def gear(u):
    g=m_steel('#160e08','#5a4228','#b89a5a',.6,.42); d=ink(); P=[]; n=11
    for i in range(n):
        for k,r in ((-.34,.50),(-.20,.68),(.20,.68),(.34,.50)): a=(i+k)*2*pi/n; P.append((r*math.cos(a),r*math.sin(a)))
    b=extr('g',P,.17,g,bev=.018); o=[b,cy(g,.22,.30,ax='y',bev=.02),cy(d,.09,.33,ax='y',v=6)]
    for i in range(5): a=i*2*pi/5+.3; o.append(cy(d,.105,.19,(math.cos(a)*.34,0,math.sin(a)*.34),'y',24))
    e=ro(o,u,'y'); return group([e],(0,0,0),(.12,0,.42),1.2)
def lantern(u):
    s=m_steel('#0c0c0e','#38363a','#8f867c',.5,.45); g=m_emit('#c06adf',6,'#4a1c60'); gl=m_glass('#b48ac0',.08,.8); o=[lathe('b',[(0,-.50),(.27,-.50),(.31,-.44),(.24,-.38),(0,-.37)],s,8),lathe('t',[(.30,.28),(.33,.32),(.18,.46),(.07,.56),(.05,.64),(0,.65)],s,8),lathe('g',[(.22,-.37),(.25,0),(.22,.28)],gl,24),sph(g,.12,(0,0,-.10),(1,1,1.9),20)]
    for i in range(6): a=i*pi/3; o.append(tube('c',[(math.cos(a)*.25,math.sin(a)*.25,-.40),(math.cos(a)*.285,math.sin(a)*.285,-.05),(math.cos(a)*.25,math.sin(a)*.25,.32)],.022,s,8))
    t=prim('tor',s,major_radius=.10,minor_radius=.022,location=(0,0,.74)); t.rotation_euler=(pi/2,0,0); o.append(t)
    return ro(o,0,base=(0,.65*math.sin(u*6.28),u*6.28/6),s=1.2)
def moth(u):
    w=m_wood('#0b1020','#2a3f7a','#8fb0f0',k=(3,3,3)); b=ink('#08080c','#1c1c2a','#50506a'); e=m_emit('#7ad0ff',4,'#1a3a60'); f=math.sin(u*2*pi)*.95; o=[tube('b',spline([(-.55,0,-.05),(0,0,0),(.42,0,.05)],20),[.02+.09*math.sin(pi*(j+1)/22) for j in range(20)],b,14)]
    sm=lambda P:[(q[0],q[2]) for q in spline([(x,0,z) for x,z in P],40)]; A=[(-.12,.05),(-.02,.36),(.22,.70),(.56,.98),(.80,.98),(.72,.78),(.76,.62),(.60,.44),(.56,.26),(.34,.08)]; B=[(-.10,.05),(-.14,.30),(-.36,.60),(-.62,.72),(-.78,.60),(-.68,.44),(-.76,.30),(-.52,.16),(-.22,.04)]
    for sd in (-1,1):
        for P in (A,B):
            q=extr('w',sm(P),.02,w,bev=0); q.rotation_euler=((f*.75+.25)*sd if sd>0 else pi-(-f*.75-.25)-.0,0,0); q.rotation_euler=(sd*(pi/2-(.35+f*.8)),0,0) if sd>0 else (-(pi/2-(.35+f*.8)),0,0); o.append(q)
            for t in (.5,.8): c=Vector((sum(p[0] for p in P)/len(P)*t*1.25,0,sum(p[1] for p in P)/len(P)*t*1.25)); z=sph(e,.055*t+.02,c,(1,.6,1),14); z.location=Euler(q.rotation_euler).to_matrix()@c; o.append(z)
        o.append(tube('an',spline([(.40,.03*sd,.08),(.60,.10*sd,.20),(.78,.18*sd,.22)],10),[.012]*9+[.02],b,6))
    return group(o,(0,0,.05*math.sin(u*6.28)),(1.0,0,.12),1.05)
def seedpod(u):
    g=m_wood('#0c1006','#3a4420','#8a9450'); t=m_horn(); p=m_flesh('#2a0c22','#8a3a78','#e8a0d0'); o=[]; ph=u*6.28
    for i in range(6): a=i*pi/3; o.append(tube('s',spline([(-.50,0,0),(-.10,.36*math.cos(a),.36*math.sin(a)),(.35,.30*math.cos(a),.30*math.sin(a)),(.62,.12*math.cos(a),.12*math.sin(a))],18),[.02+.15*math.sin(pi*(j+1)/19) for j in range(18)],g,12))
    for i in range(7): a=i*.9+.3; o.append(tube('p',spline([(.45,.06*math.cos(a),.06*math.sin(a)),(.75,.16*math.cos(a),.16*math.sin(a)),(1.0,(.30+.05*math.sin(ph))*math.cos(a),(.30+.05*math.sin(ph))*math.sin(a))],12),[.03,.045,.055,.06,.06,.058,.05,.042,.034,.025,.015,.004],p,8))
    for i in range(12): a=i*2.4; x=-.35+i*.07; o.append(thorn((x,.36*math.cos(a),.36*math.sin(a)),(-.3,math.cos(a),math.sin(a)),.20,.035,t))
    o.append(tube('st',spline([(-.45,0,0),(-.75,0,.10*math.sin(ph)),(-1.05,0,-.12*math.sin(ph+1))],14),[.06*(1-j/15)+.01 for j in range(14)],g,8)); return ro(o,u)
def phone(u):
    b=m_plain('#17100e',.25,spec=.8); r=m_steel(); w=m_thread('#0c0a0a','#2c2424','#6a5a54'); e=m_emit('#ff6a40',5,'#5a1408'); o=[tube('h',spline([(-.62,0,-.12),(-.45,0,.10),(0,0,.20),(.45,0,.10),(.62,0,-.12)],30),[.13]+[.115]*28+[.13],b,18)]
    for x in (-.64,.64): o.append(lathe('c',[(0,-.20),(.21,-.18),(.23,-.10),(.17,.02),(.10,.08),(0,.09)],b,30)); o[-1].location=(x,0,-.14); o[-1].rotation_euler=(0,.25 if x<0 else -.25,0); o+= [sph(ink(),.018,(x+.08*math.cos(a),.08*math.sin(a),-.33),n=8) for a in (0,1.25,2.5,3.75,5)]
    P=[(-.70-.012*i+.075*math.cos(i*.9),.075*math.sin(i*.9),-.30-.010*i+.12*math.sin(i*.05+u*6.28)*i/60) for i in range(44)]; o.append(tube('w',P,.018,w,6)); o.append(sph(e,.035,P[-1],n=10))
    return ro(o,u,'y',s=1.1)
def camera_(u):
    s=m_steel('#141618','#4c5254','#a6aaa4',.4,.45); g=m_emit('#ff2a1c',9,'#5a0604'); l=m_glass('#1a2830',.03,.3); f=m_plain('#120d0b',.3); o=[]
    b=prim('cube',s,size=1,location=(-.12,0,0)); b.scale=(.95,.42,.42); bevel(b,.05,3); o+=[b,cy(ink(),.20,.24,(.45,0,0),'x'),cy(l,.165,.05,(.56,0,0),'x'),sph(g,.075,(.55,-.01,0),n=16),cy(s,.225,.05,(.53,0,0),'x')]; h=prim('cube',s,size=1,location=(-.02,0,.255)); h.scale=(1.18,.52,.05); bevel(h,.02,2); o.append(h); o.append(sph(g,.035,(-.30,-.22,.08),n=10))
    ph=u*6.28 # 찢겨 나온 필름 꼬리
    for k,z0 in ((0,-.08),(1,.06)):
        V=[];F=[]
        for i in range(24): x=-.58-i*.028; z=z0+(.10+.012*i)*math.sin(i*.42-ph+k*2)*i/24+(-.012*i); V+=[(x,-.10,z),(x,.10,z)]
        for i in range(23): q=2*i; F.append((q,q+1,q+3,q+2))
        t=obj('fm',V,F,f); m=t.modifiers.new('s','SOLIDIFY'); m.thickness=.014; o.append(t)
        o+=[sph(m_pale(),.017,Vector(V[2*i])+Vector((0,.018,.012)),n=6) for i in range(2,24,3)]
    return group(o,(.08,0,0),(0,.15*math.sin(ph),-.35),1.0)
def paper(u):
    p=m_print('#7a6e58','#c4b896','#ebe3cb',12,.44); r=m_flesh('#4a0508','#9a1418','#c84a44'); ph=u*6.28; o=[]
    f=lambda a,b,q,h:Vector((-.72+1.60*a-.10*q,.14*math.sin(a*4.0+ph+q)-.12+q*.12,(-.42+.84*b)*(1-.97*max(0,(a-.55)/.45)**1.15)+h+.08*math.sin(a*3.2-ph+q)))
    for q,h,t in ((0,0,0),(1.0,.16,.18),(1.9,-.18,-.16)):
        V=[];F=[]
        for i in range(29):
            for j in range(9): V.append(f(i/28,j/8,q,h))
        for i in range(28):
            for j in range(8): z=i*9+j; F.append((z,z+1,z+10,z+9))
        s=obj('p',V,F,p); m=s.modifiers.new('s','SOLIDIFY'); m.thickness=.014; s.rotation_euler=(0,t,0); o.append(s)
        if q==0: o+=[tube('x',[f(.10+.46*i/12,b0+k*i/12,0,h)+Vector((0,-.02,0)) for i in range(13)],[.012+.022*math.sin(pi*(i+1)/14) for i in range(13)],r,6) for b0,k in ((.18,.60),(.80,-.56))]
    return group(o,(0,0,0),(.12,0,0),1.0)
def news(u):
    p=m_print('#4a4438','#988e76','#cfc6ac',9,.46); r=random.Random(5); o=[]
    for k,(R,at) in enumerate(((.52,(0,0,0)),(.34,(.26,-.10,.20)),(.32,(-.28,-.08,-.18)))):
        b=prim('ico',p,subdivisions=5,radius=R,location=at); q=[(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(),r.uniform(.72,.90)*R) for _ in range(26)]
        for v in b.data.vertices:
            c=v.co.copy()
            for d,t in q:
                e=c.dot(d)
                if e>t: c-=d*(e-t)*1.25
            v.co=c
        for z in b.data.polygons: z.use_smooth=False
        o.append(b)
    for i in range(5):
        a=i*1.26+.4; q=extr('f',[(0,-.10),(.26,-.14),(.44,.02),(.34,.16),(.05,.14)],.014,p,bev=0); q.location=(math.cos(a)*.36,-.12,math.sin(a)*.36); q.rotation_euler=(.5*math.sin(i*2),-a,.35); o.append(q)
    return ro(o,u,'y',s=1.15)
def cleaver(u):
    s=m_steel('#14110f','#5c5550','#c0b8a8',.75,.4); w=m_wood(); r=m_flesh('#1a0204','#6a0c10','#a83430'); L=[(-.12,-.13),(-.05,.15),(.25,.24),(.62,.36),(1.0,.30),(.86,.02),(.92,-.10),(.66,-.17),(.58,-.10),(.40,-.17),(.10,-.16)]; o=[extr('b',L,.06,s,bev=.02),tube('h',spline([(-.10,0,0),(-.50,0,-.03),(-.92,0,.05)],16),[.075]*14+[.09,.06],w,12)]
    for i in range(6): t=prim('tor',m_thread('#2a1c12','#6a4a30','#a88460'),major_radius=.085,minor_radius=.022,location=(-.22-.10*i,0,-.01)); t.rotation_euler=(0,pi/2+.2*math.sin(i),0); o.append(t)
    o.append(tube('bl',spline([(.30,-.04,-.12),(.62,-.045,-.10),(.86,-.04,.02),(.95,-.04,.24)],14),[.05,.07,.06,.08,.05,.07,.06,.05,.06,.05,.05,.04,.03,.01],r,8)); o.append(cy(ink(),.045,.09,(.80,0,.20),'y',16))
    return ro(o,u,'y',base=(.25,0,.15),s=1.0)
def spore(u):
    m=m_flesh('#0c1a14','#2c5a44','#8ad0a0'); g=m_flesh('#4a5a14','#9aa838','#e0d878'); t=m_horn(); ph=u*6.28; b=sph(m,.46,(.10,0,0),(1.25,.95,.95),60); displace(b,.10,3,2); o=[b]; r=random.Random(8)
    for i in range(11): a=i*2.4; z=-.7+i*.13; d=Vector((z,-abs(math.cos(a))*.8,math.sin(a))).normalized(); o.append(sph(g if i%3==0 else m,.085+.05*r.random(),Vector((.10,0,0))+Vector((d.x*.58,d.y*.44,d.z*.44)),n=18))
    for i in range(5): a=i*1.26; o.append(tube('t',spline([(-.38,.14*math.cos(a),.14*math.sin(a)),(-.70,.24*math.cos(a),.20*math.sin(a)+.05*math.sin(ph+i)),(-1.05,.10*math.cos(a),.26*math.sin(a)+.12*math.sin(ph+i+1.2))],18),[.085*(1-j/19)+.006 for j in range(18)],m,10))
    for i in range(4): a=i*1.57+.5; o.append(thorn((.60,.12*math.cos(a),.12*math.sin(a)),(1,.6*math.cos(a),.6*math.sin(a)),.30,.05,t))
    return ro(o,0,base=(ph if False else .3*math.sin(ph),0,0))
def ring(u):
    s=m_steel('#08080a','#26262a','#8a8a90',.2,.3); o=[]; t=prim('tor',s,major_radius=.62,minor_radius=.085,major_segments=80,minor_segments=6); t.rotation_euler=(pi/2,0,0); o.append(t)
    for i in range(12): a=i*pi/6; d=Vector((math.cos(a+.7),0,math.sin(a+.7))); o.append(tube('s',[(math.cos(a)*.64,0,math.sin(a)*.64),Vector((math.cos(a)*.70,0,math.sin(a)*.70))+d*.12,Vector((math.cos(a)*.72,0,math.sin(a)*.72))+d*.30],[.07,.045,.003],s,5))
    o.append(tube('c',spline([(-.62,-.08,.0),(-.55,-.10,-.10),(-.62,-.08,-.2)],8),.03,m_thread('#3a0a0a','#8a1c1c','#c85048'),8)); e=ro(o,u,'y'); return group([e],(0,0,0),(.25,0,.25),1.12)
def mirror(u):
    m=m_plain('#8fa6b4',.05,metal=1.0,spec=1); g=m_glass('#a8c0c8',.04,.6); d=ink(); o=[]
    for i,(P,y) in enumerate((([(-.72,-.05),(-.30,.22),(.35,.12),(1.05,-.02),(.42,-.14),(-.10,-.24)],0),([(-.80,.18),(-.42,.40),(.20,.36),(-.10,.24)],.14),([(-.62,-.34),(-.05,-.30),(.45,-.42),(-.18,-.46)],-.14),([(-1.0,-.12),(-.82,.02),(-.76,-.14)],.05))):
        q=extr('m',P,.035,m if i%2==0 else g,bev=.008); a=u*6.28+i*1.7; q.location=(0,y,0); q.rotation_euler=(.30*math.sin(a)+.25,.10*math.sin(a),0); o.append(q)
    o.append(tube('cr',[(-.25,-.03,.08),(.05,-.05,-.02),(.30,-.04,.04),(.62,-.04,-.02)],[.010,.014,.012,.003],d,5)); return group(o,(0,0,.02),(0,0,.15),1.08)
def web(u):
    t=m_thread('#6a665c','#b8b2a2','#efeadb'); d=m_pale(); ph=u*6.28; b=sph(m_pale('#5a564a','#a8a290','#e4dfcc'),.40,(.22,0,0),(1.05,.95,.95),40); displace(b,.05,5,2); o=[b]; r=random.Random(9)
    for i in range(16):
        ax=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); a0=ax.orthogonal().normalized(); a1=ax.cross(a0); o.append(tube('w',[Vector((.22,0,0))+(a0*math.cos(k*.42)+a1*math.sin(k*.42))*.43+ax*.03*math.sin(k) for k in range(16)],.017,t,6))
    for i in range(11): a=i*.6; o.append(tube('s',spline([(-.10,.16*math.cos(a),.24*math.sin(a)),(-.55,.12*math.cos(a),(.32+.05*math.sin(ph+i))*math.sin(a)),(-1.05,.05,(.42+.08*math.sin(ph+i))*math.sin(a+.12))],14),[.022*(1-j/16)+.004 for j in range(14)],t,6))
    for x in (-.45,-.75): o.append(tube('c',[(x+.03*math.sin(k),.1*math.cos(k*.5),(.26 if x>-.5 else .33)*math.sin(-1.4+k*.28)) for k in range(11)],.010,t,5))
    for i in range(3): a=i*2.1; o.append(tube('leg',spline([(.40,-.35,.05*i),(.60,-.52,.16*math.sin(a)),(.78,-.48,.34*math.sin(a+.4))],10),[.035*(1-j/11)+.006 for j in range(10)],ink(),6))
    return ro(o,0,base=(.5*math.sin(ph),0,0))
def scalpel(u): # 흰 가면은 mask, 이건 어두운 봉인구 파편
    return crystal(u)
def maskbase(p,d,mood=0,cr=True):
    V=[];F=[];n,mm=28,34
    for i in range(n+1):
        for j in range(mm+1):
            a=(i/n-.5)*2.5; z=.62-1.28*j/mm; w=.50*(max(0,1-(abs(z+.02)/.68)**2.6))**.5*(1-.22*max(0,-z)); x=w*math.sin(a)/math.sin(1.25); y=-.42*math.cos(a)*(.55+.45*(max(0,1-(z/.72)**2))**.5); y-=.12*math.exp(-(x/.07)**2)*math.exp(-((z+.02)/.17)**2)+.03*math.exp(-((abs(x)-.19)/.10)**2)*math.exp(-((z-.22)/.05)**2); y+=.05*math.exp(-((abs(x)-.19)/.10)**2)*math.exp(-((z-.10)/.08)**2); V.append((x,y,z))
    for i in range(n):
        for j in range(mm): q=i*(mm+1)+j; F.append((q,q+mm+1,q+mm+2,q+1))
    m=obj('m',V,F,p); s=m.modifiers.new('s','SOLIDIFY'); s.thickness=.05; o=[m]
    for sx in (-1,1): o.append(tube('e',spline([(sx*.31,-.37,.06+.04*mood),(sx*.19,-.465,.10),(sx*.09,-.50,.07)],10),[.01,.04,.055,.062,.062,.06,.052,.04,.028,.01],d,10,shape=lambda w,a:1-.35*abs(math.cos(a))))
    if mood<2: o.append(tube('mo',spline([(-.17,-.385,-.32+.07*mood),(0,-.455,-.34-.03*mood),(.17,-.385,-.32+.07*mood)],10),[.008,.02,.028,.032,.034,.034,.032,.028,.02,.008],d,8))
    if cr: o.append(tube('cr',[(.05,-.30,.58),(.10,-.40,.44),(.05,-.46,.32),(.14,-.47,.20),(.12,-.49,.04),(.20,-.45,-.12)],[.018,.017,.020,.016,.012,.003],d,5))
    return o
def mask(u):
    o=maskbase(m_porcelain(1),BLK(),1); t=m_thread('#14080a','#4a1a20','#90484a'); ph=u*6.28
    for k,z in ((0,.18),(1,.05)): o.append(tube('r',spline([(-.44,-.05,z),(-.72,0,z+.10+.08*math.sin(ph+k)),(-1.02,.02,z-.02-.12*math.sin(ph+k+1.2))],18),[.035]*16+[.02,.006],t,8,shape=lambda w,a:1-.7*abs(math.sin(a))))
    return group(o,(.10,.15,0),(0,.20*math.sin(ph),.30+.35*math.sin(ph)),1.15)
def scream(u): # 길게 늘어진 비명
    p=m_pale('#35424a','#8296a0','#d4dee0',.5); d=BLK(); ph=u*6.28; g=.5+.5*math.sin(ph); o=[sph(p,.42,(.22,0,.20),(.92,.86,.95),44),tube('j',spline([(.24,-.02,.0),(.28,-.06,-.30),(.30,-.06,-.62-.10*g)],14),[.38,.37,.36,.35,.34,.33,.32,.31,.30,.28,.25,.21,.15,.05],p,26)]
    o+=[sph(d,.115,(.10,-.33,.18),(.85,.5,1.35),20),sph(d,.115,(.42,-.31,.18),(.85,.5,1.35),20),sph(d,.19,(.28,-.32,-.32-.05*g),(.80,.55,1.55+.35*g),30)]
    for i in range(12): a=i/11*2.6-1.3; o.append(tube('h',spline([(.10-.15*math.cos(a),.20*math.sin(a*2),.35+.18*math.cos(a)),(-.35,.18*math.sin(a),.34*math.sin(a*.8)+.10+.07*math.sin(ph+i)),(-.95-.12*(i%3),.10*math.sin(a),.52*math.sin(a*.8)+.05+.12*math.sin(ph+i*.8+1.3))],20),[.085*(1-j/20)**1.2+.004 for j in range(20)],p if i%3 else d,8))
    return group(o,(.05,0,.10),(0,.08*math.sin(ph),.05),1.0)
def hands(u):
    s=m_pale('#6a5a50','#b8a898','#e8dccb'); c=m_plain('#101418',.7); k=abs(math.sin(u*pi)); g=.10+.62*k; o=[]
    for sd in (-1,1):
        h=[sph(s,.21,(0,0,0),(.55,1,1.15),28)]
        for i in range(4): y=-.15+i*.10; L=(.36,.44,.42,.33)[i]; b=-.05*sd; h.append(tube('f',spline([(0,y,.16),(b*.4,y*1.12,.16+L*.55),(b*1.6,y*1.2,.16+L)],10),[.055,.054,.052,.056,.052,.050,.050,.045,.036,.012],s,12))
        h.append(tube('th',spline([(0,-.16,-.05),(-.04*sd,-.30,.10),(-.05*sd,-.34,.26)],9),[.065,.06,.056,.056,.052,.048,.044,.034,.012],s,12)); h+=[cy(c,.15,.32,(0,0,-.40)),cy(m_paper(),.155,.05,(0,0,-.24))]
        o.append(group(h,(sd*g*.62,0,0),(0,sd*(.10+.35*k),.15*sd)))
    return group(o,(0,0,-.10),(.10,0,.5),1.25)
def stamp(u): # 붉은 인주가 흐르는 나무 도장
    w=m_wood('#170a06','#4a2416','#94593a'); r=m_liquid('#2a0305','#8a1016','#d03a38',.2); o=[lathe('h',[(0,.62),(.12,.60),(.19,.50),(.20,.40),(.13,.26),(.11,.08),(.18,-.06),(.30,-.14),(.32,-.20),(.32,-.40),(0,-.40)],w,36)]; b=prim('cube',r,size=1,location=(0,0,-.44)); b.scale=(.52,.52,.10); bevel(b,.03,2); o.append(b)
    for i,(a,b_,c,d) in enumerate(((-.18,-.18,.18,-.18),(-.18,0,.18,0),(-.18,.18,.18,.18),(-.18,-.18,-.18,.18),(.18,-.18,.18,.0),(0,.0,0,.18))): o.append(tube('g',[(a,b_,-.50),(c,d,-.50)],.030,r,6))
    for i in range(5): a=i*1.26+.4; o.append(tube('d',spline([(.25*math.cos(a),.25*math.sin(a),-.42),(.26*math.cos(a),.26*math.sin(a),-.56),(.26*math.cos(a),.26*math.sin(a),-.64-.05*(i%3))],8),[.05,.045,.035,.03,.03,.035,.045,.02],r,10))
    return ro(o,u,'y',base=(-.55,0,.3),s=1.15)
def cup(u): # 독이 넘치는 잔
    s=m_gold('#160f0a','#5e4a2a','#c4a868',.3); q=m_liquid('#12040a','#4a0c20','#a83450',.08); ph=u*6.28; o=[lathe('c',[(0,-.55),(.28,-.55),(.29,-.50),(.08,-.44),(.05,-.30),(.09,-.22),(.05,-.12),(.20,.0),(.33,.20),(.36,.46),(.33,.46),(.30,.22),(.17,.06),(0,.03)],s,44),lathe('l',[(0,.40),(.325,.40)],q,40)]
    for i in range(9): a=i*.698; h=.62+.16*math.sin(ph+i*1.9); o.append(tube('s',spline([(.24*math.cos(a),.24*math.sin(a),.36),(.36*math.cos(a),.36*math.sin(a),h),(.56*math.cos(a),.56*math.sin(a),h-.06)],12),[.10*(1-j/13)+.012 for j in range(12)],q,10)); o.append(sph(q,.035,(.66*math.cos(a),.66*math.sin(a),h-.14*((u*2+i*.3)%1)),(1,1,1.5),10))
    for i in range(8): a=i*.785; o.append(sph(m_flesh(),.035,(.345*math.cos(a),.345*math.sin(a),.30),(.6,.6,1),10))
    return ro(o,0,base=(.15*math.sin(ph),.55+.35*math.sin(ph),0),s=1.12)
def pencil(u): # 부러지게 깎은 연필
    y=m_wood('#3a1c08','#94601c','#d8a848',k=(1.2,9,9)); w=m_wood('#5a4028','#b08a5c','#e6cfa4',k=(1.2,9,9)); g=BLK(); r=m_flesh('#3a1418','#a0545a','#d89a98'); s=m_steel(); o=[tube('b',[(-.72,0,0),(.45,0,0)],[.125,.125],y,6),tube('c',[(.44,0,0),(.86,0,0)],[.125,.045],w,16),tube('l',[(.85,0,0),(1.02,0,0),(1.10,.01,.01)],[.045,.014,.003],g,10),cy(s,.13,.16,(-.80,0,0),'x'),cy(r,.115,.16,(-.95,0,0),'x',30,.04)]
    for p in o[0].data.polygons: p.use_smooth=False
    for i in range(5): a=i*1.5; o.append(tube('k',[(-.5+i*.17,.128*math.cos(a),.128*math.sin(a)),(-.42+i*.17,.128*math.cos(a+.7),.128*math.sin(a+.7))],[.018,.006],g,5))
    return ro(o,u)
def dart(u): # 뼈 피리에서 나온 독침
    b=m_pale(); f=m_flesh('#1c0a06','#7a2a14','#d07a3a'); q=m_liquid('#141c08','#4a6018','#a8c050',.1); o=[tube('n',[(-.45,0,0),(.5,0,0),(1.08,0,0)],[.045,.04,.003],b,10),sph(q,.055,(.86,0,0),(2.2,1,1),14),tube('w',[(-.45,0,0),(-.30,0,0)],[.07,.07],m_thread('#2a1c12','#6a4a30','#a88460'),10)]
    for k in range(3):
        a=k*2.094+.3
        for i in range(9): x=-.45-i*.055; L=.26*math.sin(pi*(i+2)/12); o.append(tube('f',[(x,0,0),(x-.10,math.cos(a)*L*.6,math.sin(a)*L*.6),(x-.24,math.cos(a)*L,math.sin(a)*L)],[.026,.026,.004],f,5))
    return ro(o,u)
def herb(u): # 잠식된 약방 아낙: 붉은 실로 묶은 썩은 약초 다발. 잎끝이 말리고 진이 떨어진다
    l=m_plain('#4e5c1e',.62,spec=.2); d=m_plain('#6e4a22',.65,spec=.2); w=m_wood('#0d0a06','#3a2c1a','#8a704a'); t=m_thread('#2a0508','#8a1a22','#d05058'); g=m_liquid('#070905','#2a3410','#a8b85a',.08,'#5a6a1a',.25); o=[]; ph=u*2*pi
    for i in range(9):
        a=i*2.4; r=.03+.010*i; R=.16+.045*i; k=1.0-.05*i; cu=.12*math.sin(ph+i)
        P=spline([(-.12,r*math.cos(a),r*math.sin(a)),(.22,R*.75*math.cos(a),R*.75*math.sin(a)),(.55*k+.1,R*1.1*math.cos(a),R*1.1*math.sin(a)),(.80*k+.1,(R*1.35)*math.cos(a+.15),(R*1.35+cu)*math.sin(a+.15)),(1.02*k+.06,(R*1.45)*math.cos(a+.3),R*1.45*math.sin(a+.3)-.14+cu)],26)
        o.append(tube('l%d'%i,P,[.012+.205*math.sin(pi*min(1,(j/25)**.8))*(1+.20*(j%4==0)) for j in range(25)]+[.003],d if i%3==2 else l,12,shape=lambda w_,b:1-.78*abs(math.sin(b)))); o.append(tube('v%d'%i,[p+Vector((0,-.012,.012)) for p in P],[.013*(1-j/27) for j in range(26)],w,6))
    for i in range(8): a=i*2.4; o.append(tube('s%d'%i,spline([(-.05,.05*math.cos(a),.05*math.sin(a)),(-.45,.07*math.cos(a),.07*math.sin(a)),(-.85-.05*(i%3),.17*math.cos(a+.3),.17*math.sin(a+.3))],14),.026,w,8))
    for i in range(5): e=prim('tor',t,major_radius=.105,minor_radius=.022,location=(-.20+.042*i,0,0)); e.rotation_euler=(.12*(i%2),pi/2,0); o.append(e)
    o.append(tube('tt',spline([(-.18,-.10,0),(-.34,-.16,-.12),(-.55,-.14,-.10+.10*math.sin(ph)),(-.80,-.16,-.26+.10*math.sin(ph+1.2))],20),.018,t,7))
    return group([ro(o,u)]+[sph(g,.045*(1-((u+i/3)%1)*.6),(.45-.35*i-.35*((u+i/3)%1),-.12,-.30-.42*((u+i/3)%1)),(1,1,1.5),16) for i in range(3)])
OBJ=dict(herb=herb,stamp=stamp,cup=cup,pencil=pencil,dart=dart,thornrose=thornrose,syringe=syringe,rootspear=rootspear,harpoon=harpoon,crystal=crystal,lipstick=lipstick,feather=feather,rocket=rocket,clockhand=clockhand,serpent=serpent,needle=needle,fork=fork,fist=fist,vial=vial,eye=eye,skull=skull,hellskull=hellskull,goat=goat,lava=lava,glob=glob,trash=trash,coin=coin,bill=bill,candy=candy,yoyo=yoyo,gear=gear,lantern=lantern,moth=moth,seedpod=seedpod,phone=phone,camera=camera_,paper=paper,news=news,cleaver=cleaver,spore=spore,ring=ring,mirror=mirror,web=web,mask=mask,scream=scream,hands=hands)
if __name__=='__main__':
    import os,sys,time,traceback
    names=sys.argv[1].split(',') if sys.argv[1]!='all' else list(OBJ); fs=[int(x) for x in sys.argv[2].split(',')]; res=int(os.environ.get('RES','240')); sm=int(os.environ.get('SM','12'))
    for n in names:
        d='/tmp/fx27/raw/'+n; os.makedirs(d,exist_ok=True); t=time.time()
        for f in fs:
            p='%s/%02d.png'%(d,f)
            if os.path.exists(p) and not os.environ.get('AGAIN'): continue
            scene(res,sm)
            try: OBJ[n](f/8); render(p)
            except Exception: traceback.print_exc(); break
        print(n,round(time.time()-t,1),flush=True)

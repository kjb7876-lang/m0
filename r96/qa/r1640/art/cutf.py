# R1655 당겨진 실: 썩어 가는 장승에 창백한 실이 칭칭 감겼고, 양쪽 말뚝까지 실이 팽팽하게 당겨져 있다(잠들지 못하는 마을, 정본 "썩어 가는 장승"·"보이지 않는 실에 끌리는 것처럼").
# strungpost(p, k): k 는 끊긴 뒤 흐른 정도(0 이면 아직 팽팽함, 1 이면 실이 모두 바닥에 떨어짐)
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cute import *
Z0,Z1=-.10,1.66 # 기둥 밑과 머리 위
def smooth(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def crest(a): # 꼭대기: 한쪽이 비스듬히 부러지고 결 따라 삐죽하다
    return 1.70+.15*math.cos(a-2.5)+.035*math.sin(a*7+1)+.030*abs(math.sin(a*11+.4))-.05*smooth(.6,1,math.cos(a-.9))
def post(mat,dark,n=160,m=170): # 얼굴을 새긴 통나무. 앞은 -Y
    g=lambda x,z,cx,cz,sx,sz: math.exp(-((x-cx)/sx)**2-((z-cz)/sz)**2); V=[]; F=[]
    for i in range(m+1):
        v=i/m
        for j in range(n):
            a=2*math.pi*j/n; top=crest(a); z=Z0+(top-Z0)*v; h=max(0,min(1,(z-Z0)/1.8)); lean=.05*h*h; r0=.262-.018*h+.010*math.sin(h*9); x=math.sin(a); f=max(0,math.cos(a)); q=f**.6; d=0
            if .92<z<1.62 and f>0:
                d+=.050*g(x,z,0,1.515,.60,.032)-.020*g(x,z,0,1.585,.5,.016)                 # 눈두덩, 이마 주름
                for s in (-1,1):
                    e=((x-s*.42)/.215)**2+((z-1.375)/.074)**2; d-=.115*math.exp(-e**2)      # 깊이 판 눈구멍
                    ring=math.sqrt(e); d+=.026*math.exp(-((ring-1.42)/.18)**2)+.014*math.exp(-((ring-2.05)/.14)**2)  # 눈 둘레에 새긴 테 두 줄
                    d+=.036*g(x,z,s*.60,1.215,.18,.050)-.026*g(x,z,s*.50,1.115,.07,.09)      # 광대, 팔자 주름
                mo=((x)/.40)**2+((z-1.070)/.078)**2; d-=.130*math.exp(-mo**2.2); d+=.030*math.exp(-((math.sqrt(mo)-1.28)/.16)**2)  # 벌린 입과 입술
            if z<.95: d-=.014*max(0,math.sin(a*24))**2*q
            d-=.040*max(0,math.sin(a*3+1.3+z*1.1))**14*smooth(1.0,.2,z)                      # 썩어 벌어진 큰 금
            d-=.050*smooth(.16,-.05,z)*(.5+.5*math.sin(a*7))+.012*smooth(1.55,1.75,z)*math.sin(a*19)
            r=r0+d; V.append((lean+r*math.sin(a),-r*math.cos(a)*.97,z))
    for i in range(m):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    o=obj('post',V,F,mat); displace(o,.010,9,2); V=[]; F=[] # 속은 비었다
    for ri,(k,dz) in enumerate(((1,0),(.80,-.015),(.66,-.10),(.5,-.26))):
        for j in range(n):
            a=2*math.pi*j/n; r=.243*k; V.append((.047+r*math.sin(a),-r*math.cos(a)*.97,crest(a)+dz-.004))
    for ri in range(3):
        for j in range(n): F.append((ri*n+j,ri*n+(j+1)%n,(ri+1)*n+(j+1)%n,(ri+1)*n+j))
    V.append((.047,0,1.36)); F+=[(3*n+j,3*n+(j+1)%n,len(V)-1) for j in range(n)]; obj('in',V,F,dark); return o
def m_old(): # 비바람에 바랜 나무: 갈라진 결, 아래쪽 이끼, 얼굴에 남은 붉은 칠
    m=M('old'); o=coords(m); t=m.node('ShaderNodeMapping'); t.inputs['Scale'].default_value=(9,9,1.0); m.link(o,t.inputs[0]); n=nz(m,t.outputs[0],1.5,8,.66,.5); n2=nz(m,o,20,5,.6); sp=m.node('ShaderNodeSeparateXYZ'); m.link(o,sp.inputs[0]); z=sp.outputs['Z']
    c=m.ramp(n,[(.30,hx('#100d0b')),(.47,hx('#3d332a')),(.62,hx('#766656')),(.82,hx('#ab9a82'))]); wet=nz(m,o,3.2,6,.6,.4)
    moss=m.math('MULTIPLY',m.ramp(wet,[(.44,(0,0,0)),(.60,(1,1,1))]),m.ramp(z,[(.10,(1,1,1)),(.80,(0,0,0))])); c=m.mix(m.math('MULTIPLY',moss,.75),c,hx('#3a4228'))
    worn=nz(m,o,5.5,7,.7,.6); red=m.math('MULTIPLY',m.ramp(worn,[(.44,(1,1,1)),(.56,(0,0,0))]),m.ramp(z,[(.98,(0,0,0)),(1.06,(1,1,1))])); c=m.mix(m.math('MULTIPLY',red,.62),c,hx('#571a16'))
    h=m.math('ADD',n,m.math('MULTIPLY',n2,.25)); return finish(m,c,.82,h,.9,dist=.05,spec=.25)
def m_thread(dark,mid,hi,es=0,glow='#c03040'): # 꼬아 놓은 삼실: 가닥 따라 어둡고 밝은 결
    m=M('th'); t=m.node('ShaderNodeTexCoord'); mp=m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.0,26,1); m.link(t.outputs['UV'],mp.inputs[0]); w=m.node('ShaderNodeTexWave',wave_type='BANDS',bands_direction='DIAGONAL'); w.inputs['Scale'].default_value=1.0; w.inputs['Distortion'].default_value=1.2; m.link(mp.outputs[0],w.inputs['Vector'])
    m.link(m.ramp(w.outputs[0],[(.10,hx(dark)),(.48,hx(mid)),(.85,hx(hi))]),m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value=.7; m.b.inputs['Specular IOR Level'].default_value=.3; m.b.inputs['Emission Color'].default_value=(*hx(glow),1); m.b.inputs['Emission Strength'].default_value=es; return m
def spin(deg): # 얼굴이 카메라를 조금 비껴 보게 통째로 돌린다(두 눈이 다 보이는 만큼만)
    e=bpy.data.objects.new('turn',None); bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o is not e and o.parent is None and o.type in ('MESH','CURVE','EMPTY'): o.parent=e
    e.rotation_euler=(0,0,math.radians(deg)); bpy.context.view_layer.update()
def strungpost(p,k=0.0):
    w=m_old(); dk=m_wood('#0c0a08','#2b221a','#5c4e3e'); pu=m_plain('#0b0605',.8); bone=m_pale('#2e271d','#6d634b','#958a6c',.7);
    th=m_thread('#5a5146','#a0947f','#cabfa8',.05,'#c9b8a4'); rs=m_thread('#2c070b','#5c0f18','#861b26',(.10+.30*S(p)**2) if k<=0 else .05,'#c0202e')
    soil=m_root('#0b0a09','#231f1a','#453c31','#5d5140',fib=8); s=prim('sph',soil,radius=.36,location=(0,.02,-.05),segments=64,ring_count=28); s.scale=(1.22,1.0,.34); displace(s,.06,4,4)
    post(w,dk); em=m_em('#e23a26',(1.7+.9*S(p,.2)) if k<=0 else 1.6*max(0,1-k*5),'#8a1414')
    for q in (-1,1):# 눈구멍 깊은 곳의 붉은 빛: 실이 끊기면 꺼진다
        e=prim('sph',em if k<.2 else pu,radius=.031,location=(.045+q*.098,-.158,1.372),segments=18,ring_count=12); e.scale=(1.25,.5,.8)
    tube('no',spline([(.045,-.246,1.470),(.045,-.272,1.380),(.044,-.345,1.262),(.043,-.270,1.200)],34),[.024+.034*smooth(0,.72,i/33) for i in range(34)],w,20); [prim('sph',w,radius=.037,location=(.043+q*.046,-.268,1.236),segments=22,ring_count=14) for q in (-1,1)]
    for q in (-1,1): tube('br',spline([(.045+q*.020,-.272,1.462),(.045+q*.110,-.276,1.520),(.045+q*.235,-.150,1.470)],28),[.020+.026*math.sin(math.pi*(i/27)**.75) for i in range(28)],w,12,shape=lambda u,a:1+.10*math.cos(a*6+u*9))
    for i in range(6):# 성글게 남은 이
        if i==3: continue
        a=(i-2.5)*.150; cube(bone,(.034,.034,.056+.012*(i%2)),(.040+.224*math.sin(a),-.222*math.cos(a),1.118),(0,.06*math.sin(i*7),a),bev=.010)
    # ── 실 ── 허리에 겹겹이 감긴 고리, 앞 매듭, 말뚝까지 당긴 가닥
    drop=smooth(.10,.75,k); rnd=random.Random(9); NL=24
    for i in range(NL):
        z=.40+.50*i/NL+rnd.uniform(-.015,.015); tilt=rnd.uniform(-.26,.26); ph=rnd.uniform(0,6.28); r=.268-.006*z+rnd.uniform(0,.022); q=smooth(.05+.10*max(0,1-i/NL),.50+.45*min(1,i/NL),k); R=r*(1+(.35+.45*rnd.random())*q); zz=z*(1-q)+(.040+.035*rnd.random())*q
        P=[(.03*z*z+R*math.sin(a),-R*math.cos(a)*(.96 if q<.01 else .9),zz+tilt*R*math.sin(a+ph)*(1-q)+.012*q*math.sin(3*a+i)) for a in (T2*j/64 for j in range(65))]; tube('lp',P,[.0100+.003*(i%3==0)]*65,rs if i%8==3 else th,7,cap=False)
    kz=.655*(1-drop)+.09*drop; ky=-.300-.20*drop; knot([rs,rs,rs],(.02,ky,kz),.066,.015)
    pegs=[(-1.02,-.22,.30),(-1.06,.24,.36),(1.02,-.26,.30),(1.06,.20,.36)]; ends=[]
    for i,e in enumerate(pegs):# 실을 붙든 비스듬한 말뚝(바깥으로 기울었다)
        x,y,z=e; sg=1 if x>0 else -1; tube('pg',[(x-sg*.10,y,-.08),(x-sg*.05,y,.10),(x+sg*.015,y,z),(x+sg*.035,y,z+.075),(x+sg*.042,y,z+.105)],[.052,.050,.044,.038,.020],dk,12,shape=lambda u,a:1+.09*math.cos(a*5)); d=prim('sph',soil,radius=.12,location=(x-sg*.07,y,-.02),segments=28,ring_count=12); d.scale=(1.2,1,.42); displace(d,.03,8,i)
        for j in range(3): t=prim('tor',th if j!=1 else rs,major_radius=.050,minor_radius=.010,location=(x+sg*.012,y,z-.030+.020*j)); t.rotation_euler=(.12*(j-1),sg*.22,0)
        ends+=[((x-sg*.02,y,z-.01),h,2*i+j) for j,h in enumerate((1.075,.62))]
    for e,h,i in ends:
        B=Vector(e); sg=1 if B.x>0 else -1; an=math.atan2(B.y,abs(B.x)); A=Vector((.02+sg*.262*math.cos(an),.262*math.sin(an),h)) if h<1 else Vector((.043+sg*(.030+.030*(i%4)/2),-.175,1.060-.012*(i%4))); vib=.010*math.sin(p*T2*2+i*1.9); n=44; mat=rs if i in (3,) else th; R0=.0150 if i%2 else .0165
        full=[A.lerp(B,j/n)+Vector((0,(-.17*math.sin(math.pi*min(1,j/n*1.25))**.7*(1-j/n) if h>1 else 0),-.020*math.sin(math.pi*j/n)+vib*math.sin(math.pi*2*j/n))) for j in range(n+1)]
        if k<=0: tube('st',full,[R0]*(n+1),mat,8,cap=False); continue
        c=.46+.07*math.sin(i*2.3); back=smooth(0,.30,k); fall=smooth(.10,.62,k)
        for P0,P1,L in ((A,B,c),(B,A,1-c)):# 끊긴 두 끝: 튕겨 말리며 물러난 뒤 바닥으로 처진다
            D=(P1-P0); ln=D.length*L; u=Vector((D.x,D.y,0)).normalized(); P=[]; pos=P0.copy()
            if P0 is A: pos=pos.lerp(Vector((A.x*1.40,A.y*1.40-.02,.05)),drop) if h<1 else pos+Vector((0,-.10,0))*min(1,k*6)
            N=36; st=ln/N; base=math.atan2(D.z,Vector((D.x,D.y,0)).length)
            for j in range(N+1):
                P.append(pos.copy()); v=j/N; ang=base+(1-fall)*back*(1.9*v*v*(1 if i%2 else 1.4))*math.sin(1.2+k*9)-fall*1.15*(1-.3*v); sw=back*1.5*v*math.sin(i*1.7+v*3)
                dv=Vector((u.x*math.cos(sw)-u.y*math.sin(sw),u.x*math.sin(sw)+u.y*math.cos(sw),0))*math.cos(ang)+Vector((0,0,math.sin(ang))); pos=pos+dv*st
                if pos.z<.035: pos.z=.035
            tube('st',P,[R0*(1-.5*j/N) for j in range(N+1)],mat,8)
    spin(-13)
OBJ={'strungpost':(strungpost,2.66,(0,0,.80))}
SNAP={'strungpost':(.04,.12,.22,.34,.47,.60,.72,.84,.94,1.0)} # 끊긴 뒤 10칸: 튕겨 물러남, 고리가 풀려 흘러내림, 바닥에 떨어짐

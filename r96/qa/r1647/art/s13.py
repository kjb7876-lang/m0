# R1647 사몽·역행·엔딩 보스 입체 (6) 다시 그린 셋: 미카엘라 성벽 · 상대 초인 진동 칼날 · 스토리텔러 바늘과 책
from brk import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
from s9 import grid,solidify,copy
def m_img(path,rough=.82,k=1.0,v=1.0): # 종이 무늬를 UV 로 입힌다(v = 밝기)
    m=M('img'); im=m.node('ShaderNodeTexImage'); im.image=bpy.data.images.load(path,check_existing=True); t=m.node('ShaderNodeTexCoord'); m.link(t.outputs['UV'],im.inputs[0]); hs=m.node('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=v; m.link(im.outputs[0],hs.inputs['Color']); m.link(hs.outputs[0],m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value=rough; m.b.inputs['Specular IOR Level'].default_value=.15
    m.link(im.outputs[0],m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=.10*k; return m
def uvgrid(name,fn,nu,nv,mat,u0=0.0,u1=1.0,flip=False): # fn(u,v) 면 + UV(그림의 위가 v=1)
    o=grid(name,fn,nu,nv,mat); me=o.data; L=me.uv_layers.new(name='UVMap'); w=nv+1
    for p in me.polygons:
        for li in p.loop_indices: i=me.loops[li].vertex_index; a,b=i//w/nu,(i%w)/nv; L.data[li].uv=(u0+(u1-u0)*(1-a if flip else a),b)
    return o
def sheet(mat,w,h,bend=.5,curl=.2,seed=0): # 휘어진 종이 한 장(가운데가 원점, x-z 평면, 앞이 -y)
    def P(u,v): x=(u-.5)*w; z=(v-.5)*h; return (x,bend*x*x*2.2/w+curl*.10*math.sin(z*9+seed)+.05*curl*math.sin(x*13+seed*2),z)
    return uvgrid('pg',P,12,14,mat)
def rampart2(f): # 미카엘라: 성벽이 상담실로 밀려 올라오고, 시곗바늘이 문틈을 가로질러 내리꽂히면 성벽이 갈라져 돌덩이로 무너진다
    st=m_stone('#1e2331','#747f96','#c6cedd',dark=False); st2=m_stone('#262a38','#868fa4','#d4dae6',dark=False); dk=m_plain('#05060a',.95,spec=.05); ir=m_steel('#050508','#1c1c24','#7a7688',rust=.02,rough=.24); go=m_gold('#1c1208','#8a662e','#e6c478',.28); inn=m_stone('#2a2c38','#6a6e80','#a8aebe',dark=False); li=m_emit('#d8a860',1.25*ramp(f,4,9)*(1-ramp(f,10.4,13)),'#1a140c')
    r=random.Random(31); up=back(ramp(f,.2,6.4),1.1); B=[]; H=.186; X0=.97
    for j in range(6):
        z=H*(j+.5); x=-X0; k=0
        while x<X0-.02:
            w=r.uniform(.25,.40) if k or j%2 else .16; w=min(w,X0-x); 
            if X0-(x+w)<.12: w=X0-x
            a,b=x,x+w; x+=w; k+=1; h=r.random()
            if z<.66 and a<.27 and b>-.27: # 문틈
                if a<-.27 and b>-.27: b=-.27
                elif a<.27 and b>.27: a=.27
                else: continue
                if b-a<.05: continue
            if j==5 and h<.10: continue
            B.append(cube(st2 if h>.62 else st,((b-a)*.965,.30+.05*r.random(),H*.95),((a+b)/2,.02*(r.random()-.5),z),((r.random()-.5)*.03,0,(r.random()-.5)*.03),bev=.022))
    for i in range(7): # 문 둘레 홍예돌
        a=math.pi*(i+.5)/7; B.append(cube(st2,(.15,.36,.13),(math.cos(a)*.315,-.02,.46+math.sin(a)*.27),(0,-a+math.pi/2,0),bev=.02))
    for i in range(6): x=-.84+.336*i; B.append(cube(st2,(.325,.42,.070),(x,0,6*H+.035),(0,0,0),bev=.018)) # 갓돌
    for i,x in enumerate((-.80,-.40,0,.40,.80)): B.append(cube(st if i%2 else st2,(.235,.34,.25+.02*(i%2)),(x,0,6*H+.07+.125),(0,0,(r.random()-.5)*.05),bev=.024)) # 총안
    G=dict(loc=(0+.012*math.sin(f*9)*(f<7),.10+.30*(1-up)+quake(f,.03,3.1),-1.62*(1-up)),rot=(0,0,.24),s=1.0)
    door=[cube(dk,(.60,.05,.80),(0,.16,.36),bev=0)] if f<12.5 else []
    if f<12.5: door.append(cube(li,(.40,.02,.60),(0,.12,.33),bev=0))
    if door: group(door,**G)
    if f<10.6: group(B,**G)
    else:
        hit=Vector((0,.1,.55)); P=[whole([group([b],**G)]) for b in B]; t=T(f,10.6)*1.22
        throw(P,t,5,c=(0,.42,.30),out=1.12,up=(-.2,1.7),spin=5.0,g=17,floor=.0,slide=.18,delay=lambda ce:.17*(ce-hit).length+.02)
    # 시곗바늘: 단두대처럼 떨어져 문틈을 비스듬히 가로지른다
    hh=[(0,-.78),(.055,-.60),(.040,-.30),(.115,-.12),(.150,.0),(.095,.13),(.046,.22),(.046,.50),(.125,.60),(.050,.72),(0,.86)]; dr=ei(ramp(f,6.6,10),2.4); o=[extr('hd',hh+[(-x,z) for x,z in hh[::-1][1:-1]],.085,ir,bev=.014),tube('he',[(x*.90,-.050,z) for x,z in hh]+[(-x*.90,-.050,z) for x,z in hh[::-1][1:]],.0125,go,6)]; q=prim('tor',go,major_radius=.105,minor_radius=.026,location=(0,-.03,0)); q.rotation_euler=(math.pi/2,0,0); o.append(q); o.append(prim('sph',go,radius=.050,location=(0,-.05,.60),segments=14,ring_count=10))
    if f>=5:
        g=group(o,(0,0,0),(0,0,0),1.12); e=node(g); put(e,(.10+.42*(1-dr),-.26,.50+1.9*(1-dr)),(0,.86-.40*(1-dr)+quake(f,.10,3.7),.18),1)
        if f>=12: fly(whole([e]),T(f,12),(.15,-.55,1.9),(1.2,2.6,.4),rest=.07,lay=(-1.35,1.45,.3),g=11)
    chunks(f,.8,12,6,inn,size=(.03,.075),speed=(1.0,2.0),up=(1.6,3.0),src=.8,life=8); chunks(f,10,20,9,inn,size=(.03,.085),speed=(1.4,3.0),up=(2.0,4.4),src=.35)
def _vblade(m,e,v,dk): # 팔뚝 진동 칼날: 등은 곧고 날은 휘었다. 뿌리가 원점, 끝이 +z, 날이 +x
    n=26; E=[]
    for i in range(n+1): t=i/n; z=.05+1.62*t; E.append((.205+.085*math.sin(t*2.9+.1)-.24*max(0,t-.72)**1.25*3.2+(.013 if i%2 else 0)*(t<.94),z))
    S=[(-.165,.05),(-.175,.60),(-.165,1.10),(-.120,1.44),(E[-1][0]-.03,1.83)]; o=[extr('bl',E+S[::-1],.070,m,bev=.016)]
    o.append(extr('ed',[(x+.016,z) for x,z in E]+[(x-.030,z) for x,z in E][::-1],.030,e,bev=0))
    o.append(extr('fu',[(-.105,.22),(.030,.22),(.050,1.18),(-.060,1.34),(-.110,1.10)],.078,dk,bev=.006))
    for k in range(5): z=.34+.185*k; o.append(extr('vn',[(-.095,z),(.030,z+.060),(.030,z+.100),(-.095,z+.040)],.086,v,bev=0))
    o.append(cube(dk,(.46,.24,.16),(.02,0,.0),bev=.03)); o.append(cube(m,(.40,.28,.06),(.02,0,.08),bev=.015))
    return o
def phaseblade2(f): # 상대 초인: 진동하는 팔뚝 칼날이 강철 바닥을 찢고 솟아 옆으로 베어 내리고, 엇갈려 솟은 두 번째 날이 되벤다. 날은 제 떨림을 못 이겨 부러진다
    m=m_steel('#1a1d25','#6a7484','#dbe3ee',rust=.0,rough=.20); dk=m_plain('#08090c',.45,spec=.5); st=m_steel('#101216','#3a414a','#98a2ae',rust=.12,rough=.42); hot=ramp(f,6,9.6); ed=m_emit('#ff6238',3.0*hot*(1-ramp(f,14.5,19))+.15,'#5a140a'); vn=m_emit('#e01e30',2.2*(1-ramp(f,14,18)),'#3a060c'); mo=m_emit('#f0480f',1.9*ramp(f,2,8)*(1-ramp(f,14.5,20.5))+.02,'#1e0a06'); D=.50; fall=ei(ramp(f,18.5,23)); inn=m_emit('#ff7a40',1.4*(1-ramp(f,13.5,17)),'#401008')
    dv=Vector((math.cos(D),math.sin(D),0)); nv=Vector((-dv.y,dv.x,0)); g=eo(ramp(f,.8,6.5),1.6); L=.74
    # 바닥의 달궈진 금: 비스듬히 뻗는다
    if g>.04 and fall<.98:
        N=26; Q=[]; 
        for i in range(N+1): u=-1+2*i/N; 
        Q=[dv*(L*g*(-1+2*i/N))+nv*(.045*math.sin(i*1.9))+Vector((0,0,.010-.03*fall)) for i in range(N+1)]; tube('sl',Q,[.006+(.040+.030*ramp(f,9,11))*math.sin(math.pi*(i+.4)/(N+.8))*(1+.35*math.sin(i*2.3+f*2.7)*(f<10))*(1-.9*fall) for i in range(N+1)],mo,8)
    # 찢겨 말려 오르는 쇠판
    for s in (-1,1):
        for i in range(5):
            u=-.72+.36*i+(.10 if s>0 else 0); c=dv*(u*L); k=back(ramp(f,7.4+.5*abs(u)*2+.3*(s>0),10.2+.6*abs(u)),1.5)*(1-fall); tr=.10*abs(math.sin(f*2.6+i*1.7+s))*ramp(f,2,6)*(f<8)
            if k<.02 and tr<.01: continue
            Lf=.40+.14*math.sin(i*2.3+s*1.1); w0=.31; A=1.75*max(0,k)+tr*2.2
            def P(a,b,c=c,A=max(.04,A),Lf=Lf,s=s,i=i,w0=w0): q=b*Lf; R=Lf/A; al=q/R; p=c+dv*((a-.5)*w0*(1-.92*b**1.5)+.05*b*math.sin(i*2.1+s))+nv*(s*(.035+R*math.sin(al))); return (p.x,p.y,R*(1-math.cos(al))+.010)
            solidify(grid('fl',P,8,14,st),.034); E_=[Vector(P(0,b/10)) for b in range(1,11)]+[Vector(P(1,b/10)) for b in range(9,0,-1)]; tube('ho',E_,[.004+.013*math.sin(math.pi*(j+.5)/len(E_)) for j in range(len(E_))],mo,6)
    for i in range(16): # 금 위에서 떨리는 쇳조각
        k=ramp(f,1.2,5)*(1-ramp(f,8,9.5)); u=-1+2*((i*.618)%1); s=(-1 if i%2 else 1)*(.04+.20*((i*.37)%1))
        if k>.05 and abs(u)<g: c=dv*(u*L)+nv*s; q=.026+.022*((i*.71)%1); cube(st,(q*2.2*k,q*1.4*k,q*k),(c.x,c.y,.03+.20*abs(math.sin(f*(1.6+.12*(i%5))+i*1.9))*k),(f*.8+i,f*.6+i*2,i),bev=.003)
    def one(t0,sg,yo,seed): # t0: 다 솟은 칸, sg: 베는 쪽
        if f<t0-3.2: return
        rise=ei(ramp(f,t0-3.2,t0),1.8); lean=-.20*(1-rise)-.10+(1.36*ei(ramp(f,t0+.3,t0+3.1),1.5)); vib=.030*math.sin(f*7.7+sg)*(f<t0+3.2); z=-1.95*(1-rise)-.06+.05*ramp(f,t0-.5,t0)*(f<t0+1); G=dict(loc=(nv.x*yo-dv.x*sg*.22,nv.y*yo-dv.y*sg*.22,z),rot=(0,0,D+(0 if sg>0 else math.pi)),s=1.0); o=_vblade(m,ed,vn,dk); a=group(o,(0,0,0),(0,lean+vib,0),1.0); t=T(f,t0+3.1); b=group([a],**G)
        if t<=0: return
        parts=cut([b],9,seed,inn,jag=.16); throw(parts,t,seed,c=(dv.x*sg*.1,-.05,.02),out=.42,up=(1.5,3.6),spin=9,g=25,floor=.0,shrink=1-ramp(f,20,23))
    one(9.8,1,-.05,3); one(12.0,-1,-.16,8)
    chunks(f,8.4,14,4,st,size=(.02,.055),speed=(1.2,2.6),up=(2.2,4.4),src=.3)
def inkhook2(f): # 스토리텔러: 이야기책이 펼쳐지면 낚싯바늘 같은 바늘들이 여백에 내리꽂히고, 그 자리에서 정해진 결말이 먹물로 자라나며 책장이 찢겨 빠져나간다
    st=m_steel('#20242c','#8a939e','#f4f8fc',rust=.03,rough=.15); lt=m_plain('#140a09',.55); ed=m_pale('#54472f','#94845f','#c0b28e',.9); th=m_plain('#7a0f1a',.6); ink=m_liquid('#010102','#08070e','#34304c',.07); ink.b.inputs['Coat Weight'].default_value=.35; T_='/tmp/r1640/sig/tex/'; sp=m_img(T_+'spread.png',v=.70,k=.6); pg=[m_img(T_+'page%d.png'%i,v=.84) for i in range(3)]
    ope=eo(ramp(f,.6,5.4),1.8); up=eo(ramp(f,0,3.4),2); br=ramp(f,10.6,15.5); split_=eo(br,1.8); fall=ei(ramp(f,17,23)); Z=.30*up; TL=.62
    for s in (-1,1): # 펼친 책: 표지와 불룩한 책장 묶음
        W,Hh=.74,.50; an=(1-ope)*1.42+.10
        def top(u,v,s=s): x=u*W; h=.050+.125*math.sin(math.pi*min(1,u*.92+.06))**.75*(1-.35*u); return (s*x*1.0,(v-.5)*2*Hh,h)
        a=uvgrid('tp',top,16,10,sp,.5,1.0 if s>0 else 0.0); L=[a]
        for v in (0,1): # 책장 묶음의 앞뒤 단면
            L.append(grid('sd',lambda u,w,v=v:(top(u,v)[0],top(u,v)[1],top(u,v)[2]*w),16,4,ed))
        L.append(grid('ou',lambda q,w:(top(1,q)[0],top(1,q)[1],top(1,q)[2]*w),10,4,ed)); L.append(cube(lt,(W+.07,2*Hh+.12,.035),(s*(W+.05)/2,0,-.020),bev=.012))
        hf=group(L,(0,0,0),(0,-s*an,0),1.0); e=node(hf); put(e,(s*.36*split_,.04,Z+.06*split_-.55*fall),(TL-.30*split_+quake(f,.05),s*.36*split_,-s*.30*split_),1.0)
    def P0(x,y): c,s=math.cos(TL),math.sin(TL); return Vector((x,.04+y*c,Z+.12+y*s)) # 책 위의 점
    for i in range(7): # 저절로 넘어가는 책장
        u=ramp(f,2.6+.75*i,5.8+.75*i)
        if 0<u<1 and f<10.5: 
            a=math.pi*(1-u); b=.5*math.sin(math.pi*u); g=uvgrid('tn',lambda p,v,a=a,b=b:(.70*p*math.cos(a+b*(1-p)*.8),(v-.5)*.94,.07+.70*p*math.sin(a+b*(1-p)*.8)),14,8,pg[i%3]); solidify(g,.006); put(g,(0,.04,Z),(TL,0,0),1)
    # 바늘 셋: 길고 굵은 쇠바늘, 끝에 미늘, 머리에 실
    ND=((-.40,.10,6.0,8.2,-.20),(.44,-.02,7.2,9.2,.24),(.04,-.16,8.0,10,.03))
    for i,(x,y,t0,t1,ln) in enumerate(ND):
        if f<t0-1.5: continue
        d=ei(ramp(f,t0-1.0,t1),1.7); tip=P0(x,y)-Vector((0,0,.17)); o=[tube('nd',[(0,0,0),(0,0,.10),(0,0,.26),(0,0,.95),(0,0,1.18),(.05,0,1.33),(.15,0,1.40),(.24,0,1.33),(.23,0,1.22)],[.005,.039,.060,.057,.052,.047,.040,.034,.023],st,16)]
        for sg in (-1,1): o.append(tube('br',[(0,0,.13),(sg*.075,0,.27),(sg*.125,0,.375)],[.039,.029,.004],st,8))
        g=group(o); t=T(f,13.0+.7*i); dirv=Vector((math.sin(ln),0,math.cos(ln))); put(g,tip+dirv*(1.9*(1-d)),(0,ln+(.05*math.sin(f*8+i)*math.exp(-(f-t1)*.6) if f>=t1 else 0),0),1.04); hd=tip+dirv*(1.9*(1-d)+1.42)
        if t>0: fly(whole([g]),t,(ln*2.6,-.3,1.6),(-.8,ln*13+1.2,.3),rest=.05,lay=(-1.45,1.2+ln,.2),g=10)
        else: tube('li',spline([hd+Vector((.10,0,-.06)),hd+Vector((.16+.05*math.sin(f+i),0,.20)),hd+Vector((.10,.05,.55)),hd+Vector((.2,.1,1.2))],14),.014,th,6)
        k=ramp(f,t1,t1+3.2) # 꽂힌 자리마다 튀는 먹물
        if 0<k<1 and f<10.4: put(group(crown(ink,.07+.12*k,.34*math.sin(k*3.14),7,i+2,lean=.7,thick=.035,wob=.3)),P0(x,y)-Vector((0,0,.02)),(TL*.7,0,0),1)
    # 먹물로 자라나는 결말: 굽어 드는 검은 가지
    for i in range(7):
        a=i*.898+.3; k=eo(ramp(f,10.2+.22*(i%4),13.4+.3*(i%3)),1.7)*(1-ei(ramp(f,14.6+.3*(i%3),18.5),1.6))
        if k>.05: b=Vector((math.cos(a)*.16,.0+math.sin(a)*.10,.18)); d=Vector((math.cos(a),math.sin(a)*.55,0)); h=1.02+.34*math.sin(i*2.1); grow('in',[b,b+d*.16+Vector((0,0,.34*h)),b+d*.40+Vector((0,0,.80*h)),b+d*.78+Vector((0,0,.92*h)),b+d*.98+Vector((0,0,.58*h)),b+d*.80+Vector((0,0,.40*h))],.092,k,ink,seed=i,tip=.02,power=.62,lump=.16)
    k=ramp(f,9.8,17)
    if 0<k<1: hh_=.78*math.sin(min(1,k*2+.06)*1.5708)*(1-ei(ramp(f,12.2,17),1.3)); put(group(crown(ink,.20+.62*eo(k,2),max(.02,hh_),13,5,lean=.62,thick=.06,wob=.3,drops=8,dropv=.5*k)),(0,-.08,.02),(0,0,0),(1.05,.70,1)); puddle(ink,(.22+.62*eo(k,2))*(1-.85*ei(ramp(f,15,21))),.045,6).location=(0,-.08,.0)
    r=random.Random(12)
    for i in range(16): # 빠져나가 흩날리는 책장
        t0=10.0+.16*(i%6); t=(f-t0)/16; a=r.uniform(-.25,3.4) if i%4 else r.uniform(3.4,6.0); v=r.uniform(1.5,2.7); vz=r.uniform(3.4,5.7); w=r.uniform(.30,.40); sx=r.uniform(-1,1); g=6.4+r.uniform(-.8,1.0)
        if t<=0: continue
        dr=(1-math.exp(-2.2*t))/2.2; x=math.cos(a)*v*dr*1.25; y=math.sin(a)*v*dr*.7; z=.42+vz*dr-g*.5*t*t; l=0
        if z<.035: z=.035; l=1
        s=(1-ramp(f,20,23)); 
        if s<.05: continue
        q=sheet(pg[i%3],w*s,w*1.32*s,.8+.5*math.sin(f*1.1+i),.6,i); solidify(q,.006); fl=1.1*math.sin(t*11+i*1.7); put(q,(x+.10*math.sin(t*8+i),y,z),((-1.45,.15*sx,i*.8) if l else (fl*.8-.25,.9*sx+fl*.5,.7*sx+t*3*sx)),1)
OBJ=dict(rampart2=rampart2,phaseblade2=phaseblade2,inkhook2=inkhook2)

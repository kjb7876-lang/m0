# R1650 맘몬 지역 셋: 금고 장부 · 동전 손아귀 · 겨울숲 가시. 닿은 뒤 굳은 채 흐려지던 것을 10~16칸에 부서지게 다시 그린다
from b9 import *
def m_note(): # 지폐: 바랜 녹회색 종이. 글자는 없다
    m=M('nt'); v=coords(m); n=nz(m,v,9,6,.6,.3); return finish(m,m.ramp(n,[(.30,hx('#7f8a68')),(.52,hx('#b4bc97')),(.75,hx('#d9dcc0'))]),.7,n,.2)
def noteblade(nt,ed,l=.80,w=.150,ink=None): # 날이 선 지폐: 네모난 종이의 아래 끝을 비스듬히 잘라 날로 세우고, 장부처럼 가로줄과 붉은 세로줄을 친다(둥근 무늬는 작은 화면에서 눈알로 읽혀 뺐다). 날끝이 -z, 원점은 가운데
    ink=ink or m_plain('#27352a',.85); red=m_plain('#7a2418',.8); Y=lambda x:.014-.030*abs(x)/w; T,B0,B1=l*.5,-l*.5,-l*.28 # 위 끝, 날의 낮은 쪽과 높은 쪽
    V=[(-w,Y(w),B0),(0,Y(0),(B0+B1)/2),(w,Y(w),B1),(w,Y(w),T),(0,Y(0),T),(-w,Y(w),T)]; o=obj('nb',V,[(0,1,4,5),(1,2,3,4)],nt,False); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.022
    L=[]; row=lambda z,x0,x1,m,r:L.append(tube('nf',[(x0,Y(x0)-.017,z),(0,Y(0)-.017,z),(x1,Y(x1)-.017,z)],r,m,5))
    row(T-.075*l/.8,-w*.86,w*.86,ink,.020) # 머리글 자리의 굵은 띠
    for k in range(5): row(T-l*(.21+.105*k),-w*.80,w*.80,ink,.0085)
    L.append(tube('nm',[(-w*.52,Y(w*.52)-.020,T-l*.15),(-w*.52,Y(w*.52)-.020,B1-.02)],.0075,red,5))
    e=[tube('ne',[V[0],V[1],V[2]],[.017,.015,.006],ed,6)]; return group([o]+e+L)
def wheel(st,go): # 금고 손잡이: 둥근 판, 바퀴살 다섯과 둥근 손잡이. 앞(-y)을 본다
    o=[prim('tor',go,major_radius=.225,minor_radius=.030,location=(0,-.17,0)),lathe('hb',[(.0,-.20),(.075,-.20),(.095,-.17),(.095,-.02),(.13,.0)],go,24)]; o[0].rotation_euler=(math.pi/2,0,0); o[1].rotation_euler=(-math.pi/2,0,0); o[1].location=(0,0,0)
    o[1].rotation_euler=(math.pi/2,0,0); o[1].scale=(1,1,-1)
    for k in range(5): a=k*1.2566+.3; c,s=math.cos(a),math.sin(a); o.append(tube('sk',[(c*.06,-.165,s*.06),(c*.30,-.165,s*.30)],.024,go,8)); o.append(prim('sph',go,radius=.052,location=(c*.315,-.165,s*.315),segments=14,ring_count=10))
    return o
VW,VH=1.10,1.34 # 장부의 너비와 키
def vaultbook(f,st,go,pa,gl,op,wh,bolt,rimk=0.0): # 쇠판 표지에 금고 손잡이가 달린 장부. op=앞표지가 열린 각, wh=손잡이 각, bolt=빗장이 나온 길이. (앞표지 묶음, 몸 묶음)
    B=[cube(st,(VW,.075,VH),(0,.20,VH/2),bev=.03),cube(pa,(VW-.13,.27,VH-.14),(.02,.035,VH/2),bev=.02),cube(st,(.085,.46,VH),(-VW/2-.01,.02,VH/2),bev=.035)]
    for k in range(9): B.append(cube(m_plain('#5a4c34',.9),(VW-.125,.006,VH-.135),(.022,-.092+.03*k,VH/2),bev=0))
    for z in (.20,.67,1.14): B.append(cube(go,(.11,.49,.085),(-VW/2-.012,.02,z),bev=.02))
    B[1].scale=(VW-.13,.10,VH-.14); B[1].location=(.02,.12,VH/2) # 속은 비어 있다: 뒷판의 금빛 앞에 선반 둘과 지폐 묶음
    for q in B[3:12]: bpy.data.objects.remove(q,do_unlink=True)
    B=B[:3]+B[12:]; iw=VW-.13; dk=m_steel('#090a0c','#262a2e','#5c6468',rust=.4,rough=.5); nt=m_note(); bn=m_plain('#6a2a1c',.8)
    g=prim('cube',gl,size=1,location=(.02,.062,VH/2)); g.scale=(iw-.03,.006,VH-.18); B.append(g)
    for x in (-iw/2+.02,iw/2-.02): B.append(cube(dk,(.05,.24,VH-.14),(.02+x,-.02,VH/2),bev=.01))
    for z in (.09,VH*.36,VH*.64,VH-.09): B.append(cube(dk,(iw,.24,.045),(.02,-.02,z),bev=.01))
    rm=m_emit('#e2a046',.75*rimk+.04,'#a8742a')
    for x in (-iw/2-.005,iw/2+.005): B.append(cube(rm,(.030,.030,VH-.10),(.02+x,-.150,VH/2),bev=.006))
    for z in (.055,VH-.055): B.append(cube(rm,(iw+.04,.030,.030),(.02,-.150,z),bev=.006))
    for r_ in range(3):
        for c_ in range(3):
            if (r_*3+c_) in (2,7): continue
            hh=(.26,.20,.24)[(r_+c_)%3]; x=.02+(c_-1)*.29; z0_=(.115,VH*.36+.025,VH*.64+.025)[r_]; B.append(cube(nt,(.235,.13,hh),(x,-.02,z0_+hh/2),(0,0,.12*((r_*2+c_)%3-1)),bev=.012)); B.append(cube(bn,(.243,.138,.05),(x,-.02,z0_+hh/2),(0,0,.12*((r_*2+c_)%3-1)),bev=.006))
    C=[cube(st,(VW,.085,VH),(VW/2,0,VH/2),bev=.03)]
    for x in (.085,VW-.085):
        for z in (.085,VH-.085): C.append(cube(go,(.19,.115,.19),(x,0,z),bev=.025))
    C.append(cube(go,(VW-.30,.10,.045),(VW/2,-.004,.085),bev=.012)); C.append(cube(go,(VW-.30,.10,.045),(VW/2,-.004,VH-.085),bev=.012))
    q=lathe('dc',[(.0,-.052),(.36,-.052),(.385,-.075),(.42,-.075),(.445,-.045),(.445,.0)],st,48); q.rotation_euler=(-math.pi/2,0,0); q.scale=(1,1,1); q.location=(VW/2,-.035,VH/2); q.rotation_euler=(math.pi/2,0,0); q.scale=(1,1,-1); C.append(q)
    q=prim('tor',go,major_radius=.415,minor_radius=.020,location=(VW/2,-.112,VH/2)); q.rotation_euler=(math.pi/2,0,0); C.append(q)
    for k in range(10): a=k*.6283; q=prim('sph',go,radius=.024,location=(VW/2+math.cos(a)*.33,-.095,VH/2+math.sin(a)*.33),segments=10,ring_count=6); C.append(q)
    C.append(group(wheel(st,go),(VW/2,-.06,VH/2),(0,wh,0)))
    for z in (.36,.67,.98): # 빗장: 책배(오른쪽)와 책등 쪽으로 튀어나온다
        if bolt>.01: C.append(tube('bo',[(VW-.10,.10,z),(VW-.02+.30*bolt,.10,z)],.052,go,16)); C.append(prim('sph',go,radius=.052,location=(VW-.02+.30*bolt,.10,z),segments=14,ring_count=8))
    c=group(C,(-VW/2,-.15,0),(0,0,-op)); return c,group(B)
NB=[(-.95,.10,-.42,2.2),(-.62,-.44,-.20,.9),(-.16,-.62,-.06,2.6),(.36,-.58,.10,.4),(.82,-.34,.26,1.7),(1.08,.12,.44,0.0),(.60,.48,.16,3.0),(-.55,.50,-.14,1.3)] # 꽂히는 자리 x,y, 기운 각, 늦는 칸
def vault2(f): # 맘몬의 금고: 금고 손잡이가 달린 장부가 솟아 열리면 지폐가 날을 세워 쏟아져 나오고, '쾅' 닫히며 빗장이 튀는 순간 둘레에 내리꽂힌다. 빗장이 부러지고 표지가 떨어져 나가 넘어간다
    st=m_steel('#0d0f12','#3c4247','#99a3a8',rust=.34,rough=.36); go=m_gold('#2a1a0a','#8a6422','#f2cc70',.28); pa=m_pale('#5c4f36','#b09c70','#dccfa6',.8); gl=m_emit('#8a3c10',.34*ramp(f,5.6,7.6)*(1-ramp(f,15,19))+.01,'#140c08'); nt=m_note(); ed=m_emit('#ff5a3a',(.15+2.0*ramp(f,7.6,9.4))*(1-ramp(f,12,16)),'#5a1a10')
    up=eo(ramp(f,.2,5.6),2.4); fall=ei(ramp(f,19,23)); op=2.05*sm(ramp(f,5.2,8.0))*(1-ei(ramp(f,8.8,10),2.2)); wh=-5.0*sm(ramp(f,2.6,5.8))+7.5*eo(ramp(f,9.9,12.6),2); bolt=eo(ramp(f,9.8,10.7)); qk=quake(f,.05); F1=11.3; z0=-1.5*(1-up)-.9*fall; ya=-.26
    c,b=vaultbook(f,st,go,pa,gl,op,wh,bolt,ramp(f,5.4,7.2)*(1-ramp(f,15,19)))
    if f<F1: g=group([c,b],(0,.10,z0+.05*math.sin(math.pi*ramp(f,8.8,10))),(-.05+qk*.5,qk,ya),1)
    else: # 표지가 뜯겨 앞으로 넘어져 눕고, 몸은 뒤로 기울다 옆으로 쓰러진다
        g=group([c,b],(0,.10,z0),(-.05+qk*.5,qk,ya),1); bpy.context.view_layer.update(); mc=whole([c]); mb=whole([b]); t=(f-F1)/16
        fly(mc,t,(-1.55,-1.15,2.0),(-7.6,1.6,.5),g=22,rest=.10-.9*fall*.3,lay=(-1.50,.10,-.55),bounce=.20); mc[0].location.z-=.7*fall
        u=ei(ramp(f,F1+.2,15.4),1.9); wb=math.exp(-max(0,f-15.4)*.9)*math.sin(max(0,f-15.4)*3)*.05; e,ce,_=mb; P=Vector((.52,.20,0)); R=RY(1.42*u-wb); e.location=P+R@(ce-P); e.rotation_euler=R.to_euler(); e.location.x-=.62*u; e.location.z-=.7*fall
        def note(at,s,mat,seed,rot=0,flat=1): q=noteblade(nt,ed,s*4.2,s*1.15); put(q,at,(rot*1.3+seed,rot*.9+seed*2,seed*1.7)); return q
        chunks(f,F1+.2,9,77,nt,size=(.09,.13),speed=(1.4,3.0),up=(3.2,5.2),src=.35,life=10,make=note)
        for k in range(4): # 부러져 튀는 빗장
            t2=(f-F1+.4-.15*k)/16; q=tube('bb',[(-.17,0,0),(.17,0,0)],.050,go,14); p=whole([put(q,(.52+.06*k,-.05,.36+.30*(k%3)),(0,.2*k,ya))]); fly(p,t2,(2.0+.5*k,-.9+.55*k,2.4-.4*k),(3,9-3*k,4),g=22,rest=.05,lay=(0,0,.9*k),bounce=.30); p[0].location.z-=.5*fall
    # 지폐 칼날: 열린 틈에서 부챗살로 솟아 바깥을 겨누다가, 돌아서 날끝을 아래로 하고 내리꽂힌다
    for i,(x,y,ti,dl) in enumerate(NB):
        g_=eo(ramp(f,5.9+dl*.35,8.0+dl*.25),2.4); 
        if g_<=.02: continue
        fs=9.45+.32*((i*5)%8)/8*2.2; a=(i-3.5)/3.5*1.25; src=Vector((.05,-.10,.75)); fan=Vector((math.sin(a)*1.02,-.10+y*.35,.86+math.cos(a)*.86)); c0=src.lerp(fan,g_); v=ei(ramp(f,fs-.9,fs),1.8); u=sm(ramp(f,8.0+dl*.12,fs-.3)); L=.80
        tip_=Vector((x,y,-.12)); d=Vector((math.sin(ti),0,-math.cos(ti))); gd=tip_-d*(L*.5); c1=c0.lerp(Vector((x*1.02,y,1.55)),u*.7).lerp(gd,v); an0=a+math.pi # 처음에는 날끝이 바깥(위)
        an1=-ti; an0=(an0+math.pi)%(2*math.pi)-math.pi if False else (a+math.pi if a<0 else a-math.pi); w_=max(0,f-fs); q=.11*math.sin(w_*3.4+i)*math.exp(-w_*.6)*(f>=fs); dr=.75*ei(ramp(f,13.2+.35*((i*3)%5),17.4))*(1 if x>0 else -1)
        put(noteblade(nt,ed,L*1.0),c1-Vector((0,0,.55*ei(ramp(f,18.6,22.6)))),(0,an0+(an1-an0)*u+q+dr,.45*(1-u)*(1 if i%2 else -1)),(1.12,1,1.0))
        if f>=fs: at((x,y,0),chunks,f,fs,3,i+31,m_stone('#0c0c0e','#2c2b2e','#6c6a68'),size=(.025,.055),speed=(.8,1.8),up=(1.6,3.0),src=.10,life=8)
def coin3(go,dk,r=.15,th=.052): # 동전: 앞뒤가 똑같이 여우의 눈(세로로 갈라진 눈동자). 축은 z
    o=[lathe('cn',[(.0,-th*.30),(r*.76,-th*.30),(r*.82,-th*.5),(r*.95,-th*.5),(r,-th*.35),(r,th*.35),(r*.95,th*.5),(r*.82,th*.5),(r*.76,th*.30),(.0,th*.30)],go,26)]
    if r>.12:
        for s in (-1,1): q=extr('ey',[(-r*.56,0),(-r*.26,r*.27),(0,r*.35),(r*.26,r*.27),(r*.56,0),(r*.26,-r*.27),(0,-r*.35),(-r*.26,-r*.27)],th*.16,go,bev=0); q.rotation_euler=(math.pi/2,0,0); q.location=(0,0,s*th*.34); p=extr('pu',[(0,r*.32),(r*.075,0),(0,-r*.32),(-r*.075,0)],th*.16,dk,bev=0); p.rotation_euler=(math.pi/2,0,0); p.location=(0,0,s*th*.46); o+=[q,p]
    return group(o)
def grasp2(f): # 소년 맘몬: 여우 눈이 새겨진 큰 동전이 떠서 돌고, 동전이 쌓인 다섯 손가락이 둘레에서 솟아 활짝 벌어졌다가 큰 동전을 '꽉' 움켜쥔다. 힘이 다하면 손가락은 동전으로 무너져 구르고, 큰 동전은 휘돌다 눕는다. 던져도 늘 같은 뒷면이다
    go=m_gold('#241405','#8e621c','#ffd878',.24); g2=m_gold('#1c0f04','#6a4612','#d8a848',.32); dk=m_plain('#120803',.5); r=random.Random(5); n=11; B=[]; F0=11.1
    for k in range(5):
        a=[-2.40,-.74,.38,1.57,2.76][k]; R0=(.88,.88,.84,.68,.84)[k]; ca,sa=math.cos(a),math.sin(a)*.80; dl=(.5,.2,0,.3,.9)[k]; g=eo(ramp(f,.2+dl,6.0+dl*.6),1.9); opn=sm(ramp(f,5.6,8.2))*(1-ei(ramp(f,8.4,10),2.4)); cl_=ei(ramp(f,8.4,10),2.4); sq=.16*math.sin(ramp(f,10.1,11.3)*math.pi)
        base=.10+.46*opn-.12*cl_; bend=(-.34-.05*opn)-(1.08+sq)*cl_; seg=.118; P=[Vector((ca*R0,sa*R0,-.05))]; T_=[] # 마디 셋. 각은 바깥(+)·안쪽(-)
        for i in range(n):
            u=i/(n-1); an=base+bend*(sm(cl((u-.20)/.28))*.75+sm(cl((u-.58)/.26))*.95); d=Vector((ca*math.sin(an),sa*math.sin(an),math.cos(an))); T_.append(d); P.append(P[-1]+d*seg)
        for i in range(n):
            j=i-(1-g)*n # 땅에서 밀려 올라온다
            if j<-1.2: continue
            jj=max(0,j); q=int(min(n-1,jj)); w=jj-q; p=P[q].lerp(P[q+1],w)+Vector((0,0,min(0,j)*seg)); d=T_[q]; rr=.215-.075*(i/(n-1))**1.4; tw=(i*2.4+k)+(.3*f if f<9 else 0); jit=Vector((r.uniform(-1,1),r.uniform(-1,1),0))*.020
            B.append((k,i,p+jit,d,rr,tw,a))
    for (k,i,p,d,rr,tw,a) in B:
        c=coin3(go if (i+k)%3 else g2,dk,rr,.108); q=d.to_track_quat('Z','Y')@Quaternion((0,0,1),tw); t0=F0+.13*(10-i)+.30*((k*3)%5)/4; t=(f-t0)/16; rnd=random.Random(k*31+i); sh=1-ei(ramp(f,19.6+rnd.uniform(0,1.4),22.8),1.6)
        if sh<.05: continue
        c.rotation_mode='QUATERNION'
        if t<=0: c.location=p; c.rotation_quaternion=q; c.scale=(sh,)*3; continue
        roll=rnd.random()<.30 and i>2; th=a+rnd.uniform(-.8,.8); sp=rnd.uniform(.3,1.1) if not roll else rnd.uniform(.9,1.5); v=Vector((math.cos(th)*sp,math.sin(th)*sp*.7,rnd.uniform(-.2,1.8))); g_=27; rest=rr if roll else .055+.075*(i%3==0); tl=(v.z+math.sqrt(max(0,v.z*v.z+2*g_*max(.001,p.z-rest))))/g_; s=min(t,tl); x=p+Vector((v.x*s,v.y*s,0)); z=p.z+v.z*s-.5*g_*s*s
        if roll: # 모로 서서 구르다 눕는다: 축은 가는 방향에 직각
            w=max(0,t-tl); x+=Vector((v.x,v.y,0))*.36*(1-math.exp(-w*2.6)); ax=Vector((-math.sin(th),math.cos(th),0)); f0=ax.to_track_quat('Z','Y'); spn=Quaternion((0,0,1),-(sp*.36*(1-math.exp(-w*2.6)))/rr); lay=ei(ramp(t-tl,.14,.30),1.6); q1=f0@spn; z=max(z,rest) if t<tl else rest*(1-lay)+.055*lay; q2=Quaternion((0,0,1),tw); u=min(1,t/max(.03,tl)); c.rotation_quaternion=q.slerp(q1,u).slerp(q2,lay)
        else:
            u=min(1,t/max(.03,tl)); w=max(0,t-tl); b=abs(math.sin(min(math.pi,w*20)))*.08*(w*20<math.pi); z=max(z,rest)+b; q2=Quaternion(Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),0)).normalized(),rnd.uniform(-.30,.30))@Quaternion((0,0,1),tw); x+=Vector((v.x,v.y,0))*.12*(1-math.exp(-w*6)); c.rotation_quaternion=q.slerp(q2,u)
        c.location=(x.x,x.y,z-.16*ei(ramp(f,19.5,23))); c.scale=(sh,)*3
    # 큰 동전: 서서 돌다가 닿는 순간 여우 눈을 이쪽으로 보이며 멎고, 풀려나면 휘돌며 눕는다
    RB=.50; big=big_coin(go,g2,dk,RB,ramp(f,6.5,10)*(1-ramp(f,13.5,18))); up=eo(ramp(f,1.2,6.0),2.2); sh=1-ei(ramp(f,20.2,23),1.6)
    if sh>.05 and up>.02:
        big.rotation_mode='QUATERNION'; fr=Quaternion((1,0,0),math.pi/2); f1=11.9; f2=17.4 # 눈이 -y 를 본다
        if f<f1: spz=(1-eo(ramp(f,1.0,9.9),2.0))*17.0+.10*math.sin((f-10)*3)*math.exp(-max(0,f-10)*.9)*(f>=10); big.rotation_quaternion=Quaternion((0,0,1),spz-.18)@fr; big.location=(0,-.02,-RB-.1+up*(2*RB+.30)+.10*math.sin(f*.8)*(f<8)*up)
        else: # 눕기: 기운 각이 줄수록 도는 게 빨라진다
            u=ramp(f,f1,f2); ti=math.pi/2*(1-u**1.25)*(1-.0)+.0; pr=2.2*(u*2.2)**2.1; ax=Quaternion((0,0,1),pr-.18); z=RB*math.sin(ti)+.05*math.cos(ti)+.18*(1-ramp(f,f1,f1+.9)**2); big.rotation_quaternion=ax@Quaternion((1,0,0),ti)@Quaternion((0,0,1),-pr*.8); big.location=(0,-.02,z+.02+.05*(1-u)-.12*ei(ramp(f,20,23)))
        big.scale=(sh,)*3
def big_coin(go,g2,dk,r,hot): # 큰 동전: 두툼한 테, 톱니 결, 가운데 여우 눈(세로 눈동자는 붉게 달아오른다)
    th=.115; em=m_emit('#ff5426',.25+3.0*hot,'#5a160a'); am=m_emit('#e8902a',.12+.9*hot,'#6a3a10'); o=[lathe('cn',[(.0,-th*.26),(r*.78,-th*.26),(r*.83,-th*.5),(r*.96,-th*.5),(r,-th*.35),(r,th*.35),(r*.96,th*.5),(r*.83,th*.5),(r*.78,th*.26),(.0,th*.26)],go,48)]
    for i in range(36): a=i*.17453; q=prim('cube',g2,size=1,location=(math.cos(a)*r,math.sin(a)*r,0)); q.scale=(.022,.030,th*.72); q.rotation_euler=(0,0,a); o.append(q)
    for s in (-1,1):
        L=lambda k:[(x*r*k,z*r*k) for x,z in [(-.70,-.10),(-.44,.18),(-.14,.33),(.18,.33),(.46,.20),(.74,.06),(.46,-.16),(.14,-.28),(-.18,-.28),(-.46,-.20)]]
        q=tube('lid',[Vector((x,-z,s*th*.32)) for x,z in L(1.0)+L(1.0)[:2]],.026,g2,8); o.append(q); q=extr('ir',L(.92),.012,am,bev=0); q.rotation_euler=(math.pi/2,0,0); q.location=(0,0,s*th*.30); o.append(q)
        p=extr('pu',[(0,r*.33),(r*.10,r*.02),(0,-r*.30),(-r*.10,r*.02)],.02,dk,bev=0); p.rotation_euler=(math.pi/2,0,0); p.location=(0,0,s*th*.37); o.append(p); p=extr('pv',[(0,r*.22),(r*.045,0),(0,-r*.20),(-r*.045,0)],.02,em,bev=0); p.rotation_euler=(math.pi/2,0,0); p.location=(0,0,s*th*.44); o.append(p)
        for k in range(12): a=k*.5236; o.append(prim('sph',g2,radius=.020,location=(math.cos(a)*r*.70,math.sin(a)*r*.70,s*th*.28),segments=8,ring_count=6))
    return group(o)
BR=[ # 겨울나무 줄기: 밑동, 조종점, 굵기, 늦는 칸
 ((-.06,.04),[(-.20,.46),(-.10,.98),(-.42,1.56)],.150,0),((.10,-.02),[(.30,.44),(.62,.86),(.74,1.46)],.130,.5),((.02,-.10),[(.16,.52),(.06,1.06),(.26,1.72)],.105,.9)]
def m_ice(k): # 얼음: 속은 짙은 청회색, 모서리는 희게 빛난다
    m=M('ice'); lw=m.n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.35; v=coords(m); n=nz(m,v,7,5,.6,.4); u=m.math('ADD',m.math('MULTIPLY',lw.outputs['Facing'],.72),m.math('MULTIPLY',n,.38)); c=m.ramp(u,[(.10,hx('#1c2c3a')),(.32,hx('#4a6476')),(.54,hx('#94aebd')),(.80,hx('#eef6fa'))]); m.link(c,m.b.inputs['Base Color']); m.link(c,m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=.10+.55*k; m.b.inputs['Roughness'].default_value=.14; return m
def crys(out,p,d,l,w,ic): # 육각 결정 하나
    if l<.03: return
    d=Vector(d).normalized(); p=Vector(p)-d*.03; e=tube('ic',[p,p+d*l*.18,p+d*l*.70,p+d*l],[w*.55,w,w*.80,.003],ic,6); [setattr(q,'use_smooth',False) for q in e.data.polygons]; out.append(e)
def frost2(f): # 겨울숲: 눈더미를 뚫고 검은 가시나무가 솟는다. 닿는 순간 가지마다 얼음 가시가 터져 돋고, 얼음 무게를 못 이긴 나무가 밑동에서 꺾여 양옆으로 쓰러지며 얼음이 산산이 부서진다
    wd=m_plain('#14100f',.85); wd=m_stone('#0c0a0a','#2a2322','#5e5350',dark=False); k=ramp(f,8.8,10.2)*(1-ramp(f,12,17)); ic=m_ice(k); sn=m_pale('#4a5c6a','#93a9b8','#d6e4ec',.85); fall=ei(ramp(f,19,23)); F0=10.9; O=[[],[],[]]; sw=.10*sm(ramp(f,6.4,8.6))*(1-ei(ramp(f,8.6,10),2.2))+.05*math.sin((f-10)*2.4)*math.exp(-max(0,f-10)*.7)*(f>=10); rn=random.Random(9)
    def bough(j,P0,C,rr,g,seed,lev,y): # 가지 하나와 그 가시·얼음
        c=[P0]+[(P0[0]+(x-P0[0])+sw*(z*.55),P0[1]*(1-.2*q)+y*z*.5,z) for q,(x,z) in enumerate(C)] if lev==0 else C; o=grow('t',c,rr,g,wd,seed,n=56,tip=.010,power=.72,seg=12,lump=.16); 
        if not o: return []
        O[j].append(o); return spline(c,56)
    for j,((x0,y0),C,rr,dl) in enumerate(BR):
        g=.72*eo(ramp(f,.3+dl,6.6+dl*.4),1.8)+.28*eo(ramp(f,8.4,10),2.6); P=bough(j,(x0,y0,-.14),C,rr,g,j+3,0,(.10,-.12,-.30)[j]); 
        if not P: continue
        subs=[(18,-1,.62),(27,1,.66),(36,-1,.52),(44,1,.40)]; ice=eo(ramp(f,9.3+.2*j,10.9+.2*j),2.4)*(1-.80*ramp(f,F0+(0,.45,1.0)[j]*.7+2.5,F0+(0,.45,1.0)[j]*.7+4.6))
        W=[(P,rr,g,1.0)]
        for q,(i,sd,l) in enumerate(subs): # 곁가지: 위로 휜 갈고리
            if g*55<i+2: continue
            sd=sd*(1 if j!=1 else -1); b=P[i]; g2=eo(ramp(f,2.6+q*.7+dl,7.4+q*.6),1.8)*.7+.3*eo(ramp(f,8.6,10.2),2.4); d=(sd*l*.62,(-.22 if q%2 else .12)*l,l*.40); C2=[(b.x,b.y,b.z),(b.x+d[0]*.5,b.y+d[1]*.6,b.z+d[2]*.30),(b.x+d[0]+sw*.3,b.y+d[1],b.z+d[2]*.95),(b.x+d[0]*1.12+sw*.5,b.y+d[1],b.z+d[2]*1.75)]; Q=bough(j,None,C2,rr*.50*(1-i/70),g2,j*7+q,1,0)
            if Q: W.append((Q,rr*.50*(1-i/70),g2,.75))
        for (Q,r1,g1,m) in W: # 검은 가시와 얼음 가시
            L=len(Q); 
            for i in range(7,int(L*g1)-3,8 if m==1 else 12):
                a=i*2.4+j; tg=(Q[min(i+2,L-1)]-Q[i-2]).normalized(); d=Vector((math.cos(a),-.6*abs(math.sin(a))-.1,math.sin(a)*.8+.15)); d=(d-tg*d.dot(tg)*.7).normalized(); s=r1*(1-i/L)**.72; O[j].append(thorn(Q[i]+d*s*.7,d,.13*m+.03,.030*m+.004,wd))
            if m==1: # 얼음 결: 닿기 앞서 밑동에서 가지 가운데까지 줄기를 타고 오른다
                up_=.60*eo(ramp(f,7.2,10.4),1.8)*(1-ramp(f,15,19)); e2=int((L-1)*min(up_,g1*.8))
                for q,(sx,w0) in enumerate([(-.45,.030),(.30,.036),(.02,.022)]):
                    e3=int(e2*(1,.86,.70)[q]); 
                    if e3>6: O[j].append(tube('iv',[Q[i]+Vector((sx*r1*(1-i/L)**.72*(1+.35*math.sin(i*.55+q*2)),-r1*(1-i/L)**.72*.93,0)) for i in range(2,e3,2)],[w0*(1-.8*i/e3)+.004 for i in range(2,e3,2)],ic,6))
                for i in range(5,e2,6): sd_=1 if (i//6)%2 else -1; crys(O[j],Q[i]+Vector((sd_*r1*.55,-.04,0)),(sd_*.85,-.35,.62),(.20+.05*(i%3))*(1-.35*i/L),.042,ic)
            if ice>.04: # 얼음: 가지 끝에 큰 결정이 뭉쳐 돋고, 가운데에 하나씩
                e_=min(L-1,max(3,int(L*g1)-1)); tg=(Q[e_]-Q[e_-3]).normalized(); sd=tg.cross(Vector((0,1,0))).normalized()
                for q,(a,hl,wd_) in enumerate([(.06,.60,.072),(.75,.27,.050),(-.70,.31,.054)]): crys(O[j],Q[max(2,e_-3-3*q)],(tg*math.cos(a)+sd*math.sin(a)+Vector((0,-.18*(q%2),0))),hl*(.55+.45*m)*ice,wd_*(.7+.3*m),ic)
                for q in range(9 if m==1 else 5,max(6,e_-2),9): crys(O[j],Q[q]-Vector((0,.02,r1*.4)),(.10*(-1)**q,-.05,-1),(.17+.13*((q*5+j)%4)/3)*ice*(.7+.3*m),.034,ic) # 매달린 고드름
                i=int(L*g1*.52); tg=(Q[i+2]-Q[i-2]).normalized(); sd=tg.cross(Vector((0,1,0))).normalized()*(1 if (j+int(r1*1000))%2 else -1); crys(O[j],Q[i],sd*.9+tg*.55+Vector((0,-.3,0)),.40*m*ice,.066*m,ic); crys(O[j],Q[max(2,i-5)],sd*-.8+tg*.4+Vector((0,-.3,0)),.27*m*ice,.052*m,ic)
    # 눈더미
    gs=eo(ramp(f,.0,3.6)); 
    for i in range(7): a=i*.9+.2; R=.16+.30*(i%2)+.10*(i%3); q=prim('sph',sn,radius=.24*gs+.001,location=(math.cos(a)*R,math.sin(a)*R*.8,-.03-.12*fall),segments=20,ring_count=12); q.scale=(1.25,1.0,.46*(1-.4*ramp(f,17,23))); displace(q,.05,5,i)
    if f>=8.8: ices(ic,1.15*eo(ramp(f,9.2,10.6),2.4)*(1-ei(ramp(f,14.5,19.5))),n=12,seed=.4)
    bpy.context.view_layer.update()
    if f<F0:
        for L in O: group(L)
        return
    for j,(L,hz,ang,lay,dly) in enumerate(zip(O,(.34,.30,.42),(-.72,.78,.50),(-1.46,1.50,1.40),(0,.45,1.0))): # 꺾인 윗동은 옆으로 넘어가 땅에 부딪히고, 부딪힌 자리에서 얼음이 튄다
        hv=halves(L,(0,0,hz),(-.18 if ang<0 else .18,0,1),m_plain('#8f7c6c',.8)); 
        if not hv[0]: continue
        e,ce,sz=hv[0]; piv_=(-.10 if ang<0 else .24,0,hz*.9); f1=F0+dly*.7; f2=f1+1.9; sg=1 if ang>0 else -1
        l=tip((e,ce,sz),f,f1,f2,piv_,ang,(sg*1.5,-.35,-1.4),.17,lay,g=30,dz=-.55*fall,wob=.05,hop=.05); hx_=piv_[0]+sg*.95
        def isl(at_,s,mat,seed,rot=0,flat=1): q=tube('is',[(0,0,-s*1.5),(0,0,0),(0,0,s*1.7)],[.003,s*.60,.003],ic,5); [setattr(p,'use_smooth',False) for p in q.data.polygons]; put(q,at_,(rot,rot*.7,seed)); return q
        at((hx_*.86,-.08,0),chunks,f,l-.2,13,40+j,ic,size=(.07,.15),speed=(1.2,2.8),up=(2.2,4.6),src=.45,make=isl); at((hx_*.8,-.08,0),chunks,f,l,6,60+j,wd,size=(.03,.07),speed=(1.0,2.0),up=(1.6,3.2),src=.35)
        if hv[1]: hv[1][0].location.z-=.75*fall
OBJ={k:globals()[k] for k in ('vault2','grasp2','frost2')}

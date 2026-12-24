# 사몽·역행·엔딩 보스 고유 스킬 입체 (3) : 상대 초인 · 검은 명령선 · 페르소나 · 총지배인
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
from s6 import hwando
from s9 import grid,solidify,copy,mixh,facemask
def cut(o,fn): # fn(면 중심)이 참인 면을 지운다
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); L=[p for p in bm.faces if fn(p.calc_center_median())]; bmesh.ops.delete(bm,geom=L,context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def bent(P,r=.13,n=7): # 직각으로 꺾이는 길: 모서리만 살짝 둥글다
    P=[Vector(p) for p in P]; O=[]
    def seg(a,b): L=(b-a).length; m=max(2,int(L/.05)); return [a.lerp(b,i/m) for i in range(m)]
    last=P[0]
    for i in range(1,len(P)-1):
        a=(P[i-1]-P[i]).normalized(); b=(P[i+1]-P[i]).normalized(); q=min(r,(P[i-1]-P[i]).length*.45,(P[i+1]-P[i]).length*.45); s,e=P[i]+a*q,P[i]+b*q; O+=seg(last,s)+[(s*(1-t)**2+P[i]*2*t*(1-t)+e*t*t) for t in [k/n for k in range(n)]]; last=e
    return O+seg(last,P[-1])+[P[-1]]
def phaseblade(f): # 상대 초인: 진동하는 팔뚝 칼날이 강철 바닥 아래에서 호를 그리며 솟아 판을 가른다. 벤 자리는 녹아 말려 올라간다
    bk=m_steel('#030305','#15171c','#5c6472',rust=.0,rough=.20); st=m_steel('#14161a','#3c4248','#8a929a',rust=.10,rough=.46); dk=m_plain('#050506',.7); an=-1.42+2.90*(ei(ramp(f,5.6,10.2),1.9)*.52+eo(ramp(f,10.2,15.2),1.7)*.48); vib=.035*math.sin(f*7.3)*(f<14); hot=ramp(f,7.5,10)*(1-ramp(f,13,19)); ed=m_emit('#ff5a3a',2.6*(1-ramp(f,14,18))+.2,'#5a1008'); ven=m_emit('#d01828',.6+1.5*hot,'#3a060c'); mol=m_emit('#e03c10',.10+1.5*hot,'#2a0a04'); fall=ei(ramp(f,18,23)); PZ=-.45; px=-.30*math.sin(an)
    cutx=cl(px+.45*math.tan(cl(an,-1.25,1.25))*.95,-1.05,1.05) if f>7 else -1.2 # 칼날이 지난 자리
    op=lambda x:eo(ramp(cutx-x,-.05,.75))
    # 칼날이 지난 줄을 따라 바닥 쇠판이 안에서 밖으로 찢겨 말려 일어선다(지나가기 전에는 아무것도 없다)
    nf=6
    for sy in (-1,1):
        for i in range(nf):
            xc=-.90+1.80*(i+.5)/nf+(.10 if sy>0 else -.04); k=op(xc)
            if k<.03: continue
            r_=1+.22*math.sin(i*2.7+sy); Lf=(.60+.16*math.sin(i*1.9+sy*2))*(.25+.75*k)*(1-.9*fall); A=(1.35+.35*r_)*back(k,1.4); w0=.36; yb=sy*.10
            def P(u,v,xc=xc,A=A,Lf=Lf,sy=sy,yb=yb,k=k,i=i): c=A/Lf; q=v*Lf; w=w0*(1-v**1.7*.92)*(1+.10*math.sin(v*11+i)); t0=.62; return (xc+(u-.5)*w+.10*v*math.sin(i*2.1+sy),yb+sy*((1-math.cos(c*q))/c*.95+.05*q),math.sin(c*q)/c+.012*math.sin(u*7+v*9+i))
            p=solidify(grid('fl',P,10,16,st),.040); L=[p]; E=[Vector(P(0,v/12)) for v in range(3,13)]+[Vector(P(1,v/12)) for v in range(11,2,-1)]; L.append(tube('ho',[e+Vector((0,-.006,0)) for e in E],[.004+.017*math.sin(math.pi*(j+.5)/len(E)) for j in range(len(E))],mol,6)); put(group(L),(0,0,-.05-.5*fall),(0,0,0),1)
    E=[Vector((x,.02*math.sin(x*19),.012)) for x in [-1.0+2.0*j/40 for j in range(41)] if op(x)>.02]
    if len(E)>3: tube('gl',E,[.012+.075*math.sin(math.pi*(j+.3)/(len(E)+.3))*(1-ramp(f,14,19)) for j in range(len(E))],mol,8)
    for i in range(12): # 틈 가장자리에 들린 조각
        x=-.95+1.9*i/11; k=op(x)*(1-fall); sy=-1 if i%2 else 1
        if k>.05: q=cube(st,(.15*k,.10*k,.035),(x,sy*(.26+.05*(i%3)),.03),(sy*-.5*k,.3*math.sin(i*2),i*.9),bev=.006)
    pr=eo(ramp(f,.6,6.2),1.5)*(1-ramp(f,8.5,11)) # 칼날이 나오기 전: 바닥 아래에서 떨리는 날이 쇠판을 줄 따라 달구고 들썩이게 한다
    if pr>.02:
        x1=-1.02+2.04*ramp(f,.6,6.4); m0=m_emit('#e8481a',1.3+.5*math.sin(f*5.1),'#3a0c04'); J=[-1.02+(x1+1.02)*j/46 for j in range(47)]
        tube('pl',[Vector((x,.035*math.sin(x*17+f*2.9),.020+.030*abs(math.sin(x*11-f*3.7)))) for x in J],[(.010+.034*math.sin(math.pi*min(1,(j+1)/47))*(.55+.45*math.sin(j*1.3+f*4.1)**2))*pr for j in range(47)],m0,8)
        for i in range(26): # 떨림에 튀어 오르는 쇳조각과 못
            x=-.98+1.96*((i*.618)%1); 
            if x>x1+.05: continue
            sy=(-1 if i%2 else 1)*(.05+.26*((i*.37)%1)); z=.03+(.10+.20*((i*.53)%1))*abs(math.sin(f*(1.5+.13*(i%5))+i*1.9)); s_=(.026+.026*((i*.71)%1))*pr; q=cube(st if i%3 else bk,(s_*2.2,s_*1.3,s_*.9),(x,sy,z),(f*.8+i,f*.6+i*2,i),bev=.003)
        for i in range(7): # 줄을 따라 살짝 들리는 쇠판
            x=-.86+.29*i; k=ramp(x1-x,0,.4)*pr*(.55+.45*math.sin(f*4.7+i*2.2))
            if k>.04:
                for sy in (-1,1): cube(st,(.25,.17,.028),(x+.05*sy,sy*(.13+.01*(i%3)),.018+.060*k),(-sy*.42*k,.05*math.sin(i+f*3),.05*math.sin(i*3)),bev=.006)
    # 칼날
    def blade(m,e,v,full=True):
        n=30; U=[];W=[]
        for i in range(n+1): t=i/n; z=.10+1.60*t; c=.34*math.sin(t*2.3)-.10*t; w=.27*(1-t)**.55*(1-.25*math.sin(t*9)*.18)+.004; tooth=(.016 if i%2 else 0)*(t<.95); U.append((c+w*.62+tooth,z)); W.append((c-w,z))
        o=[extr('bl',U+W[::-1],.075,m,bev=.016),extr('ed',[(a+.014,b) for a,b in U]+[(a-.022,b) for a,b in U][::-1],.034,e,bev=0)]
        if full:
            for k in range(4): t=.34+.13*k; z=.10+1.60*t; c=.34*math.sin(t*2.3)-.10*t; q=extr('vn',[(c-.10,z-.02),(c+.03,z+.05),(c+.03,z+.075),(c-.10,z+.005)],.085,v,bev=0); o.append(q)
            o.append(cube(m,(.42,.24,.34),(.02,0,.12),(0,.1,0),bev=.05)); o.append(cube(dk,(.30,.27,.05),(.04,0,.30),(0,.1,0),bev=.01))
        return o
    if 6.9<f<15: g=group(blade(bk,ed,ven)); e=node(g); put(e,(px,vib*.3,PZ),(0,an+vib,0),1.0)
    a2=1.50-3.0*(ei(ramp(f,10.4,13.0),1.5)*.55+eo(ramp(f,13.0,16.6),1.6)*.45) # 되돌아 베는 두 번째 날
    if 10.9<f<17.5: g=group(blade(bk,ed,ven)); e=node(g); put(e,(-.30*math.sin(a2),-.16+vib*.3,PZ-.04),(.16,a2-vib,math.pi),(1.0,1.0,1.0)); e.rotation_euler=(-.16,-a2,math.pi)
    chunks(f,8.6,16,4,st,size=(.02,.06),speed=(1.2,2.8),up=(2.0,4.4),src=.35)
def cmdwire(f): # 검은 명령선: 직각으로만 꺾이는 검은 전선이 기어 올라 붉은 신호를 실어 나르고, 가시 돋친 플러그가 내리꽂힌다. 한가운데가 끊기면 두 끝이 몸부림치다 늘어진다
    bk=m_plain('#08080a',.42,spec=.5); bk2=m_plain('#1a0c0e',.45,spec=.45); jo=m_steel('#0c0c0e','#33343a','#8a8c94',rust=.05,rough=.3); hot=ramp(f,3,9)*(1-ramp(f,12,17)); em=m_emit('#e01020',.5+2.2*hot,'#5a0610'); fl=m_stone('#121214','#36363a','#6c6c72'); g=eo(ramp(f,.2,7.4),1.6); dr=ei(ramp(f,7.8,10),2.4); br=eo(ramp(f,11.0,12.4)); limp=ei(ramp(f,12.2,18.5),1.5); fall=ei(ramp(f,18.5,23)); PZ=1.40*(1-dr)+.10
    A=bent([(-1.02,.22,-.20),(-1.02,.22,.52),(-.50,.16,.52),(-.50,.16,1.12),(.04,.08,1.12),(.04,.08,1.76),(.58,0,1.76),(.58,-.04,PZ+.42)],.11); n=len(A); m=max(8,int(n*g)); mid=int(n*.50)
    def limpq(i): # 늘어진 자리: 바닥에 구불구불
        u=i/n; s=-1 if i<mid else 1; k=(mid-i)/mid if i<mid else (i-mid)/(n-mid); return Vector((-.12-.90*k+.05*math.sin(i*.35),-.10+.30*math.sin(i*.16+1),.05)) if i<mid else Vector((.12+.50*k+.07*math.sin(i*.4),-.42+.34*k+.16*math.sin(i*.2),.05+.45*max(0,k-.72)))
    def at(i):
        p=A[i]; 
        if br>0:
            d=abs(i-mid)/n; wh=math.exp(-d*5.2)*br*(1-limp); s=-1 if i<mid else 1; p=p+Vector((s*.30*wh+.22*wh*math.sin(f*2.3+d*22),-.25*wh,.30*wh*math.cos(f*2.3+d*22)+.10*wh)); q=limpq(i); p=p.lerp(q,limp)
        return p-Vector((0,0,.5*fall))
    def run(a,b,r=.078):
        if b-a<4: return
        P=[at(i) for i in range(a,b)]
        for c,(oy,oz,rr) in enumerate(((0,0,.052),(-.075,.050,.040),(.045,.082,.036))): # 가닥 셋
            Q=[p+Vector((oz*.7,oy,oz)) for p in P]; tube('w',Q,[rr*(1+.10*(i%6==0)) for i in range(b-a)],bk if c!=1 else bk2,12)
            for i in range(a,b-6): # 앞쪽으로 달리는 붉은 신호
                if int((i-f*(5.6+c)-c*7)%24)==0 and limp<.5 and f<13.5: tube('sg',Q[i-a:i-a+6],[rr*1.16*k for k in (.6,1,1.1,1.1,1,.6)],em,12)
        for i in range(a+5,b-2,22): t=(P[min(i-a+1,len(P)-1)]-P[max(i-a-1,0)]).normalized(); q=prim('tor',jo,major_radius=.095,minor_radius=.022,location=P[i-a]+Vector((.02,-.01,.035))); q.rotation_euler=t.to_track_quat('Z','Y').to_euler(); q.scale=(1,1,1.5)
    if br<=0: run(0,m)
    else:
        run(0,mid-1); run(mid+1,n)
        for i,s in ((mid-2,-1),(mid+2,1)): # 끊긴 자리의 구리 가닥과 불꽃
            p=at(i); d=(at(i)-at(i+3*s)).normalized()
            for k in range(6): a=k*1.05; v=(d+Vector((math.cos(a)*.6,math.sin(a)*.5,math.sin(a*2)*.4))).normalized(); tube('cu',[p,p+v*.10,p+v*.17+Vector((0,0,-.02))],[.013,.010,.004],m_gold('#4a2010','#b06a34','#f0b878',.3) if k%2 else em,6)
    # 플러그
    if m>=n-2:
        p=at(n-1); tip=limp*1.15; o=[lathe('pg',[(0,.44),(.09,.44),(.11,.38),(.10,.30),(.165,.26),(.175,.02),(.12,-.03),(0,-.03)],bk,28),prim('tor',jo,major_radius=.168,minor_radius=.020,location=(0,0,.14)),prim('tor',em,major_radius=.170,minor_radius=.012,location=(0,0,.20))]
        for k in range(3): a=k*2.094+.5; d=Vector((math.cos(a)*.085,math.sin(a)*.085,0)); o.append(tube('pr',[d+Vector((0,0,0)),d+Vector((0,0,-.22)),d*1.1+Vector((0,0,-.40))],[.034,.030,.004],jo,8)); o.append(thorn(d*1.05+Vector((0,0,-.27)),(math.cos(a),math.sin(a),1.1),.14,.022,jo))
        gp=group(o,(0,0,0),(0,0,0),1.05); e=node(gp); put(e,(p.x,p.y,(PZ+.10 if limp<.01 else (PZ+.10)*(1-limp)+.16*limp)-.5*fall),(.10*tip,1.1*tip,0),1)
    for i in range(10): a=i*.628+.2; k=back(ramp(f,9.7,11.6),1.5)*(1-ei(ramp(f,17,22))); cube(fl,(.17*k+.001,.12*k+.001,.05),(.58+math.cos(a)*(.25+.05*(i%2)),-.04+math.sin(a)*.20,.05*k),(-.5*math.sin(a)*k,-.5*math.cos(a)*k,a),bev=.008)
    if 9.8<f<19: # 바닥으로 직각으로 번지는 붉은 회로
        k=eo(ramp(f,10,12.5),2); 
        for i,(sx,sy,l) in enumerate(((1,-1,.42),(-1,-1,.62),(1,1,.36),(-1,1,.50),(-1,-.4,.80))): P=bent([(.58,-.04,.012),(.58+sx*.22,-.04,.012),(.58+sx*.22,-.04+sy*.26,.012),(.58+sx*(.22+l),-.04+sy*.26,.012)],.02,3); M=max(3,int(len(P)*k)); tube('cc',P[:M],.014*(1-ramp(f,15,19))+.001,em,6)
    chunks(f,10,12,3,fl,size=(.025,.06),speed=(1.0,2.2),up=(1.8,3.6),src=.2)
def mirrormask(f): # 페르소나: 타원 거울 안에서 흰 가면이 떠오르고 환도가 뚫고 나온다. 거울과 가면이 함께 갈라지면 그 뒤에 더 깨끗한 얼굴이 운다
    fr=m_steel('#0a0a0e','#3c3a46','#a8a4b8',rust=.10,rough=.30); gl=m_liquid('#04050a','#0c1220','#26344e',.06); po=m_plain('#c9c1b4',.34,spec=.5); po2=m_plain('#ece8e0',.24,spec=.6); lip=m_plain('#5a0c14',.35); dk=m_plain('#050308',.8); tear=m_liquid('#030204','#0c080e','#2a1c30',.08); rd=m_emit('#d01028',.5+1.5*ramp(f,8,10)*(1-ramp(f,12.5,17)),'#4a0610'); st=m_steel('#101218','#8a92a0','#f2f6fb',rust=0,rough=.14)
    up=eo(ramp(f,.2,4.6),2); em_=eo(ramp(f,3.6,8.6),1.8); th=ei(ramp(f,7.6,10),2.4); sp=eo(ramp(f,10.8,15.8),2)*(f>10.6); fall=ei(ramp(f,16.5,23)); C=Vector((0,.10,.98)); q0=quake(f,.04); W,Hh=.52,.80; dv=Vector((.50,0,1)).normalized()
    side=lambda p:(p.x*dv.z-p.z*dv.x) # 비스듬히 갈라지는 줄
    def glass(u,v): # 물처럼 일렁이는 거울 면
        a=v*math.tau; r=u; y=-.02-.030*math.sin(r*22-f*1.7)*math.exp(-((r-.45)/.35)**2)*em_*(1-sp)-.14*em_*math.exp(-(r/.55)**2)*(1-sp); return (math.cos(a)*r*W*.97,y,math.sin(a)*r*Hh*.97)
    def frame():
        n=72; o=[tube('fr',[(math.cos(i*math.tau/n)*W*1.05,0,math.sin(i*math.tau/n)*Hh*1.04) for i in range(n)]+[(W*1.05,0,0)],.062,fr,12,shape=lambda u,a:1+.10*math.sin(u*math.tau*18)*max(0,math.cos(a)))]
        for i in range(12): a=i*math.tau/12+.13; d=Vector((math.cos(a),0,math.sin(a)*1.15)); p=Vector((math.cos(a)*W*1.05,-.01,math.sin(a)*Hh*1.04)); o.append(tube('or',spline([p,p+d*.10+Vector((d.z*.05,-.04,-d.x*.05)),p+d*.19+Vector((d.z*.13,-.02,-d.x*.13))],10),[.036*(1-j/10.5) for j in range(10)],fr,8))
        o.append(prim('sph',rd,radius=.050,location=(0,-.045,Hh*1.06),segments=14,ring_count=10)); return o
    def maskobj(m,eyes=True):
        k,y=facemask(m,dk,w=1.0); o=[k]
        for s in (-1,1): 
            E=[(s*(.150+.075*t),y(s*(.150+.075*t),.080)-.020,.078-.024*(1-t*t)) for t in [j/6-1 for j in range(13)]]; o.append(tube('ey',E,[.004+.017*math.sin(math.pi*j/12) for j in range(13)],dk,8)); B=[(s*(.150+.095*t),y(s*(.150+.095*t),.185)-.012,.185+.030*(1-t*t)-.018*t) for t in [j/6-1 for j in range(13)]]; o.append(tube('br',B,[.003+.010*math.sin(math.pi*j/12) for j in range(13)],dk,8))
        M=[(.080*t,y(.080*t,-.248)-.010,-.248-.006*t*t) for t in [j/5-1 for j in range(11)]]; o.append(tube('mo',M,[.004+.022*math.sin(math.pi*j/10) for j in range(11)],lip,8)); return o,y
    def pack(s=None): # s: 갈라진 쪽
        o=[grid('gl',glass,22,72,gl,True)]+frame()
        if em_>.03: m,y=maskobj(po); [setattr(x,'location',Vector((0,.20-.34*em_,.02))) for x in m]; [setattr(x,'scale',(.88,1,1.0)) for x in m]; o+=m
        if s is not None:
            for x in o: L=Vector(x.location); cut(x,lambda c,L=L:side(c+L)*s<0) if x.type=='MESH' else None
        return o
    base=(0,.06,-1.9*(1-up)-1.6*fall)
    legs=[tube('lg',spline([(s*.36,.06,.34),(s*.46,.02,.20),(s*.62,-.06,.03)],10),[.050,.050,.048,.046,.044,.042,.040,.044,.052,.060],fr,10) for s in (-1,1)]+[tube('cr',[(-.40,.05,.27),(0,.07,.20),(.40,.05,.27)],.034,fr,10)]; put(group(legs),(0,.10,-.6*(1-up)-.8*fall),(0,0,0),1)
    if sp<=0: put(node(group(pack())),(C.x,C.y+q0*.3,C.z-1.9*(1-up)),(-.06+q0*.5,.05*math.sin(f*.6)*(f<10),0),1)
    else:
        for s in (-1,1): g=group(pack(s)); e=node(g); put(e,(C.x+s*.52*sp,C.y-.10*sp*(s>0),C.z-(.18+.10*s)*sp-1.5*fall),(-.06+.25*sp,s*.42*sp,-s*.25*sp),1)
        k=eo(ramp(f,11,14.5),2); m,y=maskobj(po2); t_=ramp(f,12,17)
        for s in (-1,1): L=.05+.42*t_; P=[(s*(.150+.02*j/9),y(s*.16,max(-.45,.055-L*j/9))-.022,.055-L*j/9) for j in range(10)]; m.append(tube('tr',P,[.012+.010*(j/9)**2 for j in range(10)],tear,8))
        put(node(group(m)),(0,.02-.16*k,1.04-.10*ei(ramp(f,13,17))-1.5*fall),(-.04+.12*t_,0,.05*math.sin(f*.8)),((.55+.35*k)*.88,(.55+.35*k),(.55+.35*k)))
    if th>.02 and f<18: # 거울을 뚫고 나온 환도
        k=th*(1-.95*ei(ramp(f,13.2,17),1.6)); g=group(hwando(st,rd,m_gold('#20160a','#8a6a30','#e0c078',.3),m_plain('#1a0c10',.7))); e=node(g); d=Vector((.62,-.70,-.42)).normalized(); Q=d.to_track_quat('Z','Y').to_euler(); e.rotation_mode='XYZ'; put(e,Vector((-.02,-.02,.84))+d*(-1.34+1.18*k),Q,1.0); cut_=[cut(x,lambda c:False) for x in ()]
        for x in g.children: # 거울 뒤에 남은 부분은 보이지 않는다
            x.hide_render=(not x.name.startswith(('bl','ed'))) or (k<.12)
    r=random.Random(6)
    for i in range(20): # 유리 조각
        t=(f-(9.2 if i<8 else 10.9)-r.uniform(0,.5))/16; a=r.uniform(0,6.28); v=r.uniform(.8,2.2); s=r.uniform(.035,.095)*(1-ramp(f,17,21))
        if t<=0 or s<.012: continue
        z,l=fall_at(.95+r.uniform(-.4,.5),r.uniform(.4,2.4),t,3.6); q=extr('sh',[(0,s*1.5),(s*.7,-s*.5),(-s*.6,-s*.8)],.016,gl if i%3 else po,bev=0); put(q,(math.cos(a)*(.15+v*min(t,.55)),-.15+math.sin(a)*v*min(t,.55)*.6,max(.03,z)),(t*9*(1-l)+i,t*6*(1-l),i))
def shutter(f): # 총지배인: 호텔 문이 열려 따뜻한 빛을 내밀었다가 '쾅' 닫히고, 그 위로 쇠 방화문이 떨어져 빗장이 걸린다. 틈으로 불빛이 번지며 달아올라 뒤틀린다
    wd=m_plain('#24100a',.45,spec=.4); wd2=m_plain('#3a1a10',.5,spec=.35); br=m_gold('#2a1c0a','#9a7432','#f0cf88',.28); st=m_steel('#101214','#4a4f54','#a8b0b6',rust=.22,rough=.34); heat=ramp(f,12.2,16.5)*(1-ramp(f,18,22)); fi=m_emit('#ff5a1a',.05+3.0*heat,'#2a0804'); wl=m_emit('#d8782a',.85*(1-ramp(f,9,10))+.02,'#4a240c'); rl=m_emit('#ff1a24',.2+2.6*(f>=10)*(.35+.65*(int(f)%2)),'#4a0608'); up=eo(ramp(f,.2,4.2),2); op=(1.16*ramp(f,2.4,8.4)**.75+.03*math.sin(f*1.7))*(f>2.4)*(1-ei(ramp(f,8.4,10),2.2)); sh=ei(ramp(f,10.2,12.0),1.7); bo=back(ramp(f,12.0,13.2),2); fall=ei(ramp(f,17.5,23)); q0=quake(f,.045)+.04*math.sin((f-12)*2.6)*math.exp(-max(0,f-12)*.6)*(f>=12); o=[]
    W,Hh=.56,1.56
    for s in (-1,1): o+=[cube(wd,(.16,.24,Hh+.10),(s*(W+.09),0,Hh/2),bev=.02),cube(br,(.03,.26,Hh+.02),(s*(W+.015),0,Hh/2),bev=.006),cube(wd2,(.20,.28,.16),(s*(W+.09),0,.08),bev=.02)]
    o+=[cube(wd,(W*2+.42,.28,.17),(0,0,Hh+.09),bev=.025),cube(wd2,(W*2+.56,.34,.07),(0,0,Hh+.20),bev=.02),cube(br,(W*2+.02,.26,.03),(0,0,Hh-.01),bev=.005)]
    o+=[lathe('lp',[(0,.0),(.075,.0),(.080,.04),(.060,.10),(0,.115)],rl,24,at=(0,-.06,Hh+.235)),prim('tor',st,major_radius=.080,minor_radius=.016,location=(0,-.06,Hh+.24))]
    o.append(cube(wl,(W*2,.01,Hh),(0,.16,Hh/2),bev=0)); 
    if op>.05: # 문 안의 복도: 벽등과 깊이
        for k in range(3): z=.0; o.append(cube(m_plain('#4a2410',.8),(.05,.02,Hh),(-W+.18+.16*k,.13-.01*k,Hh/2),bev=0)); 
        o.append(tube('rg',[(-.30,.10,.02),(.0,-.05,.012),(.20,-.62,.010)],[.10,.16,.30],m_emit('#c8742a',.7,'#3a1a08'),4) if 0 else None)
    D=[cube(wd2,(W*2-.02,.07,Hh-.02),(W,0,Hh/2),bev=.012)] # 문짝: 경첩은 왼쪽
    for (cz,hh) in ((.42,.58),(1.12,.60)): 
        for (dx) in (.29,.83): D+=[cube(wd,(.40,.09,hh),(dx,0,cz),bev=.02),cube(wd2,(.28,.105,hh-.13),(dx,0,cz),bev=.025)]
    D+=[prim('sph',br,radius=.045,location=(W*2-.10,-.085,.76),segments=16,ring_count=12),cube(br,(.09,.10,.22),(W*2-.10,0,.76),bev=.01),cube(br,(.20,.09,.11),(W,0,1.47),bev=.012)]; g=group(D,(0,0,0),(0,0,0)); put(g,(-W,-.02,0),(0,0,-op),1); o.append(g)
    if f>=10.2: # 쇠 방화문: 골이 진 널이 위에서 떨어지고, 달아오르면 밖으로 불룩해진다
        n=11; top=Hh+.02; hgt=Hh+.02; S=[]
        for i in range(n):
            z=top-(i+.5)/n*hgt*1.0; z0=z+(1-sh)*hgt; 
            if z0>top-.02: continue
            bul=heat*.20*math.sin((i+.5)/n*3.14)**1.3; warp=heat*(.045*math.sin(i*2.7+f*.8)); hh=hgt/n
            def P(u,v,z0=z0,hh=hh,bul=bul,warp=warp): x=(u-.5)*2*(W+.02); b=bul*(1-(u*2-1)**2); return (x,-.135-b-.035*math.sin(v*math.pi),z0+(v-.5)*hh*.92+warp*math.sin(u*6+i)*(1-(u*2-1)**2))
            S.append(solidify(grid('sl',P,14,8,st),.018)); 
            if heat>.02 and i<n-1: S.append(tube('gp',[Vector(P(j/14,0))+Vector((0,.012,-hh*.05)) for j in range(15)],[.004+.020*heat*(1-(j/7-1)**2) for j in range(15)],fi,6))
        o+=S; zb=top-sh*hgt; o.append(cube(st,(W*2+.10,.11,.09),(0,-.14,max(.045,zb)),bev=.015))
        for s in (-1,1): o.append(cube(m_steel('#0a0b0c','#2c3034','#7a8086',rust=.2,rough=.4),(.075,.12,Hh+.04),(s*(W+.055),-.13,Hh/2),bev=.01))
        if bo>0: # 빗장
            for z in (.42,1.12): o.append(cube(st,((W*2+.34)*max(.02,cl(bo,0,1.05)),.065,.095),((W*2+.34)*(cl(bo,0,1.05)-1)/2,-.235-.18*heat,z),bev=.018)); o.append(cube(br,(.10,.10,.14),(-W-.06,-.235-.10*heat,z),bev=.015))
    e=group(o); put(node(e),(0,.10,-2.05*(1-up)-2.0*fall+abs(q0)*.4),(0,q0*.25,.20),.96)
    so=m_stone('#141210','#3c342c','#7a6c5c')
    for i in range(9): a=math.pi+i*.39; k=eo(ramp(f,.6+i%3*.5,3.8))*(1-fall); rock((math.cos(a)*.86,.02+math.sin(a)*.20,.02),(.06+.035*(i%3))*k+.001,so,i,rot=k,flat=.6)
    chunks(f,10,12,7,wd2,size=(.02,.05),speed=(1.0,2.2),up=(1.4,3.0),src=.5)
OBJ={k:globals()[k] for k in ('phaseblade','cmdwire','mirrormask','shutter')}

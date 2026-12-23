# 6~7부 중간보스와 교단 중간보스 고유 스킬 입체
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
def compass(f): # 위조 귀환좌표: 황동 나침반이 솟아 바늘이 미친 듯 돌다가 거짓 방향에서 멎고 유리가 깨진다
    br=m_gold('#1c140a','#5e4a26','#bfa064',.4); dk=m_plain('#0d1416',.5); em=m_emit('#ff4a3a',.7+3.4*ramp(f,8,10)*(1-ramp(f,13,19)),'#3a0a08'); pl=m_pale('#4e4a3e','#8f8a76','#c6bfa4',.6); gl=m_glass('#8fc0ba',.06,.35); up=eo(ramp(f,1,6),2); fall=ei(ramp(f,18,23)); ti=.62; o=[]
    o.append(lathe('cs',[(0,-.14),(.66,-.14),(.76,-.06),(.78,.06),(.72,.12),(.66,.10),(.64,.02),(0,.02)],br,64)); o.append(lathe('fc',[(0,.03),(.63,.03),(.63,.05),(0,.05)],pl,56))
    for i in range(16): a=i*math.tau/16; L=.13 if i%4==0 else .07; o.append(cube(dk,(.035 if i%4==0 else .02,L,.02),(math.cos(a)*(.56-L/2),math.sin(a)*(.56-L/2),.058),(0,0,a-math.pi/2),bev=0))
    st=[]; 
    for k in range(4): a=k*math.pi/2; st.append(extr('s',[(0,0),(.05,.10),(0,.36),(-.05,.10)],.012,br,bev=0)); st[-1].rotation_euler=(-math.pi/2,0,a); st[-1].location=(0,0,.060)
    o+=st; sp=(1-eo(ramp(f,2,10),1.7))*26+.55; nd=[extr('n1',[(-.055,0),(0,.50),(.055,0)],.030,em,bev=.004),extr('n2',[(-.055,0),(.055,0),(0,-.42)],.030,m_steel(),bev=.004)]
    g=group(nd,(0,0,0),(-math.pi/2,0,0)); e=node(g); put(e,(0,0,.105),(0,0,sp)); o.append(e); o.append(prim('sph',br,radius=.055,location=(0,0,.115),segments=16,ring_count=10)); q=prim('tor',br,major_radius=.12,minor_radius=.030,location=(0,.86,0)); q.rotation_euler=(0,math.pi/2,0); o.append(q)
    group(o,(0,.02,.62-1.7*(1-up)-1.5*fall+.04*math.sin(f*.8)*(f<9)),(ti+quake(f,.07),quake(f,.05,3.1),.12),1.0)
    if f>=10: # 유리 조각
        r=random.Random(3); t=(f-10)/16; sg=m_glass('#cfeee8',.05,.2)
        for i in range(16):
            a=r.uniform(0,6.28); v=r.uniform(.8,2.0); z,l=fall_at(.75,r.uniform(1.2,2.6),t); s=r.uniform(.05,.12)*(1-ramp(f,17,21)); q=obj('g',[(0,0,s),(s*.7,0,-s*.5),(-s*.5,.0,-s*.7)],[(0,1,2)],m_plain('#a8d0ca',.05,spec=1)); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.012; q.location=(math.cos(a)*(.2+v*min(t,.6)),math.sin(a)*(.2+v*min(t,.6))*.7,max(.03,z)); q.rotation_euler=(t*8+i,t*5,i)
def silvernail(f): # 백은 봉인선: 은못이 박히며 사슬이 팽팽하게 당겨진다
    si=m_steel('#2a3036','#8a96a0','#f0f6fa',rust=0,rough=.2); em=m_emit('#cfe8ff',.4+2.8*ramp(f,8.5,10)*(1-ramp(f,12,18)),'#2a3a4a'); so=m_stone(); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.6,10),2.6); fall=ei(ramp(f,18,23)); dz=.42*(1-d)-1.8*fall; o=[]
    o.append(lathe('nl',[(0,-.35),(.10,.25),(.125,.90),(.13,1.28),(.30,1.34),(.32,1.42),(.20,1.52),(0,1.55)],si,8)); 
    for p in o[0].data.polygons: p.use_smooth=False
    q=prim('tor',em,major_radius=.150,minor_radius=.018,location=(0,0,1.18)); o.append(q); q=prim('tor',si,major_radius=.19,minor_radius=.045,location=(0,-.05,.92)); q.rotation_euler=(math.pi/2,0,0); o.append(q); group(o,(0,0,dz),(quake(f,.05),.16*(1-d)+quake(f,.04,3.2),.3),(.2+.8*hv)*1.06)
    k=eo(ramp(f,8.4,10.6)); 
    if k>.03:
        for s in (-1,1): # 사슬: 못에서 좌우 바닥으로
            n=11; A=Vector((s*.10,-.05,.94+dz)); B=Vector((s*1.12,-.10,.05-.6*fall)); sag=.30*(1-eo(ramp(f,9.4,11.2)))+.02*math.sin(f*2.4)*math.exp(-max(0,f-10)*.4)
            for i in range(int(n*k)+1):
                if i>=n: break
                u=(i+.5)/n; p=A.lerp(B,u)-Vector((0,0,sag*math.sin(u*math.pi))); q=prim('tor',si,major_radius=.066,minor_radius=.020,location=p,major_segments=20,minor_segments=8); q.scale=(1.35,1,1); q.rotation_euler=(math.pi/2 if i%2 else 0,s*math.atan2(A.z-B.z,1.02),0)
            if k>.95: q=lathe('pg',[(0,-.12),(.05,.02),(.10,.10),(.10,.16),(0,.18)],si,8,at=(s*1.13,-.10,.02-.6*fall))
    for i in range(8): a=i*.785; q=eo(ramp(f,9.7,11))*(1-fall); rock((math.cos(a)*.24,math.sin(a)*.20,.03),.095*q+.001,so,i,rot=q,flat=.7)
    chunks(f,9.8,10,5,so,size=(.03,.08),speed=(.9,2.0),up=(2,4),src=.25)
def hwando(mat,fu,ho,wr): # 휘어진 한 날 칼
    n=16; U=[];L=[]
    for i in range(n+1): t=i/n; z=t*1.30; x=.20*t*t; w=.105*(1-.34*t); U.append((x+w,z)); L.append((x-w*(1 if i<n else .0),z))
    U[-1]=(.20+.07,1.40); o=[extr('bl',U+L[::-1],.040,mat,bev=.010),extr('ed',[(a+.012,b) for a,b in U]+[(a-.012,b) for a,b in U][::-1],.018,fu,bev=0)]
    o+=[lathe('gd',[(0,-.035),(.20,-.03),(.215,.018),(0,.035)],ho,28),tube('hn',spline([(0,0,-.03),(-.02,0,-.18),(-.05,0,-.36)],14),.052,wr,12),prim('sph',ho,radius=.066,location=(-.055,0,-.39),segments=14,ring_count=10)]; return o
def mimicblade(f): # 환수검 모사: 검은 그림자 칼이 바닥에서 솟아 반원을 그리며 벤다. 뒤따르는 허상은 하나뿐
    bk=m_steel('#050508','#1c1e2c','#7a86a8',rust=0,rough=.2); em=m_emit('#d84a5a',1.2+3.4*ramp(f,7.5,10)*(1-ramp(f,12,18)),'#3a0a12'); go=m_gold('#14100a','#4a3a20','#94804e',.4); wr=m_plain('#0e0a10',.7); gh=m_emit('#5a1c2c',.35,'#1a060c'); up=eo(ramp(f,1,6),2); sw=ei(ramp(f,7.4,10),2.0); rc=eo(ramp(f,10,15)); fall=ei(ramp(f,17,23)); an=-.75*eo(ramp(f,4,7.4))+2.05*sw-.30*rc
    g=group(hwando(bk,em,go,wr),(0,0,0),(0,0,0),.98); e=node(g); put(e,(-.12*math.sin(an),-.05,.52-1.5*(1-up)-1.8*fall),(0,an,.12),1)
    if 8<=f<=12: k=1-ramp(f,9.5,12.5); g=group(hwando(gh,gh,gh,gh),(0,0,0),(0,0,0),1.02*k+.01); e=node(g); put(e,(-.12*math.sin(an-.5),.10,.52),(0,an-.55,.12),1)
    so=m_soil(); 
    for i in range(7): a=i*.898; k=eo(ramp(f,1+i%3,5))*(1-fall); rock((math.cos(a)*.40,math.sin(a)*.26,.02),(.08+.04*(i%3))*k+.001,so,i,rot=k,flat=.6)
def sedan(f): # 파란불 역주행: 은회색 승용차의 앞머리가 빗물을 가르며 튀어나온다
    bd=m_plain('#5c666c',.24,metal=.65,spec=.7); dk=m_plain('#07090b',.3,spec=.6); gl=m_plain('#070c10',.05,spec=1); em=m_emit('#fff2d0',1.2+4.2*ramp(f,6,9)*(1-ramp(f,13,18)),'#6a5a3a'); ch=m_steel('#2a2e30','#8a9296','#e8eef0',rust=0,rough=.2); wa=m_liquid('#0a1418','#35525c','#a8c8d0',.08); rn=eo(ramp(f,1,7),2); d=ei(ramp(f,7.6,10),2.2); bk=eo(ramp(f,10,14)); fall=ei(ramp(f,17.5,23)); o=[]
    def loft(sec,mat,name): # (y, 아래 z, 위 z, 아래 반폭, 위 반폭) 단면을 이어 붙인다
        V=[];Fc=[]
        for y,z0,z1,w0,w1 in sec: V+=[(-w0,y,z0),(w0,y,z0),(w0*.5+w1*.5+.015,y,(z0+z1)/2),(w1,y,z1),(-w1,y,z1),(-w0*.5-w1*.5-.015,y,(z0+z1)/2)]
        n=len(sec)
        for i in range(n-1): Fc+=[(i*6+k,i*6+(k+1)%6,(i+1)*6+(k+1)%6,(i+1)*6+k) for k in range(6)]
        Fc+=[tuple(range(5,-1,-1)),tuple(range((n-1)*6,n*6))]; q=obj(name,V,Fc,mat); bevel(q,.035,3); return q
    o.append(loft([(-1.0,.20,.38,.42,.38),(-.94,.15,.46,.47,.42),(-.40,.14,.54,.49,.45),(.42,.14,.56,.49,.45),(.94,.16,.52,.47,.42),(1.0,.22,.44,.43,.38)],bd,'b'))
    o.append(loft([(-.42,.52,.55,.43,.41),(-.12,.53,.83,.43,.34),(.36,.53,.85,.43,.34),(.70,.52,.56,.43,.41)],bd,'c'))
    q=obj('ws',[(-.36,-.405,.565),(.36,-.405,.565),(.295,-.135,.815),(-.295,-.135,.815)],[(0,1,2,3)],gl); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.03; o.append(q)
    for s in (-1,1):
        q=obj('sw',[(s*.442,-.26,.585),(s*.442,.50,.585),(s*.362,.32,.80),(s*.362,-.06,.80)],[(0,1,2,3)],gl); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.03; o.append(q)
        o.append(cube(em,(.17,.05,.085),(s*.29,-.985,.375),bev=.02)); o.append(cube(ch,(.20,.03,.115),(s*.29,-.972,.375),bev=.02))
        for y in (-.60,.60): q=prim('cyl',dk,vertices=28,radius=.185,depth=.13,location=(s*.455,y,.17)); q.rotation_euler=(0,math.pi/2,0); o.append(q); q=prim('cyl',ch,vertices=20,radius=.10,depth=.14,location=(s*.460,y,.17)); q.rotation_euler=(0,math.pi/2,0); o.append(q)
        o.append(cube(bd,(.11,.08,.07),(s*.52,-.26,.62),bev=.02))
    o.append(cube(dk,(.30,.04,.085),(0,-.985,.375),bev=.01)); o.append(cube(ch,(.90,.06,.045),(0,-.985,.235),bev=.015))
    for k in range(3): o.append(cube(ch,(.28,.03,.010),(0,-1.0,.350+.026*k),bev=0))
    y=.62-.95*d+.12*bk; group(o,(.10-.18*d,y+.10,-1.1*(1-rn)-1.3*fall+.02*math.sin(f*2.4)*(f>10)),(-.05*(1-d)+.07*math.exp(-abs(f-10.6)*.8)*(f>10),0,-.42),1.0)
    k=eo(ramp(f,8.4,11.5)); 
    if k>.02 and f<19:
        for s in (-1,1): group(crown(wa,.30,.52*k*(1-ei(ramp(f,12,18))),8,5+s,lean=1.1,drops=5,dropv=.5*ramp(f,10,15)),(s*.46-.08,-.18,0),(0,s*.25,0),1)
def roomkey(f): # 공실장부 말소: 빈방 열쇠가 떨어져 꽂히고, 나무 패의 글자를 검은 줄이 지운다
    ir=m_steel('#0f1011','#4a4844','#b0a898',rust=.35,rough=.36); wd=M('wd'); v=coords(wd); n=nz(wd,v,3,6,.6,1.4); finish(wd,wd.ramp(n,[(.3,hx('#160c07')),(.55,hx('#3c2416')),(.78,hx('#74492c'))]),.6,n,.4,dist=.03); pa=m_paper=m_pale('#6a5f49','#b3a582','#ded0ac',.8); ink=m_plain('#050404',.5); em=m_emit('#d12835',.4+2.6*ramp(f,9,10.5)*(1-ramp(f,13,18)),'#34070c'); so=m_stone(); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.6,10),2.5); fall=ei(ramp(f,18,23)); o=[]
    o.append(tube('sf',[(0,0,.02),(0,0,.98)],[.060,.066],ir,16)); 
    for z in (.92,.80): q=prim('tor',ir,major_radius=.080,minor_radius=.026,location=(0,0,z)); o.append(q)
    q=prim('tor',ir,major_radius=.230,minor_radius=.058,location=(0,0,1.24),major_segments=44,minor_segments=14); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    for x,z,w,h in ((.17,.10,.24,.11),(.14,.29,.18,.10)): o.append(cube(ir,(w,.055,h),(x,0,z),bev=.012))
    o.append(cube(ir,(.07,.06,.09),(.27,0,.04),bev=.01)); g=group(o,(-.24,0,-.10),(0,0,0)); e=node(g); put(e,(0,0,.52*(1-d)-1.9*fall),(quake(f,.05),.22*(1-d)+quake(f,.05,3.0)+.06,.2),(.2+.8*hv)*1.2)
    # 나무 패: 고리에 매달려 흔들리다 앞으로 넘어온다
    sw=.30*math.sin(f*.9)*(1-d)+quake(f,.22,1.7); T=[cube(wd,(.44,.075,.80),(0,0,-.44),bev=.03),cube(pa,(.33,.02,.42),(0,-.040,-.42),bev=.004)]
    for k in range(4): 
        T.append(cube(ink,(.24-.05*(k%2),.012,.022),(-.01,-.052,-.28-.095*k),bev=0)); w=ramp(f,9.4+k*.45,10.2+k*.45)
        if w>.02: T.append(cube(em if k%2 else ink,(.36*w,.014,.062),(-.18+.18*w,-.062,-.28-.095*k),(0,.05*(-1)**k,0),bev=0))
    q=prim('tor',ir,major_radius=.055,minor_radius=.013,location=(0,0,.0)); T.append(q); g=group(T,(0,0,0),(0,0,0)); e=node(g); put(e,(.12,-.10,1.24+.52*(1-d)-1.9*fall),(-.10,sw-.26,.12),(.2+.8*hv)*1.14)
    for i in range(7): a=i*.898; q=eo(ramp(f,9.7,11))*(1-fall); rock((math.cos(a)*.26-.16,math.sin(a)*.20,.03),.095*q+.001,so,i,rot=q,flat=.7)
    chunks(f,9.8,9,5,so,size=(.03,.08),speed=(.9,2.0),up=(2,4),src=.25)
def fallwindow(f): # 낙하 원인역전: 창틀이 떨어져 깨지고, 유리 조각이 거꾸로 떠오른다
    fr=m_pale('#1a1c1e','#4a4e50','#8c9294',.6); gl=m_plain('#16242c',.05,spec=1); em=m_emit('#a8e0ff',.3+1.8*ramp(f,9.6,12)*(1-ramp(f,17,21)),'#1a3440'); so=m_stone(); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.4,10),2.4); fall=ei(ramp(f,18.5,23)); W,H=.62,1.24; o=[]
    for s in (-1,1): o.append(cube(fr,(.10,.12,H+.10),(s*W,0,H/2),bev=.02)); o.append(cube(fr,(2*W+.10,.12,.10),(0,0,0 if s<0 else H),bev=.02))
    o.append(cube(fr,(.055,.08,H),(0,0,H/2),bev=.012)); o.append(cube(fr,(2*W,.08,.055),(0,0,H*.52),bev=.012)); o.append(cube(fr,(2*W+.26,.22,.06),(0,-.03,-.07),bev=.015))
    r=random.Random(6)
    for ix in (0,1):
        for iz in (0,1): # 네 칸의 유리: 닿은 뒤 이 빠진 가장자리만 남는다
            x0=-W+ix*W; z0=iz*H*.52; 
            if f<10: o.append(cube(gl,(W-.05,.012,H*.48-.03),(x0+W/2,0,z0+H*.24+.01),bev=0))
            else:
                for c in range(4): cx=x0+(.05 if c%2==0 else W-.05); cz=z0+(.05 if c<2 else H*.46); sx=1 if c%2==0 else -1; sz=1 if c<2 else -1; a,b=r.uniform(.12,.26),r.uniform(.14,.32); q=obj('gs',[(cx,0,cz),(cx+sx*a,0,cz),(cx+sx*.05,0,cz+sz*b)],[(0,1,2)],gl); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.012; o.append(q)
    group(o,(.04,0,.10+.48*(1-d)-1.9*fall),(quake(f,.07)-.08*(1-d),.20*(1-d)-.09+quake(f,.04,3.0),.24),(.2+.8*hv)*1.02)
    if f>=10: # 거꾸로 떠오르는 조각
        t=(f-10)/13
        for i in range(20):
            a=r.uniform(0,6.28); q=r.uniform(.15,.95); z=.05+eo(min(1,t*1.1),2)*r.uniform(.5,1.75); s=r.uniform(.05,.13)*(1-ramp(f,18+3*r.random(),22.5)); 
            if s<.012: continue
            k=obj('g',[(0,0,s*1.2),(s*.6,0,-s*.6),(-s*.45,0,-s*.8)],[(0,1,2)],em if i%4==0 else gl); w=k.modifiers.new('so','SOLIDIFY'); w.thickness=.012; k.location=(math.cos(a)*q,math.sin(a)*q*.6-.12,z); k.rotation_euler=(t*3+i,t*2.2+i*.7,i)
    chunks(f,9.8,8,5,so,size=(.03,.07),speed=(.9,2.0),up=(1.6,3.2),src=.35)
def linkring(f): # 인과 고리: 맞물린 쇠고리 둘이 서로를 돌리다 거꾸로 꺾이며 끊어진다
    ir=m_steel('#0e0f12','#3e424c','#a8b0c0',rust=.18,rough=.3); em=m_emit('#5fd0ff',.7+3.2*ramp(f,6.5,10)*(1-ramp(f,13,18)),'#0a2a3a'); up=eo(ramp(f,1,6),2); sp=f*.26 if f<8 else 8*.26-(f-8)*.55*(1-ramp(f,10,15)); br=eo(ramp(f,9.6,12.5)); fall=ei(ramp(f,17,23)); cz=.90+.05*math.sin(f*.7)
    def ring(R,r,g,phase,mat): # 끊어진 틈 g
        n=60; P=[(math.cos(phase+g/2+(math.tau-g)*i/n)*R,0,math.sin(phase+g/2+(math.tau-g)*i/n)*R) for i in range(n+1)]; return tube('rg',P,r,mat,16)
    for k in (0,1):
        s=1 if k else -1; o=[ring(.50,.082,.02+.62*br,1.2+k*2.4,ir)]; 
        for i in range(10): a=1.2+k*2.4+.5+(math.tau-1.0)*i/9; o.append(cube(em if i%2 else ir,(.10,.185,.050),(math.cos(a)*.50,0,math.sin(a)*.50),(0,-a,0),bev=.008))
        g=group(o,(0,0,0),(0,sp*s,0)); e=node(g); put(e,(s*(.27+.22*br),s*.02,cz-1.7*(1-up)-(cz-.10)*0*fall-1.5*fall),(0.0,s*.25*br,s*.62),.98)
    chunks(f,9.7,14,5,ir,size=(.02,.055),speed=(1.0,2.4),up=(1.8,3.8),src=.3)
def chipaltar(f): # 칩 제단: 검은 제단이 솟아 가운데 칩이 달아오르고, 네 모서리에서 붉은 막이 올라온다
    st=m_stone('#0a0b0e','#2c2e36','#6c6f7a'); go=m_gold(); em=m_emit('#ff3a30',.8+3.8*ramp(f,6,10)*(1-ramp(f,14,20)),'#3a0808'); gr=m_plain('#0e1a16',.4,spec=.6); up=eo(ramp(f,1,6.5),2); fall=ei(ramp(f,18,23)); o=[]
    for w,h,z in ((1.24,.16,.08),(1.04,.14,.23),(.84,.52,.56),(1.02,.12,.88)): o.append(cube(st,(w,w*.86,h),(0,0,z),bev=.022))
    for i in range(5): o.append(cube(em,(.020,.02,.20+.05*(i%2)),(-.28+.14*i,-.365,(.61,.50)[i%2]),bev=0)); q=prim('cyl',em,vertices=14,radius=.032,depth=.024,location=(-.28+.14*i,-.365,(.72,.39)[i%2])); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    ch=[cube(gr,(.46,.46,.06),(0,0,0),bev=.008),cube(m_plain('#07080a',.25,spec=.8),(.26,.26,.05),(0,0,.05),bev=.008),cube(em,(.13,.13,.02),(0,0,.082),bev=0)]
    for s in (-1,1):
        for i in range(5): ch.append(cube(go,(.05,.030,.025),(s*.255,-.17+.085*i,0),bev=0)); ch.append(cube(go,(.030,.05,.025),(-.17+.085*i,s*.255,0),bev=0))
    lf=.30*ramp(f,5,9)+.10*math.sin(f*.9)*ramp(f,6,9)*(1-ramp(f,14,18)); o.append(group(ch,(0,0,.99+lf),(.12*math.sin(f*.6),.10*math.cos(f*.7),f*.09),1)); group(o,(0,.05,-1.6*(1-up)-1.7*fall),(quake(f,.03),0,.34),.96)
    k=back(ramp(f,8.8,10.8),1.2)*(1-ei(ramp(f,14.5,19)))
    if k>.02:
        for i in range(4): # 모서리의 붉은 불기둥 대신 기운 막대: 끝이 뾰족한 창살
            a=i*math.pi/2+.34+math.pi/4; x,y=math.cos(a)*.86,math.sin(a)*.74; tube('fw',[(x,y,-.05),(x*1.03,y*1.03,.62*k),(x*.92,y*.92,1.24*k)],[.095,.070,.004],m_chitin('#080304','#2a0a0c','#7a2420',.36),7); [tube('fe',[(x*1.0-.10*math.sin(j*2.1),y-.070,(.10+.34*j)*k),(x*1.02+.05*math.cos(j*2.3),y-.078,(.27+.34*j)*k),(x*1.0+.04*math.sin(j*3.1),y-.062,(.40+.30*j)*k)],[.004,.013,.004],em,6) for j in range(3)]
    for i in range(8): a=i*.785; q=eo(ramp(f,1+i%3,6))*(1-fall); rock((math.cos(a)*.80,math.sin(a)*.62,.02),(.08+.04*(i%3))*q+.001,m_soil(),i,rot=q,flat=.6)
def trimask(f): # 삼중자아: 한 축에 붙은 금빛 얼굴 셋이 돌다가 세 갈래로 갈라진다
    go=m_plain('#a8812e',.30,metal=.85,spec=.6); dk=m_plain('#040304',.8); em=m_emit('#ff6a3a',.9+3.2*ramp(f,7.5,10)*(1-ramp(f,13,18)),'#4a1408'); ir=m_steel('#101012','#3a3a40','#90909a'); up=eo(ramp(f,1,6),2); sp=(1-eo(ramp(f,2,9.5),2))*5.2; op=back(ramp(f,9,11),1.4); fall=ei(ramp(f,18,23)); o=[]
    def face():
        V=[];Fc=[]; nu,nv=22,34; H=lambda x,z:.24*math.sqrt(max(0,1-(x/.40)**2-(z/.56)**2))
        for i in range(nu+1):
            th=math.pi/2*i/nu
            for k in range(nv):
                a=6.283*k/nv; x=math.sin(th)*math.cos(a)*.385; z_=math.sin(th)*math.sin(a)*(.50 if math.sin(a)>0 else .54); x*=1-.30*max(0,-math.sin(a))*math.sin(th); y=-H(x,z_)-.085*math.exp(-((x/.055)**2+((z_+.03)/.15)**2)); y+=.055*sum(math.exp(-(((x-s*.150)/.085)**2)-(((z_-.10)/.060)**2)) for s in (-1,1)); y-=.040*math.exp(-((z_-.195)/.030)**2)*math.exp(-(x/.26)**4); V.append((x,y,z_))
        for i in range(nu):
            for k in range(nv): Fc.append((i*nv+k,i*nv+(k+1)%nv,(i+1)*nv+(k+1)%nv,(i+1)*nv+k))
        m=obj('m',V,Fc,go); q=m.modifiers.new('so','SOLIDIFY'); q.thickness=.03; r=[m]; sy=lambda x,z:-(H(x,z)-.02)
        for s in (-1,1): e=prim('sph',dk,radius=.092,location=(s*.150,sy(s*.150,.09)+.010,.09),segments=20,ring_count=12); e.scale=(1.15,.42,.62); e.rotation_euler=(0,s*.20,-s*.35); r.append(e); e=prim('sph',em,radius=.034,location=(s*.150,sy(s*.150,.09)-.032,.085),segments=12,ring_count=8); r.append(e)
        P=[(.115*u,0,-.235-.012*u*u) for u in [k/7-1 for k in range(15)]]; r.append(tube('mo',[(x,sy(x,z)-.030,z) for x,_,z in P],[.004+.026*max(0,math.sin(math.pi*k/14))**.7 for k in range(15)],dk,10))
        c=extr('ba',[(-.31,.36),(-.33,.47),(-.17,.50),(-.09,.62),(0,.78),(.09,.62),(.17,.50),(.33,.47),(.31,.36)],.05,go,bev=.012); c.location=(0,-.06,0); r.append(c); return r
    for k in range(3): a=k*math.tau/3; g=group(face(),(0,-.13-.34*op,0),(-.26*op,0,0),.96); e=node(g); put(e,(0,0,1.12),(0,0,a)); o.append(e)
    o.append(tube('ax',[(0,0,-.05),(0,0,.52),(0,0,1.66)],[.075,.055,.050],ir,14)); o.append(lathe('bs',[(0,0),(.36,0),(.38,.06),(.22,.12),(.12,.26),(0,.28)],ir,32)); o.append(prim('sph',em,radius=.11,location=(0,0,1.12),segments=16,ring_count=12))
    group(o,(0,.05,-2.1*(1-up)-2.0*fall),(quake(f,.05)+.10,0,sp+.30),.98); chunks(f,9.6,14,3,go,size=(.018,.045),speed=(1.0,2.4),up=(1.8,3.8),src=.25)
def icewreck(f): # 극지 잔해: 철골이 박힌 얼음덩이가 떨어져 쪼개진다
    ic=m_liquid('#3a5a68','#8fb8c6','#eef8fb',.12,'#9fd0e0',.12,2.4); ir=m_steel('#141210','#4c4038','#9c8878',rust=.8,rough=.5); so=m_stone(); hv=eo(ramp(f,1,6),2); d=ei(ramp(f,7.4,10),2.4); sp=eo(ramp(f,9.8,12.5)); fall=ei(ramp(f,17.5,23)); z=.72*(1-d); s=.25+.75*hv
    def berg(seed,sx,sy,sz,at,rot):
        o=prim('ico',ic,subdivisions=2,radius=.5); displace(o,.30,2.2,seed); o.scale=(sx,sy,sz); 
        for p in o.data.polygons: p.use_smooth=False
        bevel(o,.02,2); o.location=at; o.rotation_euler=rot; return o
    a=[berg(3,1.05,.95,1.20,(-.20,0,.52),(.2,.15,.3)),berg(8,.62,.70,.80,(-.52,-.16,.28),(.4,.2,1.2))]; b=[berg(5,1.0,.9,1.05,(.26,.04,.46),(.1,-.25,2.0)),berg(11,.55,.6,.72,(.60,-.12,.24),(.2,.4,.4))]
    group(a,(-.22*sp,0,z-1.35*fall),(0,-.34*sp+.10*(1-d),0),s); group(b,(.22*sp,0,z-1.35*fall),(0,.36*sp+.10*(1-d),0),s)
    B=[cube(ir,(.10,.24,1.5),(0,0,0),bev=.01)]; B+=[cube(ir,(.24,.03,1.5),(0,y,0),bev=.006) for y in (-.12,.12)]; g=group(B,(0,0,0),(0,0,0),.86); e=node(g); put(e,(.10,.06,1.02+z-1.7*fall),(.18,.42+.10*sp+quake(f,.04),.5),s)
    for i in range(12):
        t=(f-9.8)/16; r=random.Random(i+4)
        if t<=0: continue
        an=r.uniform(0,6.28); v=r.uniform(.9,2.2); zz,l=fall_at(.35,r.uniform(1.0,2.6),t); q=berg(i,.16,.12,.24,(math.cos(an)*(.3+v*min(t,.5)),math.sin(an)*(.3+v*min(t,.5))*.7,max(.05,zz)),(t*7+i,t*4,i)); k=(1-ramp(f,17,21)); q.scale=(.16*k+.001,.12*k+.001,.24*k+.001)
def biotank(f): # ID 생체조: 유리통 속 살덩이가 꿈틀대다 통을 깨고 나온다
    ir=m_steel('#101214','#3e4448','#9aa4a8',rust=.25,rough=.35); fl=m_liquid('#2a0c10','#7a2a30','#d08a80',.16); lq=m_plain('#1c4a40',.08,emit='#2f8a72',es=.45); em=m_emit('#6affc8',.7+2.4*ramp(f,6,10)*(1-ramp(f,12,17)),'#0c3a2c'); gl=m_plain('#9ad0c0',.04,spec=1); up=eo(ramp(f,1,6),2); fall=ei(ramp(f,18,23)); bz=-1.9*(1-up)-1.9*fall; tr=.03*math.sin(f*3.1)*ramp(f,5,9.6)*(f<10); o=[]
    o.append(lathe('b',[(0,0),(.52,0),(.54,.07),(.48,.16),(.44,.22),(0,.22)],ir,40)); 
    for i in range(6): a=i*math.tau/6; o.append(cube(em,(.05,.05,.07),(math.cos(a)*.50,math.sin(a)*.50,.10),(0,0,a),bev=.008))
    tp=eo(ramp(f,9.7,14)); 
    if f<10: o.append(lathe('lq',[(0,.22),(.37,.22),(.37,1.16),(0,1.18)],lq,40)); 
    for i in range(4): a=i*math.pi/2+.5; o.append(tube('rd',[(math.cos(a)*.43,math.sin(a)*.43,.2),(math.cos(a)*.43,math.sin(a)*.43,1.30 if f<10 else .55+.12*(i%2))],.022,ir,8))
    if f>=10: # 깨진 유리 밑동
        for i in range(9): a=i*math.tau/9; h=.16+.20*((i*7)%5)/4; w=.13; q=obj('g',[(math.cos(a-.33)*.40,math.sin(a-.33)*.40,.22),(math.cos(a+.33)*.40,math.sin(a+.33)*.40,.22),(math.cos(a+.05)*.41,math.sin(a+.05)*.41,.22+h)],[(0,1,2)],gl); u=q.modifiers.new('so','SOLIDIFY'); u.thickness=.014; o.append(q)
    group(o,(0,0,bz),(tr,tr*.7,.2),1.02)
    cap=[lathe('cp',[(0,0),(.46,0),(.50,.06),(.46,.16),(.20,.24),(.12,.34),(0,.34)],ir,40)]; group(cap,(.55*tp,.10*tp,1.22+bz+(.55*math.sin(min(1,tp*1.2)*math.pi*.8) if f>=10 else 0)-1.05*tp*tp),(tr,1.9*tp,0),1.0*(1-.0*tp))
    g=.45+.55*eo(ramp(f,2,8)); ex=eo(ramp(f,9.4,12),2) # 꿈틀대는 몸
    P=[]; n=44; L=.80*g+.55*ex
    for i in range(n): t=i/(n-1); a=t*7.5+f*.55; r=(.17+.05*math.sin(t*9+f))*(1-.25*t)*(1+.55*ex*t); P.append((math.cos(a)*r,math.sin(a)*r-.30*ex*t*t,.24+L*t+bz+.0))
    R=[(.135*(1-.45*(i/(n-1)))*(1+.16*math.sin(i*1.35)))*(1 if i<n-3 else .8) for i in range(n)]; q=tube('wm',P,R,fl,18); displace(q,.03,8,2)
    e=Vector(P[-1]); q=prim('sph',m_plain('#120406',.2),radius=.070*(.6+.6*ex),location=e+Vector((0,-.04,.035)),segments=16,ring_count=10)
    if ex>.1:
        for i in range(7): a=i*math.tau/7; thorn(e+Vector((math.cos(a)*.06,math.sin(a)*.06-.03,.03)),(math.cos(a)*.7,math.sin(a)*.7-.2,.9),.13*ex,.020,m_pale())
        k=(1-ei(ramp(f,12,19))); crown(m_liquid('#0c2a22','#2f7a64','#a8e8d0',.06,'#3aa080',.2),.46,.50*k*eo(ramp(f,9.6,11)),9,4,lean=1.2,drops=6,dropv=.6*ramp(f,10,15)); puddle(m_liquid('#0c2a22','#2f7a64','#a8e8d0',.06),.95*eo(ramp(f,10,14))*(1-ei(ramp(f,18,23))),.04,3)
def gavel(f): # 기계재판: 쇠로 만든 판결의 망치가 받침을 내리친다
    ir=m_steel('#0c0d0f','#3a3c42','#a4a8b2',rust=.12,rough=.3); go=m_gold(); em=m_emit('#ff3a34',.6+3.4*ramp(f,8.8,10)*(1-ramp(f,12,17)),'#3a0808'); st=m_stone('#0e0f12','#33343a','#76787f'); up=eo(ramp(f,1,5.5),2); wd=eo(ramp(f,4,7.6),2); d=ei(ramp(f,7.8,10),2.6); bo=.16*math.exp(-abs(f-11.3)*.9)*(f>10); fall=ei(ramp(f,18,23)); o=[]
    H=[lathe('hd',[(0,-.46),(.24,-.46),(.27,-.42),(.27,-.30),(.21,-.26),(.21,.26),(.27,.30),(.27,.42),(.24,.46),(0,.46)],ir,8)]; H[0].rotation_euler=(0,0,.39)
    for p in H[0].data.polygons: p.use_smooth=False
    for z in (-.20,.20): q=prim('tor',go,major_radius=.225,minor_radius=.030,location=(0,0,z),major_segments=8,minor_segments=8); q.rotation_euler=(0,0,.39); H.append(q)
    q=prim('cyl',em,vertices=8,radius=.15,depth=.02,location=(0,0,-.465)); H.append(q); H.append(tube('hn',[(.18,0,0),(.60,0,0),(1.22,0,0)],[.060,.052,.064],ir,14)); H.append(prim('sph',go,radius=.085,location=(1.24,0,0),segments=16,ring_count=10))
    an=.12+.70*wd-.82*d+bo; piv_=(1.16,0,0); g=piv(H,piv_); put(g,(.86,.0,.72+.06*wd*(1-d)-2.0*(1-up)-1.9*fall),(0,an,-.32),1.06)
    B=[lathe('bs',[(0,0),(.44,0),(.46,.08),(.38,.12),(.36,.20),(.40,.24),(0,.24)],st,36),lathe('bt',[(.30,.242),(.33,.242),(.33,.252),(.30,.252)],em,36)]; group(B,(-.30,.36*0,-.6*(1-up)-.7*fall),(0,0,0),1.0)
    chunks(f,9.8,14,5,st,size=(.03,.09),speed=(1.2,2.6),up=(1.8,3.8),src=.35)
OBJ={k:globals()[k] for k in ('compass','silvernail','mimicblade','sedan','roomkey','fallwindow','linkring','chipaltar','trimask','icewreck','biotank','gavel')}

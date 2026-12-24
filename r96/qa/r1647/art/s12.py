# 사몽·역행·엔딩 보스 고유 스킬 입체 (5) : 백색 사수 · 스토리텔러 · 일곱 번째 나팔 · 미카엘라
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
from s9 import grid,solidify,copy,mixh
from s10 import cut
from s11 import star
def snipershell(f): # 백색 사수: 금띠를 두른 흰 철갑탄이 비스듬히 날아와 승강장 바닥에 박히고, 돌판이 솟구치며 탄이 터져 훈장이 쏟아진다
    wh=m_plain('#cfc8ba',.34,spec=.5); go=m_gold('#2a1c0a','#a07830','#f4d488',.26); tip=m_steel('#0c0d10','#4a4e56','#b4bac4',rust=.0,rough=.18); rb=m_plain('#7a0c18',.6); fl=m_stone('#1a1c1e','#4c5054','#8e9296'); fl2=m_stone('#26241c','#6a6248','#a89a70'); hot=m_emit('#ff7a2a',2.4*ramp(f,9.4,10.4)*(1-ramp(f,12.5,17))+.02,'#3a1006'); d=ei(ramp(f,3.5,10),1.6); bu=eo(ramp(f,11.4,15.6),2)*(f>11.4); fall=ei(ramp(f,17.5,23)); q0=quake(f,.05,3.4)
    D=Vector((-.56,-.10,-.82)).normalized(); E=Vector((-.10,-.10,.02)); L=1.18; pos=E-D*(.98*(1-d))+D*.26*eo(ramp(f,10,11.4)); Q=D.to_track_quat('Z','Y').to_euler()
    prof=[(0,.0),(.030,-.06),(.085,-.20),(.150,-.38),(.190,-.56),(.200,-.70),(.200,-.74)]; prof2=[(.200,-.74),(.200,-1.06),(.196,-1.10),(.170,-1.12),(.170,-1.16),(.205,-1.18),(.205,-1.26),(0,-1.26)]
    def shell():
        o=[lathe('tp',prof[:5],tip,40),lathe('bd',[(.190,-.56)]+prof[5:],wh,40),lathe('cs',prof2,wh,40)]+[lathe('gb',[(.192,z),(.216,z-.006),(.216,z-.044),(.192,z-.050)],go,40) for z in (-.545,-.74,-1.02)]
        for i in range(8): a=i*math.tau/8; o.append(tube('gl',[(math.cos(a)*.203,math.sin(a)*.203,z) for z in (-.80,-.90,-1.00)],.008,go,6)) # 금실 자수
        return o
    if bu<=0:
        g=group(shell()); e=node(g); e.rotation_euler=Q; e.location=pos+Vector((q0*.3,0,0)); g.rotation_euler=(0,0,f*1.1*(f<10)+10*1.1*(f>=10))
        for s in (-1,1): # 뒤로 나부끼는 띠
            P=[]; n=26; U=Vector((-D.z,0,D.x)).normalized()
            for i in range(n): u=i/(n-1); p=pos-D*(1.24+.72*u*(.45+.55*(1-ramp(f,9.5,11)))); P.append(p+U*(s*.10+.13*u*math.sin(u*7-f*1.6+s))+Vector((0,.10*u*math.cos(u*6-f*1.4+s),-.30*u*u*ramp(f,9.5,11.5))))
            V=[];Fc=[]
            for i,p in enumerate(P): w=.062*(1-.15*i/n); q=Vector((0,1,0))*w*math.cos(i*.25+s)+U*w*math.sin(i*.25+s)*.6; V+=[tuple(p+q),tuple(p-q)]
            Fc=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)]; o=obj('rb',V,Fc,rb); solidify(o,.012)
    else: # 탄피가 꽃처럼 벌어져 터진다
        for k in range(6):
            a0=k*math.tau/6; o=[]
            for x in shell()[:6]: L_=Vector(x.location); cut(x,lambda c,a0=a0:not(0<=((math.atan2(c.y,c.x)-a0)%math.tau)<math.tau/6)); solidify(x,.02); o.append(x)
            m_=a0+math.pi/6; dv=Vector((math.cos(m_),math.sin(m_),0)); g=group(o); e=node(g); g.location=dv*.30*bu+Vector((0,0,.0)); ax=Vector((-dv.y,dv.x,0)); g.rotation_mode='AXIS_ANGLE'; g.rotation_axis_angle=(.95*bu,ax.x,ax.y,0); e.rotation_euler=Q; e.location=pos+Vector((0,0,.10*bu-.9*ei(ramp(f,14,20))))
    # 승강장 돌판: 박힌 자리에서 바깥으로 솟구친다
    for i in range(11):
        a=i*math.tau/11+.15; k=back(ramp(f,9.8+.10*(i%3),11.8),1.5)*(1-ei(ramp(f,16.5,22.5))); R=.44+.10*(i%2); base=eo(ramp(f,9.6,10.8)); 
        c=Vector((-.12+math.cos(a)*(R+.12*k),-.12+math.sin(a)*(R*.76+.09*k),.02+.17*k*(1+.5*(i%3)/2)-.25*fall)); cube(fl2 if i%4==0 else fl,(.36*base+.001,.27*base+.001,.075),c,(-.85*math.sin(a)*k,.85*-math.cos(a)*k*-1*-1,a),bev=.010)
    for i in range(12): a=i*math.tau/12; base=eo(ramp(f,9.8,11.4)); k=.5*back(ramp(f,10.2,12.4),1.4)*(1-ei(ramp(f,17,22.5))); cube(fl,(.34*base+.001,.26*base+.001,.055),(-.10+math.cos(a)*.90,-.08+math.sin(a)*.66,.012+.05*k-.2*fall),(-.30*math.sin(a)*k,-.30*math.cos(a)*k*-1*-1,a),bev=.008)
    for i in range(10): # 쏟아지는 훈장
        t=(f-11.4-.12*i)/16; a=i*2.399; v=.8+.30*(i%4); s=(.080+.018*(i%3))*(1-ramp(f,17.5,21.5))
        if t<=0 or s<.02: continue
        z,l=fall_at(.45,1.9+.40*(i%4),t,4.0,.05); q=star(go,s,.026) if i%2 else lathe('md',[(0,.0),(s*.95,.0),(s,.012),(s*.95,.026),(0,.026)],go,24); rib=cube(rb,(s*.7,.012,s*1.3),(0,.0,s*1.4),bev=0); g=group([q,rib]); put(g,(-.10+math.cos(a)*(.1+v*min(t,.6)),-.12+math.sin(a)*(.1+v*min(t,.6))*.62,z),((t*10+i)*(1-l)+1.35*l,t*7*(1-l),i),1)
    chunks(f,9.8,18,4,fl,size=(.025,.07),speed=(1.2,2.8),up=(2.0,4.4),src=.3)
def inkhook(f): # 스토리텔러: 낚싯바늘이 원고 한 장을 꿰어 낚아채고, 찢긴 자리에서 먹물이 터져 안개로 번진다
    st=m_steel('#121418','#7a828c','#eef4fa',rust=.06,rough=.16); ln=m_plain('#c8c4b8',.5); pa=m_pale('#6a5f4c','#bcae90','#eadfc4',.9); tk=m_plain('#181210',.9); ink=m_liquid('#010102','#07060c','#262238',.08); ink2=m_liquid('#020103','#120814','#4a1a34',.12); d=ei(ramp(f,1.5,7.6),1.5); yk=eo(ramp(f,9.2,12.2),2.2)*(f>9.2); te=eo(ramp(f,11,15.5),1.8)*(f>11); fall=ei(ramp(f,17.5,23)); up=eo(ramp(f,.2,3.4),2)
    lift=1.02*yk; hx_,hy=.02,-.04; zt=1.62*(1-d)-.02*d+lift+.05*math.sin(f*2.2)*(f>11)*(1-te) # 바늘 끝 높이
    # 원고: 바늘에 꿰인 가운데가 뾰족하게 딸려 올라간다
    def sheet(u,v,s=0): 
        x=(u-.5)*1.46; y=(v-.5)*1.12; r=math.hypot(x-hx_,(y-hy)*1.15); pull=math.exp(-(r/.30)**1.25); z=.02+.035*math.sin(x*5+f*.5)*math.sin(y*6)+.10*max(0,abs(x)-.5)**1.4+lift*(pull*.92+.20*(1-min(1,r)))*(1-.35*te); q=1-.40*yk*(1-pull)*(1-te*.4); x2=hx_+(x-hx_)*q; y2=hy+(y-hy)*q
        if s: x2+=s*te*(.42+.25*abs(y)); z-=te*(.55*lift*pull+.10)+.0; y2-=.10*te*s; z=max(z,.03+.05*math.sin(x*9+y*7))
        return (x2,y2,z)
    jag=lambda y:hx_+.05*math.sin(y*23)+.035*math.sin(y*51)
    def half(s):
        o=grid('pg',lambda u,v:sheet(u,v,s),64,48,pa,hide=(lambda u,v:(((u-.5)*1.46-jag((v-.5)*1.12))*s<0)) if s else None); solidify(o,.012)
        for i in range(12): # 글줄(글자가 아닌 줄무늬)
            y=.43-i*.078; X0=-.60; X1=.60 if i%4!=3 else .20
            if s==0: seg=[(X0,X1)]
            elif s<0: seg=[(X0,min(X1,jag(y)-.03))]
            else: seg=[(max(X0,jag(y)+.03),X1)]
            for a,b in seg:
                if b-a>.06: m=max(4,int((b-a)/.05)); tube('ln',[Vector(sheet((a+(b-a)*j/m)/1.46+.5,y/1.12+.5,s))+Vector((0,-.004,.010)) for j in range(m+1)],.0080,tk,4)
    if up>.1:
        if te<=0: half(0)
        else: half(-1); half(1)
    # 낚싯바늘과 줄
    P=[]; 
    for i in range(34):
        t=i/33
        if t<.45: P.append(Vector((.17,0,.92-1.0*t/.45*.62)))
        else: a=(t-.45)/.55*math.pi*1.12; P.append(Vector((.0+.17*math.cos(a),0,.30-.20*math.sin(a))))
    tipz=P[-1]; o=[tube('hk',P,[.040-.030*max(0,(i-24)/9)**1.4 for i in range(34)],st,14),thorn(P[-5]+Vector((0,0,.0)),(.55,0,-.30),.13,.022,st)]; q=prim('tor',st,major_radius=.058,minor_radius=.020,location=(.17,0,.975)); q.rotation_euler=(math.pi/2,0,.5); o.append(q)
    g=group(o,(-tipz.x,0,-tipz.z-.02),(0,0,0),1); e=node(g); sw=.16*math.sin(f*.9)*(f<8)+.10*math.sin(f*2.4)*(f>10)*(1-te); zz=zt+.42*te; put(e,(hx_,hy,zz),(0,sw,-.35),1.05); top=Vector((hx_+.30+.95*math.sin(sw),hy-.05,zz+1.08)); 
    tube('li',spline([top,top+Vector((.06*math.sin(f*1.3),0,.35)),top+Vector((.10,.05,.7)),top+Vector((.14,.1,1.4))],14),.013,ln,6)
    # 터지는 먹물
    k=ramp(f,9.8,16.5)
    if 0<k<1:
        hh=.80*math.sin(min(1,k*2+.08)*1.5708)*(1-ei(ramp(f,12,16.6),1.3)); put(group(crown(ink,.22+.50*eo(k,2),max(.02,hh),13,5,lean=.55,thick=.05,wob=.3)),(hx_,hy,0),(0,0,0),(1.05,.72,1)); puddle(ink,(.26+.36*eo(k,2))*(1-.9*ei(ramp(f,14,20))),.050,6).location=(hx_,hy,0)
    r=random.Random(4)
    for i in range(22):
        t=(f-9.9-r.uniform(0,.9))/16; a=r.uniform(0,6.28); v=r.uniform(.7,2.1); s=r.uniform(.026,.070)*(1-ramp(f,15,19)); 
        if t<=0 or s<.010: continue
        z,l=fall_at(.12+.5*lift,r.uniform(1.6,3.8),t,4.2,.03); q=prim('sph',ink if i%4 else ink2,radius=s,location=(hx_+math.cos(a)*v*min(t,.6),hy+math.sin(a)*v*min(t,.6)*.66,z),segments=10,ring_count=8); q.scale=(.75,.75,1.7) if not l else (1.5,1.2,.25)
    for i in range(7): # 바늘에 매달려 길게 늘어지는 먹 줄기
        k2=eo(ramp(f,10.2+.2*i,13))*(1-ramp(f,15.5,19)); a=i*.9; b=Vector((hx_+.02+math.cos(a)*.10,hy+math.sin(a)*.04,max(.10,zz-.10+.06*abs(math.cos(a))))); L=min(b.z-.02,(.35+.12*(i%3))*k2)
        if k2>.05 and L>.05: tube('dr',[b,b+Vector((.02*math.sin(i),0,-L*.5)),b+Vector((.03*math.sin(i),0,-L))],[.022,.014,.030],ink,8)
def sleevehorn(f): # 일곱 번째 나팔: 나팔은 텅 빈 채 펄럭이는 거대한 소매였다. 이름표를 빨아들이다 '턱' 다물리고, 이름들이 작은 불빛으로 흩어진다
    cl_=m_liquid('#0a0b13','#141728','#2c365c',.66,scale=2.4); cl_.b.inputs['Coat Weight'].default_value=.10; cl_.b.inputs['Coat Roughness'].default_value=.45; cl_.b.inputs['Specular IOR Level'].default_value=.35; li=m_plain('#5a0c16',.8); tr=m_gold('#1c1208','#7a5a28','#d8b468',.32); fi=m_emit('#e0481a',.10+1.9*ramp(f,5,9.6)*(1-ramp(f,10.6,13.5)),'#200604'); pa=m_plain('#cbbf a6'.replace(' ',''),.85); tk=m_plain('#1a1210',.9); lt=m_emit('#ffd89a',2.2*(1-ramp(f,15,20))+.05,'#7a5020'); up=eo(ramp(f,.2,4.6),2); sn=ei(ramp(f,8.2,10.2),2.2); wh=eo(ramp(f,10.2,15),1.6)*(f>10.2); fall=ei(ramp(f,16.5,23)); inh=ramp(f,2.5,8.5)*(1-sn)
    # 소매: 바닥 어둠에서 솟아 굽어 앞으로 벌어진 옷자락
    C=spline([(.66,.40,-.40),(.70,.34,.40),(.46,.24,1.06),(.04,.06,1.36),(-.30,-.16,1.14)],60); n=60
    def ring(i,v,f=f):
        u=i/(n-1); T=(C[min(i+1,n-1)]-C[max(i-1,0)]).normalized(); N=(Vector((0,1,0))-T*T.y).normalized(); B=T.cross(N); a=v*math.tau; w=max(0,(u-.35)/.65); r=.185+.045*math.sin(u*9-f*1.1)*(1-u)*.6+.46*w**1.5*(1-.12*sn)*(1+.10*inh*math.sin(f*2.2)); fold=1+(.13+.15*w)*math.sin(a*7+u*8-f*.9)*(.55+.45*w)*(1-.6*sn*w)+.06*math.sin(a*13-u*15+f*1.7)*(.4+.6*w); flat=1+.10*sn*w; thin=1-.90*sn*w**.6; whip=.34*wh*(1-ramp(f,13.5,18))*math.sin(u*7-f*1.7)*u; suck=.10*inh*w*math.sin(a*3+f*2.6)
        p=C[i]+N*((math.sin(a)*r*fold*thin+suck) if 1 else 0)+B*(math.cos(a)*r*fold*flat+.05*sn*w*math.sin(a*2))+Vector((whip*.6,whip*.5,whip-1.05*ei(ramp(f,12.5,19),1.4)*u-1.5*(1-up)-1.2*fall)); 
        if p.z<.03 and u>.25: p.z=.03+.02*math.sin(a*5+i)
        return p
    q=grid('sl',lambda a,b:tuple(ring(min(n-1,int(round(a*(n-1)))),b)),n-1,72,cl_,True); solidify(q,.022); q2=grid('ln',lambda a,b:tuple(ring(min(n-1,20+int(round(a*(n-21)))),b).lerp(C[min(n-1,20+int(round(a*(n-21))))]+Vector((0,0,-1.05*ei(ramp(f,12.5,19),1.4)*(20+a*(n-21))/n-1.5*(1-up)-1.2*fall)),.055)),n-21,72,li,True)
    tube('tm',[ring(n-1,j/72) for j in range(73)],.040,tr,10); tube('tm',[ring(n-4,j/72) for j in range(73)],.020,tr,8); cu=[[ring(n-4+k,j/72) for j in range(73)] for k in range(4)]; solidify(grid('cu',lambda a,b:tuple(cu[min(3,int(round(a*3)))][min(72,int(round(b*72)))]),3,72,m_gold('#140d06','#5a3f1c','#a8843c',.42)),.034)
    for k in range(5): # 안쪽에서 달아오르는 빛
        i=44-k*7; c=C[i]+Vector((0,0,-1.5*(1-up)-1.2*fall-1.05*ei(ramp(f,12.5,19),1.4)*i/n)); 
        if f<14: s=(.115-.012*k)*(1-.7*sn); q=prim('sph',fi,radius=max(.004,s),location=c,segments=14,ring_count=10)
    # 빨려 드는 이름표: 소용돌이로 돌며 입으로 들어간다
    M=C[-1]; T=(C[-1]-C[-3]).normalized(); r=random.Random(12)
    for i in range(16):
        t0=1.0+i*.42; u=ramp(f,t0,t0+5.6)
        if u<=0 or u>=1 or f>10.2: continue
        a=i*2.4+u*7.0; R=(1.0-.10*(i%3))*(1-u)**.85; p=M+T*(.62*(1-u)**.7-.25*u)+Vector((math.cos(a)*R*.62,-.10+math.sin(a)*R*.40,math.sin(a)*R*.55)); p.z=max(.05,p.z); s=(1-.55*u)*min(1,(f-t0)/1.2)
        o=[cube(pa,(.115,.010,.30),(0,0,0),bev=0),tube('st',[(0,0,.15),(.01,0,.20),(-.01,0,.25)],.008,li,5)]+[tube('nm',[(-.030,-.008,.09-.055*j),(.030,-.008,.09-.055*j)],.007,tk,4) for j in range(4)]; g=group(o); put(g,p,(.4*math.sin(a),a*.8,a),max(.01,s))
    for i in range(20): # 흩어지는 이름들: 작은 불빛
        t=(f-10.2-.10*(i%7))/16; a=i*2.399; v=.55+.16*(i%6); s=(.030+.010*(i%3))*min(1,t*9)*(1-ramp(f,17,21.5))
        if t<=0 or s<.006: continue
        p=M+Vector((math.cos(a)*v*t*(2.3 if math.cos(a)>0 else 1.25)-.03,-.15+math.sin(a)*v*t*1.2,.10+math.sin(a*1.7)*.35*t+(.9+.25*(i%4))*t-.35*t*t)); q=prim('sph',lt,radius=s,location=p,segments=10,ring_count=8); q.scale=(.8,.8,1.35)
    so=m_soil()
    for i in range(8): a=i*.785+.2; k=eo(ramp(f,.8+i%3*.6,4.8))*(1-fall); rock((.64+math.cos(a)*.27,.42+math.sin(a)*.18,.02),(.07+.04*(i%3))*k+.001,so,i,rot=k,flat=.7)
def rampart(f): # 미카엘라: 하얀 벽을 뚫고 무너진 성벽이 밀고 들어온다. 거대한 시곗바늘이 단두대처럼 떨어져 꽂히면 금 사이로 빛이 새고 검은 매듭이 끊어지며 허물어진다
    st=m_stone('#1a181c','#4e4a50','#8e8a8c'); st2=m_stone('#241e20','#5e5458','#a09698'); wp=m_plain('#b9b4ac',.8); ir=m_steel('#030304','#121114','#5e5a68',rust=.04,rough=.24); go=m_gold('#1c1208','#7a5a2a','#d8b468',.3); kn=m_plain('#060406',.6,spec=.4); li=m_emit('#d89a4a',.05+1.6*ramp(f,10.2,12.6)*(1-ramp(f,16.5,21)),'#4a3420'); push=eo(ramp(f,.4,7.0),1.8); dr=ei(ramp(f,7.0,10),2.5); q0=quake(f,.05,3.1); cr=ei(ramp(f,12.4,20),1.5); fall=ei(ramp(f,18,23)); r=random.Random(21); o=[]
    # 성벽: 어긋난 돌벽돌. 금(가운데 비스듬한 줄)을 따라 양쪽으로 갈라진다
    rows=8; bw,bh=.27,.165; Yb=.95*(1-push)
    gapx=lambda z:.04+.18*math.sin(z*3.1+.6)-.10*z
    for j in range(rows+2):
        z=bh*(j+.5); cols=8
        for i in range(-cols//2-1,cols//2+1):
            x=(i+.5+(.5 if j%2 else 0))*bw; h1=r.random(); h2=r.random(); h3=r.random(); top=1.30-.22*abs(x)**1.5+.10*math.sin(x*5)
            if abs(x)>1.00-.10*h1*(j%3): continue
            if j>=rows: # 총안
                if (i%2==0)==(j%2==0) or j>rows or abs(x)>.82: continue
            elif z>top+.06*h2: continue
            s=1 if x>gapx(z) else -1; op=(.05+.16*z)*eo(ramp(f,10,12.4),2)+.10*cr*z; near=math.exp(-abs(x-gapx(z))/.22); t0=12.6+3.4*(1-z/1.5)+1.6*h1; t=max(0,(f-t0)/16); dy=-(.10+.35*h2)*min(1,t*4); dz=-4.8*t*t+.35*t; p=Vector((x+s*op+s*.6*t*h3,Yb+dy-.05*near*op*3,z+dz)); 
            if p.z<bh*.4: p.z=bh*.4*(1-fall)-.1*fall if t>0 else p.z
            sh=.92+.10*h3; sc=1-ramp(f,20,23); b=cube(st if h2>.35 else st2,(bw*.955*sh*sc+.001,.30*sc+.001,bh*.93*sc+.001),p,((h1-.5)*.05+t*6*(h2-.5),s*op*.55*z+(h3-.5)*.05+t*7*(h1-.5),(h2-.5)*.06),bev=.014); o.append(b)
    # 금 사이로 새는 빛
    k=eo(ramp(f,10,12.6),2)*(1-ramp(f,15.5,20)); 
    if k>.03: 
        V=[];n=16
        for i in range(n+1): z=.02+.92*i/n*k; w=(.008+.040*(z/1.3))*k*(1+.4*math.sin(i*2.2)); V+=[(gapx(z)-w,Yb-.02,z),(gapx(z)+w,Yb-.02,z)]
        o.append(obj('lt',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],li))
    root=group(o); put(root,(0,.10+q0*.3,-.05-.9*fall),(0,0,.16),1.0)
    # 뚫린 하얀 벽: 얇은 회벽 조각이 앞으로 튄다
    for i in range(16):
        a=i*math.tau/16+.1; t=(f-1.6-.35*(i%4))/16; R=.62+.22*(i%3)/2
        if t<=0: s=.24*eo(ramp(f,0,1.2)); p=(math.cos(a)*R,.06,.62+math.sin(a)*.58); rot=(0,0,0); 
        else: s=.24*(1-ramp(f,7.5,10.5)); zz,l=fall_at(.62+math.sin(a)*.58,.9,t,3.4,.03); p=(math.cos(a)*(R+.62*min(t,.5)),-.06-1.1*min(t,.5),zz); rot=(t*7*(1-l)+1.5*l,t*4*(1-l),i)
        if s>.02: q=extr('pl',[(-s*.6,-s*.4),(s*.2,-s*.62),(s*.66,-s*.05),(s*.30,s*.55),(-s*.45,s*.42)],.022,wp,bev=0); put(q,p,rot,1)
    # 거대한 시곗바늘
    H=[(0,-.02),(.095,.18),(.060,.34),(.165,.50),(.200,.62),(.125,.76),(.066,.84),(.066,1.14),(.135,1.22),(.066,1.33),(0,1.38)]; g=[extr('hd',H+[(-x,z) for x,z in H[::-1][1:-1]],.10,ir,bev=.014),tube('he',[(x*.86,-.056,z) for x,z in H]+[(-x*.86,-.056,z) for x,z in H[::-1][1:]],.010,go,6)]; w_=prim('tor',go,major_radius=.140,minor_radius=.030,location=(0,0,.625)); w_.rotation_euler=(math.pi/2,0,0); g.append(w_); g.append(prim('sph',go,radius=.068,location=(0,-.04,1.22),segments=14,ring_count=10)); g=group(g); e=node(g); z0=.80*(1-dr)*eo(ramp(f,2,6))+.10*dr+(.10*(1-dr))-.52*cr-.8*fall; put(e,(.02+.10*cr,-.24,z0),(-.05-.12*cr,.10+.05*math.sin(f*1.2)*(f<8)+q0*.6+.55*cr,.10),1.0)
    # 매듭: 바늘에 잘려 풀려 나가는 검은 끈
    ct=eo(ramp(f,10,14.5),1.8)*(f>=10)
    for s in (-1,1):
        A=[]; m=30
        for i in range(m): u=i/(m-1); a=u*5.4; b=Vector((s*(.06+.42*u)+.0,-.40,.13+.10*math.sin(a+s)*(1-u))); fr_=Vector((s*(.20+1.0*u),-.42-.12*math.sin(u*9+f*1.5),.05+.52*u*math.sin(ct*2.4)*(1-.4*u)+.10*math.sin(u*10-f*1.8)*ct)); A.append(b.lerp(fr_,ct)-Vector((0,0,.4*fall)))
        kk=eo(ramp(f,4,8)); 
        if kk>.1: tube('kn',A[:max(4,int(m*kk))],[.036*(1-.5*i/m) for i in range(max(4,int(m*kk)))],kn,10)
    if 5<f<10.2: q=prim('tor',kn,major_radius=.095,minor_radius=.045,location=(.0,-.41,.14)); q.scale=(1.3,1,1); q.rotation_euler=(1.1,.4,0); q=prim('tor',kn,major_radius=.085,minor_radius=.040,location=(.03,-.43,.13)); q.scale=(1,1.3,1); q.rotation_euler=(.9,-.6,.5)
    chunks(f,10,14,5,st,size=(.03,.08),speed=(1.0,2.4),up=(1.6,3.6),src=.35)
OBJ={k:globals()[k] for k in ('snipershell','inkhook','sleevehorn','rampart')}

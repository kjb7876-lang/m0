"""R2407 첫 심사에서 짚인 재해 시트 다시 그리기: 과전류 번개·도깨비불이 맞는 순간·눈보라·핵폭발. 외부 그림 없음, 임시본.
/tmp/bv/bin/python redraw.py <출력> <이름,…>   칸 크기는 disaster-art-r2403.js 의 표와 같아야 한다"""
import os,sys,math
from themes import *
from simfx import COLD,GHOST,SOOT,HOT
from scipy.ndimage import map_coordinates
ICE=[(0,'#22394f'),(.3,'#4a7090'),(.55,'#86b1cd'),(.8,'#c6e2f1'),(1,'#f6fdff')]
def polyline(x,y,P,w):
    """점을 잇는 선까지의 거리 / 굵기(점마다)"""
    return dist_segs(x,y,[(*P[i],*P[i+1],max(1e-4,(w[i]+w[i+1])/2)) for i in range(len(P)-1)])
def arc(W,H,ax,ay,N):
    """방전: 희고 가는 심 하나가 꺾이며 내달리고 가지가 칸마다 바뀐다. 번짐은 심 둘레에만"""
    res=[]
    for i in range(N):
        x,y=grid(W,H,cx=0,cy=ay,unit=W); R=np.random.default_rng(910+i); hw=H/W*.5; C=Cell(W,H)
        P=[np.array([0.,0.]),np.array([1.,0.])]; am=.62*hw
        for d in range(5): # 가운데를 거듭 꺾는다: 큰 꺾임 몇 개와 잔 떨림
            Q=[P[0]]
            for a,b in zip(P,P[1:]): c=a+(b-a)*R.uniform(.36,.64); c[1]+=R.choice([-1,1])*am*R.uniform(.35,1.); Q+=[c,b]
            P=Q; am*=.5
        M=np.array(P); M[:,1]=np.clip(M[:,1],-hw*.8,hw*.8); F=[]
        for k in R.choice(np.arange(3,len(M)-6),4,False): # 가지: 나아가는 쪽으로 갈라지고 바깥으로 갈수록 가늘게
            d=1 if R.random()<.5 else -1; p=M[k].copy(); L=[p.copy()]; a=R.uniform(.45,.95)
            for _ in range(int(R.integers(5,9))): a_=a+R.uniform(-.8,.8); p=p+np.array([math.cos(a_),d*math.sin(a_)])*R.uniform(.02,.045); p[1]=np.clip(p[1],-hw*.92,hw*.92); L.append(p.copy())
            F.append(np.array(L))
        e=1.; u=1/W
        for col,wm,wf,al in (('#160204',5.2,3.,.9),('#b01c14',3.8,2.2,1.),('#e8895a',2.2,1.1,1.),('#ffeed6',1.42,.0,1.)):
            d=polyline(x,y,M,[wm*u]*len(M)); C.over(hexc(col),smooth(1.25,.75,d)*e*al)
            if wf:
                for L in F: C.over(hexc(col),smooth(1.25,.75,polyline(x,y,L,np.linspace(wf,.3,len(L))*u))*e*al)
        for _ in range(4): qx,qy=R.uniform(.05,.95),R.uniform(-.8,.8)*hw; C.over(hexc('#ffb27c'),smooth(1.4,.5,np.hypot(x-qx,y-qy)/(R.uniform(.7,1.3)*u))*.9)
        # 말뚝에서 말뚝까지 이어 붙이는 그림이라 좌우 끝은 옅게 하지 않는다(위아래만)
        yy=np.mgrid[0:H*2,0:W*2][0]; f=smooth(1,9,np.minimum(yy,H*2-1-yy).astype(np.float32)); a_=np.clip(C.a,0,1)*f; o=np.concatenate([C.rgb*f[...,None],a_[...,None]],-1).reshape(H,2,W,2,4).mean((1,3)); al=o[...,3:]; res.append(Image.fromarray((np.concatenate([np.clip(np.where(al>1e-3,o[...,:3]/np.maximum(al,1e-3),0),0,1),al],-1)*255+.5).astype(np.uint8),'RGBA'))
    return res
def wisphit(W,H,ax,ay,N):
    """도깨비불이 닿는다: 같은 청록 불이 갈래갈래 위로 찢기며 옅어진다. 가운데 갈래에 비명 지르는 얼굴이 길게 늘어난다"""
    T=[(-.5,-.1,.62,.2,-.55,.05),(.52,-.09,.7,.21,.5,.0),(-.2,-.12,1.1,.24,-.2,.03),(.27,-.11,1.22,.25,.28,.06),(0,-.02,1.2,.34,.04,.0),(-.68,.05,.5,.16,-.7,.1),(.72,.06,.46,.16,.75,.09),(-.36,.08,.86,.22,-.42,.04),(.38,.09,.76,.21,.4,.02)]; res=[]
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); f=float(1-smooth(.7,1,u)); s=smooth(.9,.2,r+(noise(697,t/TAU*4,r*.5,5)-.5)*.5)*min(1,u*8); G.over(hexc('#03100f'),s*.62*f); R=np.random.default_rng(58)
        if u<.2: q=np.hypot(x,(y+.1)*1.7); b=smooth(.5,.1,q+(noise(765,t/TAU*3,q*.6,6)-.5)*.35)*(1-u/.2); G.over(ramp(np.clip(b*1.1,0,1),COLD),b)
        for j,(bx,by,h,w,ln,dl) in enumerate(T):
            v=float(np.clip((u-dl)/(.62-dl),0,1)); g=1-(1-v)**2.6; hh=h*(.25+.8*g); up_=.28*h*float(smooth(.3,1,u)); w_=w*(1.15-.35*v)
            k=(by-up_-y)/hh; kc=np.clip(k,0,1.3); wx=(noise(770+j,x*.6+j*.3,y*.55+u*1.5,5)-.5); wx2=(noise(780+j,x*1.3,y*1.1+u*2.6,6)-.5); cx=bx*(1+.18*g)+ln*.2*kc**1.4+.1*np.sin(k*5+j*2-u*9)*kc; X=(x-cx+wx*.34*kc**.6+wx2*.12)/(w_*np.clip(1.02-kc,0,2)**.62*(.62+.9*kc*(1-kc))+1e-3)
            e=1-np.abs(X); lo=smooth(-.1,.1+.25*u,k+wx2*.3); m=smooth(0,.28,e)*lo*smooth(1.02,.86,k+wx*.25); m=m*(1-smooth(.42,.98,u)*smooth(.25,.75,noise(790+j,x*.9,y*.8+u,7)))
            hot=np.clip(e*1.05,0,1)*(1.02-.62*kc)*(1.06-.62*u)+wx2*.5; C.over(ramp(np.clip(hot,0,1),COLD),m*f*(.96-.3*u))
            if j==4: # 가운데 갈래에 늘어난 얼굴
                st=1.05+1.1*u; d,b=face((x-cx),(y-(by-up_-hh*.47))/st,0,0,.3*(.8+.3*g),757,.75+1.*u,-.04); kf=float(smooth(.1,.22,u)*smooth(.86,.55,u)); C.over(hexc('#02100f'),d*m*kf*.9); C.over(hexc('#eafbe4'),b*m*kf*.35)
        for j in range(24):
            q=u*1.5-R.uniform(.05,.55); a_=R.uniform(-.9,.9); v=R.uniform(.75,1.5)
            if 0<q<1: qx,qy=a_*(.4+.45*q)+.05*math.sin(q*9+j),-.2-v*q*1.05; z=R.uniform(.012,.026)*(1-q)**.5; C.over(ramp(np.full(x.shape,.92-.45*q),COLD),smooth(1,.35,np.hypot((x-qx)/z,(y-qy)/(z*2)))*(1-q)**.6)
        G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); res.append(G.grow(1.2,'#020a0a',.5).image())
    return res
def snowcloud(W,H,ax,ay,N):
    """눈보라: 머리 위 높이 뜬 얼음빛 구름 띠에서 눈발이 비스듬히 몰아치고, 땅 가까이에서는 눈이 눕듯 휩쓸린다"""
    res=[]; un=W*.46; gy=(.91-ay)*H/un
    for i in range(N):
        p=i/N; x,y=grid(W,H,cx=ax,cy=ay,unit=un); C=Cell(W,H); R=np.random.default_rng(64)
        # 구름: 바람에 찢겨 옆으로 늘어난 폭풍 띠. 안쪽 결만 흐르고 바깥 모양은 숨만 쉰다
        n=noise(641,x*.32-p,y*.9,4); n2=noise(642,x*.5-p,y*1.5,6); n3=noise(643,x*1.-p*2,y*2.4,8); s0=noise(644,(x-y*.5)*.4+.013*math.sin(p*TAU),y*.75+.013*math.cos(p*TAU),5); env=(1-smooth(.3,1.,np.abs(x)))*np.exp(-((y+.02+.07*np.sin(x*3.1+.6))/np.where(y>0,.25,.17))**2); v0=env*1.2+(s0-.5)*1.5*env**.4+(n2-.5)*.5*env**.4+(n3-.5)*.22*env**.3; m=smooth(.22,.8,v0); v=np.clip(.46-y*1.7+(n2-.5)*.95+(n3-.5)*.55+(n-.5)*.3,0,1)
        C.over(ramp(v,[(0,'#1f4a72'),(.35,'#4a86b6'),(.68,'#9fd0ee'),(1,'#f1fafe')]),m*.62)
        for j in range(150):
            q=(R.random()+p*(1+j%2))%1; x0=R.uniform(-1.0,.42); d=R.random(); X=x0+q*(.56+.1*d); Y=.08+q*(gy-.08); s=(.007+.011*d); L=s*(3.6+5*d); b=math.atan2(gy,.62)+.06*math.sin(j); XX=(x-X)*math.cos(b)+(y-Y)*math.sin(b); YY=-(x-X)*math.sin(b)+(y-Y)*math.cos(b); C.over(hexc('#f4fbff' if j%3 else '#b9d8ea'),smooth(1,.25,np.hypot(XX/L,YY/s))*math.sin(q*math.pi)**.5*(.55+.45*d))
        yy=(y-gy)/.2; band=np.exp(-(yy**2)*1.2)*(1-smooth(.6,1.,np.abs(x))); w1=noise(651,x*.22-p,y*2.6+x*.12,5); w2=noise(652,x*.4-p*2,y*5.+x*.2,6); q=smooth(.5,.86,w1*.62+w2*.5)*band; C.over(ramp(np.clip(w2*.7+.35,0,1),[(0,'#86b1cd'),(1,'#f4fcff')]),q*.9) # 땅을 스치는 눈바람
        res.append(C.grow(1.2,'#1c3346',.3).image())
    return res
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def nuke(W,H,ax,ay,N):
    """큰 폭발: 불덩이가 기둥을 끌고 솟아 뭉게뭉게 말리는 버섯구름이 된다. 갓에 뚫린 눈과 벌어진 입 안에서 불이 비치고, 갓 아래는 불빛을 받는다"""
    U=27; g=Gas((128,128,112),U,71); px=W*.46/2.38; x,y,z=g.x,g.y,g.z; rr=np.hypot(x,y)+1e-4; res=[]; NN=[np.abs(g.noise(c)*2-1) for c in (13,27,52)]; NN=[q/np.percentile(q,97) for q in NN]; cube=np.clip(1-(NN[0]*.55+NN[1]*.32+NN[2]*.18),0,1); mid=np.array(g.n)/2; R=np.random.default_rng(72)
    def bil(X,Y,Z,s=1.): return map_coordinates(cube,[mid[0]+X*U*s,mid[1]+Y*U*s,Z*U*s],order=1,mode='mirror')
    def ball(sd,hx,c,r,ht): # 뭉치 하나를 제 둘레 칸에만 더한다
        lo=[max(0,int(c[a]*U+(mid[a] if a<2 else 2)-(r+.3)*U)) for a in range(3)]; hi=[min(g.n[a],int(c[a]*U+(mid[a] if a<2 else 2)+(r+.3)*U)+2) for a in range(3)]
        if any(l>=h for l,h in zip(lo,hi)): return
        S=tuple(slice(l,h) for l,h in zip(lo,hi)); q=np.sqrt((x[S]-c[0])**2+(y[S]-c[1])**2+(z[S]-c[2])**2)-r; o=sd[S]; m=q<o; hx[S]=np.where(m,ht,hx[S]); sd[S]=smin(q,o,.05)
    CAP=[(j*TAU/13+R.uniform(-.16,.16)+(k&1)*.24,k*TAU/7+R.uniform(-.25,.25),R.uniform(.74,1.22),R.random()) for k in range(7) for j in range(13)]; SK=[(j*TAU/30+R.uniform(-.1,.1),R.uniform(.55,1.),R.uniform(.12,.25),R.random()) for j in range(30)]; ST=[(j*2.4,j/16,R.uniform(.8,1.2),R.random()) for j in range(16)]
    X2,Y2=up2(W,H,ax,ay,px); up=z*.866+y*.5; depth=-.866*y+.5*z
    for i in range(N):
        u=(i+.5)/N; s=1-math.exp(-u*5.2); zc=.5+2.02*s; Rc=.1+.72*s; a=.38+.24*s; roll=u*2.6+s*2.4; st=float(smooth(.05,.24,u)); er=float(smooth(.68,1,u)); sd=np.full(g.n,9.,np.float32); hx=np.zeros(g.n,np.float32)
        sd=np.minimum(sd,(np.sqrt((rr/(Rc+a*.55))**2+((z-zc-.06)/(a*1.))**2)-1)*a*.9).astype(np.float32)
        for th,ps,k,h_ in CAP: q=ps-roll; q2=Rc+a*.8*math.cos(q); rq=.27*k*(.55+.6*s)*(.8+.3*math.cos(q)); ball(sd,hx,(q2*math.cos(th),q2*math.sin(th),zc+a*.86*math.sin(q)),rq,h_)
        if st>.02:
            for a_,k,q,h_ in ST: zz=((k+u*1.5)%1)*(zc-.1); ball(sd,hx,(.13*st*math.cos(a_+u*3),.13*st*math.sin(a_+u*3),zz),(.27+.16*math.exp(-zz/.3)+.1*smooth(zc-.9,zc-.1,zz))*q*st,h_)
            for th,q,r_,h_ in SK: Rg=(.4+1.32*s)*q; ball(sd,hx,(Rg*math.cos(th),Rg*math.sin(th),.05+r_*.5),r_*(.7+.7*s)*st*(1.2-.35*u),h_)
        B=bil(x,y,z-u*2.6+6); sd=sd-(.24*B-.09)+er*.42*(1-bil(x,y,z+u,1.6)); d=np.clip(-sd/.1,0,1)*(z>-.03)
        kf=float(smooth(.24,.4,u)); fy=zc*.866-.02; fd,_=face(x,-up,0,-fy,1.0*(.7+.3*s),731,.45+1.05*float(smooth(.36,.66,u)),.05); hole=fd*(depth>.5*zc+.02)*kf; d=d*(1-smooth(.25,.7,hole)); hot=float(1-smooth(.05,.4,u)); val=1-B; core=np.clip(-sd/.28,0,1)
        cr_=np.exp(-((x+.1)**2+(up-zc*.866-.05)**2)/(.62*(Rc+a))**2); so=smooth(.34,.74,val)*float(smooth(.03,.13,u)); h=np.clip(hot*(1.22-.75*hx*(1-hot*.6)-.55*B+.5*core+.62*cr_)-.12*(1-hot)-so*(1.-.35*cr_)*hot,0,1.15); # 불덩이가 커지는 칸: 가운데는 누렇게 타고 골마다 그을음이 낀다
        un=smooth(zc+.15,zc-.45,z)*(rr<Rc+a)*float(smooth(.12,.3,u)*(1-smooth(.55,.85,u))); h=np.maximum(h,un*smooth(.5,.95,val)*.6); h=np.maximum(h,fd*kf*(depth>.5*zc-.5)*(depth<.5*zc+.03)*(1-er)*smooth(.3,.8,bil(x,y,z-u*4+9,1.4))*(1.*(up<fy-.05)+.3)*1.05)
        g.d=(d*1.05).astype(np.float32); g.h=np.where(d>0,h,0).astype(np.float32); li,he,al=render(g,W*2,H*2,ax,ay,px*2,sig=.32,glow=.3,amb=.1); l2,_,_=render(g,W*2,H*2,ax,ay,px*2,sig=.32,glow=.3,amb=0.,light=(.12,-.62,-.78))
        f=float(1-smooth(.82,1,u)); C=ink(smooth(.04,1.02,li)**1.1*(1-.62*float(smooth(.08,.7,hot))),he,al,smoke=[(0,'#080605'),(.2,'#241b18'),(.45,'#54473f'),(.72,'#94836f'),(1,'#dccbb0')],W=W,H=H,hk=1.05,gain=1.,cut=.12,al=f); fire=smooth(.25,.95,l2)*float(smooth(.12,.3,u)*(1-smooth(.62,.95,u)))*smooth(-(zc*.866)-.25,-(zc*.866)+.35,Y2); C.rgb=np.clip(C.rgb+hexc('#ff6a24')*(fire*.7)[...,None]*C.a[...,None],0,C.a[...,None])
        G=Cell(W,H); xx,yy,r,t=gr(W,H,ax,ay,W*.46); m=smooth(1.05,.3,r+(noise(696,t/TAU*4,r*.5,5)-.5)*.4)*min(1,u*8); G.over(ramp(m,[(0,ROCK[1]),(1,'#050303')]),m*.85*f); crack(G,xx,yy,np.random.default_rng(38),13,1.0*min(1,.35+u*5),FIRE,f*(1-smooth(.4,.8,u)),.5,.012); G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); res.append(G.grow(1.6,'#080505',.55).image())
    return res
RD=dict(arc=(128,80,0,.5,8,arc),wisphit=(224,224,.5,.74,12,wisphit),snowcloud=(384,352,.5,.2,8,snowcloud),nuke=(384,448,.5,.84,24,nuke))
if __name__=='__main__':
    import time
    for k in sys.argv[2].split(','):
        t=time.time(); w,h,ax,ay,n,f=RD[k]; c=f(w,h,ax,ay,n); fit(c,6 if w<384 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//12),cols=6); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB',round(time.time()-t),'s',flush=True)

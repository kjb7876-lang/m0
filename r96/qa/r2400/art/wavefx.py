"""R2403 홍수·회오리: 말려 부서지는 파도(3차원 곡면을 직접 찍음), 소용돌이로 감기는 검은 물, 나선 결이 도는 회오리.
/tmp/bv/bin/python wavefx.py <출력> <wave|puddle|tornado,…>"""
import os,sys,math
from disasters import *
from fluid import Gas,render
from simfx import ink,face,up2,haunt
from scipy.interpolate import CubicSpline
from scipy.ndimage import map_coordinates,gaussian_filter
INKW=[(0,'#03080a'),(.3,'#0a2024'),(.52,'#1c4a4b'),(.72,'#4f8a84'),(.88,'#b5d2c6'),(1,'#f2f6ea')]
FULL=np.array([(-1.25,0),(-.85,.1),(-.45,.44),(-.15,.86),(.14,1.04),(.44,.97),(.64,.74),(.6,.5),(.47,.44),(.4,.52),(.34,.7),(.16,.72),(.03,.5),(.03,.22),(.2,.05),(.5,0)]); SW=np.array([(-1.25,0),(-.95,.06),(-.7,.17),(-.45,.28),(-.25,.35),(-.08,.37),(.02,.35),(.08,.31),(.12,.27),(.16,.23),(.2,.2),(.25,.16),(.3,.12),(.36,.08),(.43,.03),(.5,0)]); DOWN=np.array([(-1.25,0),(-.9,.05),(-.5,.2),(-.15,.38),(.15,.46),(.5,.42),(.78,.24),(.86,.06),(.84,.02),(.8,.03),(.76,.05),(.72,.06),(.7,.05),(.74,.03),(.85,.01),(1.0,0)])
def wave(W,H,ax,ay,N):
    """홍수: 검은 물이 솟아 소용돌이로 말리고, 물마루의 거품이 할퀴는 손가락이 되어 덮친다. 물벽 속에는 가라앉은 얼굴들"""
    U=W*.46*2*.8; S,Z=1700,1000; sv=np.linspace(0,1,S); zv=np.linspace(-1,1,Z); res=[]; R0=np.random.default_rng(5); az=math.radians(24); ca,sa=math.cos(az),math.sin(az); ns=np.linspace(0,1,16); nz=noise(801,np.broadcast_to(zv*1.6,(4,Z)),np.zeros((4,Z)),6)[0]-.5
    fing=[(R0.uniform(-.92,.92),R0.uniform(.05,.09),R0.uniform(.55,1.25),R0.uniform(-.5,.5)) for _ in range(17)]
    for i in range(N):
        u=(i+.5)/N; g=float(smooth(0,.42,u)); c=float(smooth(.5,.8,u)); f=float(1-smooth(.84,1,u)); K=SW*np.array([1,.25+.75*min(1,u/.2)])*(1-g)+FULL*g; K=K*(1-c)+DOWN*c; P=CubicSpline(ns,K)(sv); adv=-.06+.2*u
        env=np.clip(1-np.abs(zv)**2.6,0,1)**.8; h=env*(1+nz*.35); X=P[:,:1]*(.55+.45*env)+adv+nz*.22*(P[:,1:]>.05); Y=P[:,1:]*h*1.02; Zz=np.broadcast_to(zv*.86,X.shape)
        # 물마루 끝을 손가락 모양으로 찢는다: 마루 끝(s≈.43)이 손가락마다 다르게 뻗는다
        tip=smooth(.33,.45,sv)[:,None]*smooth(.56,.46,sv)[:,None]; reach=np.zeros(Z); fm=np.zeros(Z)
        for (q,w,l,b) in fing: e=np.exp(-((zv-q)/w)**2); reach=np.maximum(reach,e*l); fm=np.maximum(fm,e)
        X=X+tip*reach*(.3*g)*(1-c*.4); Y=Y-tip*reach*(.4*g)*(1-c); Y=np.maximum(Y,0)
        dXs,dXz=np.gradient(X); dYs,dYz=np.gradient(Y); dZz=.86*2/Z; nx=dYs*dZz; ny=-dXs*dZz; nzv=dXs*dYz-dYs*dXz; L=np.sqrt(nx*nx+ny*ny+nzv*nzv)+1e-12; nx,ny,nzv=nx/L,ny/L,nzv/L
        px=W*2*ax+(X*ca-Zz*sa)*U; dep=X*sa+Zz*ca; py=H*2*(ay-.055)-Y*math.cos(math.radians(30))*U+dep*.5*U
        vx,vy,vz=sa*.866,.5,ca*.866; fl=np.sign(nx*vx+ny*vy+nzv*vz); fl[fl==0]=1; nx,ny,nzv=nx*fl,ny*fl,nzv*fl; lx,ly,lz=-.55,.78,.3; dif=np.clip(nx*lx+ny*ly+nzv*lz,0,1); hx,hy,hz=lx+vx,ly+vy,lz+vz; hl=math.sqrt(hx*hx+hy*hy+hz*hz); spc=np.clip((nx*hx+ny*hy+nzv*hz)/hl,0,1)**38
        sg=np.broadcast_to(sv[:,None]*9,X.shape); zg=np.broadcast_to(zv*5,X.shape); st=noise(802,sg*.33-u*2.2+zg*.05,zg*.9,7,oct=4); st2=noise(803,sg*.5-u*3.2,zg*2.1,8,oct=3); line=1-np.abs(2*st-1); inner=smooth(.46,.52,sv)[:,None]
        v=.16+.34*dif+.5*np.clip(line-.55,0,1)*1.3*(1-.35*inner)+spc*.75-inner*.13*smooth(.5,.8,Y/np.maximum(1.04*h,.05))*1.4
        foam=smooth(.34,.47,sv)[:,None]*smooth(.6,.5,sv)[:,None]; foam=np.maximum(foam*np.broadcast_to(.35+.65*fm,X.shape)*g,smooth(.94,1,sv)[:,None]*.9*g); foam=np.maximum(foam,c*smooth(.35,.75,st2+.15)*smooth(.15,.5,sv)[:,None]); v=v+foam*(.42+.5*st2)
        if g>.5:
            for j,(fs,fz,sc) in enumerate([(.8,.28,.2),(.77,-.3,.18),(.83,.72,.15)]):
                d,b=face((zv-fz)[None,:]*np.ones((S,1)),(fs-sv)[:,None]*-3.6*np.ones((1,Z))*-1*-1,0,0,sc,820+j*3,.7+.6*u); k=float(smooth(.4,.6,u))*(1-c); v=v+b*.34*k-d*.45*k+smooth(1.5,.4,np.hypot((zv-fz)[None,:]/sc,(fs-sv)[:,None]*3.6/sc/1.2))*.14*k
        al=smooth(0,.07,Y/1)*.35+.65; al=al*np.broadcast_to(smooth(0,.12,env),X.shape)*f
        C2=np.zeros((H*2,W*2)); A2=np.zeros((H*2,W*2)); D=np.full((H*2,W*2),-9.); o=np.argsort(dep+Y*.2,axis=None,kind='stable'); ix=np.rint(px).astype(int).ravel()[o]; iy=np.rint(py).astype(int).ravel()[o]; m=(ix>=0)&(ix<W*2)&(iy>=0)&(iy<H*2); o=o[m]; ix,iy=ix[m],iy[m]; C2[iy,ix]=v.ravel()[o]; A2[iy,ix]=al.ravel()[o]
        hole=A2==0; k=gaussian_filter(A2,1.5); cc=gaussian_filter(C2*A2,1.5)/np.maximum(k,1e-4); C2=np.where(hole,cc,C2); A2=np.where(hole&(k>.22),np.clip(k*2,0,1),A2); C2=gaussian_filter(C2*A2,.55)/np.maximum(gaussian_filter(A2,.55),1e-4); A2=gaussian_filter(A2,.55)
        C=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); n=noise(601,x*.7-u*.6,y*1.3,6); base=smooth(1.0,.45,np.hypot(x*.98,y*2.0)+(n-.5)*.35)*min(1,u*6)*f; C.over(ramp(np.clip(n*.7,0,1),INKW),base*.82); C.over(ramp(np.clip(C2,0,1),INKW),np.clip(A2,0,1))
        # 부서지는 거품과 튀는 물방울
        R=np.random.default_rng(31)
        for j in range(34):
            q=R.uniform(-.9,.9); rr=R.uniform(.045,.12)*(.25*g+1.0*c)*(1-.5*smooth(.8,1,u)); wx=adv+(.5+.16*c)*(1-.35*abs(q))+R.uniform(-.1,.22)*(1+c); yy=R.random()*(.05+.34*c*(1-.6*c)); zz=q*.86; X0=(wx*ca-zz*sa)*.8; Y0=(-yy*.866+(wx*sa+zz*ca)*.5)*.8-.09
            if rr>.012: puff(C,x,y,X0,Y0,float(rr),('#173236','#62908a','#cfe0d4','#f7faf2'),f*.95,1600+j,.85)
        for j in range(70):
            t0=R.uniform(.28,.66); q=(u-t0)/R.uniform(.22,.36)
            if not 0<q<1: continue
            z0=R.uniform(-.85,.85)*.86; wx=adv+R.uniform(.1,.6)+q*R.uniform(.05,.5); yy=max(0,R.uniform(.5,1.05)*(1-abs(z0)**2)+q*R.uniform(.1,.7)-1.3*q*q); X0=(wx*ca-z0*sa)*.8; Y0=(-yy*.866+(wx*sa+z0*ca)*.5)*.8-.09; s=R.uniform(.008,.024)*(1-q*.5); e=np.hypot(x-X0,(y-Y0)*.8); C.over(hexc('#eef4ea' if j%3 else '#7fb0a6'),smooth(s,s*.4,e)*f)
        res.append(C.grow(1.7,'#03080a',.75).image())
    return res
def puddle(W,H,ax,ay,N):
    """잠긴 땅: 검은 물이 가운데로 느리게 감겨 든다. 흰 거품 실이 소용돌이를 그린다"""
    res=[]; x,y,r,t=gr(W,H,ax,ay,W*.46)
    for i in range(N):
        p=i/N; C=Cell(W,H); ed=noise(611,np.cos(t)*.35+4,np.sin(t)*.35+4,5,oct=3)-.5; m=smooth(1.0,.84,r+ed*.3); q=np.log(r+.12); wb=noise(612,x*.3+3,y*.6+3,5,oct=3)-.5; ph=t*3-q*5.2+p*TAU*1+wb*2.2; s=.5+.5*np.cos(ph); fine=.5+.5*np.cos(ph*3+wb*5); v=.1+.3*s**2+.1*fine
        C.over(ramp(np.clip(v,0,1),INKW),m*.88); br=smooth(.3,.62,noise(615,np.cos(t-p*TAU/3)*r*.8+5,np.sin(t-p*TAU/3)*r*.8+5,6,oct=3)); C.over(hexc('#d6e4d8'),smooth(.95,.995,s)*1.1*smooth(1.0,.8,r)*smooth(.06,.2,r)*br*.85); C.over(hexc('#8fb3a8'),smooth(.93,.99,fine)*smooth(.9,.6,r)*br*.4); C.over(hexc('#010304'),smooth(.24,.04,r)*.8)
        C.over(hexc('#a9c6ba'),smooth(.045,.0,np.abs(r+ed*.3-.9))*smooth(.4,.7,noise(614,np.cos(t)*.9+9,np.sin(t)*.9+9,6,oct=3))*.6); res.append(C.grow(1.4,'#03080a',.5).image())
    return res
def tornado(W,H,ax,ay,N):
    """회오리: 나선 결이 뚜렷한 시커먼 기둥. 돌·널과 뼛조각이 감겨 돈다"""
    U=30; g=Gas((108,108,150),U,21); px=W*.46/1.62; cube=g.noise(30); res=[]; top=4.6
    for i in range(N):
        p=i/N; z=np.clip(g.z,0,None); k=np.clip(z/top,0,1); a0=p*TAU+z*1.9; cx=.12*np.sin(a0)*(.3+k*1.5); cy=.12*np.cos(a0)*(.3+k*1.5); X,Y=g.x-cx,g.y-cy; rr=np.hypot(X,Y); th=np.arctan2(Y,X); w=.2+.32*np.exp(-(z/.2)**2)+1.15*k**1.5; tw=3*th-z*5.2+p*TAU*2
        q=map_coordinates(cube,[54+30*np.cos(tw/3-p*TAU*2/3+p*TAU+z*1.733*0)+rr*16,54+30*np.sin(tw/3-p*TAU*2/3+p*TAU)+rr*13,30+z*5+rr*8],order=1,mode='reflect'); q=smooth(.3,.72,q); fib=.5+.5*np.cos(tw*4+rr*9+q*2.5); rid=.5+.5*np.cos(tw); R1=w*(.86+.2*rid); shell=np.exp(-((rr-R1)/(.07+.05*k+.05*w))**2); d=shell*(.1+.9*rid)*(.08+1.3*q)*(.35+.75*fib)*smooth(top,top*.72,z)*(g.z>-.02); core=np.clip((w*.7-rr)/.2,0,1)*.12*smooth(top,top*.6,z)*(g.z>0); dust=np.exp(-((rr-.75-.16*np.cos(tw+1))/.24)**2)*np.exp(-(z/.13)**2)*(q*1.5-.3)*(g.z>-.02)
        g.d=np.clip(d+core+np.clip(dust,0,1),0,1.2).astype(np.float32); li,he,a=render(g,W*2,H*2,ax,ay,px*2,sig=.3,glow=.1); X2,Y2=up2(W,H,ax,ay,W*.46); F=[]
        # 기둥 앞을 돌아 지나가는 비명 지르는 얼굴 셋: 옆에서 떠올라 가운데서 또렷하고 반대쪽으로 감겨 사라진다
        for j,(zf,sf,o) in enumerate([(3.35,.31,0),(2.35,.22,.36),(1.4,.16,.72),(2.85,.25,.54),(1.8,.18,.12)]):
            b_=TAU*(p+o); fr_=float(smooth(.05,.75,np.sin(b_))); wf=(.2+1.15*(zf/top)**1.5)*.62; d_,h_=face(X2,Y2,(np.cos(b_)*wf+.12*np.sin(p*TAU+zf*1.9)*(.3+zf/top*1.5))/1.62,(-zf*.866+np.sin(b_)*wf*.5)/1.62,sf*(.55+.45*fr_),830+j*3,.9,.25*np.cos(b_)); F.append((d_*fr_,h_*fr_))
        # 가는 바람 결: 기둥 겉면을 감고 도는 실 같은 줄. 얼굴이 뒤로 돌아간 칸에도 바람으로 읽힌다
        zs=np.clip(-Y2*1.62/.866,0,top); ks=zs/top; as_=p*TAU+zs*1.9; ws=(.2+.32*np.exp(-(zs/.2)**2)+1.15*ks**1.5)*1.08; sx=np.clip((X2*1.62-.12*np.sin(as_)*(.3+ks*1.5))/ws,-.98,.98); th2=-np.arccos(sx); tw2=3*th2-zs*5.2+p*TAU*2; fine=noise(901,tw2/TAU,th2/TAU*.16+.1,22,oct=3); cord=noise(902,tw2/TAU,th2/TAU*.3,8,oct=3); ed=smooth(1.12,.86,np.abs(X2*1.62-.12*np.sin(as_)*(.3+ks*1.5))/ws)*smooth(.02,.3,zs); li=np.clip(li*(1+ed*(.62*fine+.5*cord-.5))+ed*smooth(.7,.95,fine)*smooth(.12,.45,li)*.26,0,1); a=a*(1-.6*ed*smooth(.45,.1,fine)*smooth(.3,.9,np.abs(sx)))
        li=haunt(smooth(.1,.92,li)**1.15,a,F); C=ink(li,he*0,a,smoke=[(0,'#050404'),(.22,'#1a1513'),(.48,'#4c4038'),(.74,'#a39480'),(1,'#f4e9d2')],W=W,H=H,gain=.7,cut=.14); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); zq=np.clip(-y*1.62/.866,0,top); kq=zq/top; wq=(.2+.32*np.exp(-(zq/.2)**2)+1.15*kq**1.5)*1.08; thn=1-.42*smooth(.5,1.02,np.abs(x*1.62-.12*np.sin(p*TAU+zq*1.9)*(.3+kq*1.5))/wq)*smooth(.75,.35,kq)*(.6+.8*noise(904,x*3+p,y*6,6)); thn=np.clip(thn,.45,1); C.a=C.a*thn; C.rgb=C.rgb*thn[...,None]; # 허리와 밑동은 가장자리가 비쳐 흙기둥이 아니라 바람으로 읽힌다
        s=smooth(.9,.3,r+(noise(698,t/TAU*4,r*.5,5)-.5)*.4); G.over(hexc('#060404'),s*.75); G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); R=np.random.default_rng(6); sc=1/1.62
        for j in range(44):
            zz=R.uniform(.1,4.1); a=R.uniform(0,TAU)+TAU*p*(1 if zz>1.6 else 2); ww=(.2+1.15*(zz/top)**1.5)*R.uniform(1.12,1.4)+.08; bx=(np.cos(a)*ww+.12*np.sin(p*TAU+zz*1.9)*(.3+zz/top*1.5))*sc; by=(-zz*.866+np.sin(a)*ww*.5)*sc
            if np.sin(a)<-.3: continue
            s=R.uniform(.022,.05)*(1.7 if j%6==0 else 1); shard(G,x,y,bx,by,a*2+j,-s*(1.7 if j%4==0 else 1),s*1.15*(1.7 if j%4==0 else 1),s*R.uniform(.3,.6),ROCK if j%3 else ('#1a120d','#5a4634','#a08a6c','#e6d8bc'),.95,j)
        for j in range(13): # 기둥 바깥을 스치는 바람 줄기와 날리는 잎·흙
            zz=.35+j*.31; a=R.uniform(0,TAU)+TAU*p*(1 if zz>1.6 else 2); ww=(.2+1.15*(zz/top)**1.5)*R.uniform(1.1,1.32)+.07; Q=a+np.linspace(-.85,0,9); fr2=smooth(-.35,.2,np.sin(a-.4))
            if fr2<.05: continue
            px_=(np.cos(Q)*ww+.12*np.sin(p*TAU+zz*1.9)*(.3+zz/top*1.5))*sc; py_=(-(zz-np.linspace(.1,0,9))*.866+np.sin(Q)*ww*.5)*sc; dd=dist_segs(x,y,[(px_[k],py_[k],px_[k+1],py_[k+1],.0045+.0075*k/8) for k in range(8)]); G.over(hexc('#efe2c8' if j%3 else '#c9b590'),smooth(1.2,.4,dd)*.8*fr2)
        res.append(G.grow(1.7,'#070505',.7).image())
    return res
SIM=dict(wave=wave,puddle=puddle,tornado=tornado)
if __name__=='__main__':
    import time
    for k in sys.argv[2].split(','):
        t=time.time(); w,h,ax,ay,n,_=SPEC[k]; c=SIM[k](w,h,ax,ay,n); fit(c,6 if w<384 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//8),cols=8); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB',round(time.time()-t),'s')

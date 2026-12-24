# S-07 구역 바닥·벽
from l_ra import *
def feasthall(seed,mean):
    """만찬장 바닥: 어둠에 잠긴 흑단 널마루. 널마다 다른 결, 사이에 가는 놋쇠 줄"""
    s=Surf(0x3a2f30,seed);s.boards(T/8,(0x6a4d44,0x5d423b,0x74564b,0x654840),'x',.020,(1.6,3.2),.014,.26,var=.10);d=fbm(90,seed+1,2);s.tone(.86+.26*d)
    for y in(T/4,3*T/4): s.box(0,y-.022,T,y+.022,0x2a2022,-.004,.01);s.box(0,y-.011,T,y+.011,0xa8864a,.006,.008)
    g=np.clip((fbm(30,seed+3,3,(5,1))-.55)/.3,0,1);s.c=s.c*(1+.18*g[...,None]);s.dirt(.16,2.4,3,0x1e1719,lo=.55,hi=.95);return s.finish(mean=mean,ao=.6)
def damask(s,x0,x1,y0,y1,c,st=.75):
    """비단 벽지 무늬: 꽃봉오리와 갈라진 잎이 반 칸씩 어긋난다"""
    n=round((x1-x0)/st);st=(x1-x0)/n;j=0;y=y0-.2
    while y<y1+.5:
        for i in range(-1,n+1):
            cx=x0+(i+.5+.5*(j%2))*st
            def poly(P,m=1,cc=c,cx=cx,y=y):
                Q=[(cx+m*a,y+b) for a,b in P]
                if min(q[0] for q in Q)<x0-.01 or max(q[0] for q in Q)>x1+.01 or min(q[1] for q in Q)<y0 or max(q[1] for q in Q)>y1: return
                s.add(s.mask(Q),rgb(cc),.004,.01,.9)
            poly([(0,.34),(.075,.20),(.09,.08),(.04,-.02),(0,-.06),(-.04,-.02),(-.09,.08),(-.075,.20)])
            for m in(-1,1): poly([(.03,-.05),(.15,.0),(.24,.13),(.255,.26),(.20,.20),(.115,.13),(.05,.06)],m);poly([(.02,-.08),(.11,-.12),(.19,-.09),(.235,-.01),(.20,-.18),(.11,-.235),(.02,-.20)],m)
            poly([(0,-.12),(.035,-.20),(0,-.33),(-.035,-.20)])
        y+=.62;j+=1
def plumwall(seed,mean):
    """만찬장 벽: 검은 징두리 판벽 위로 자줏빛 비단 벽지, 가는 놋쇠 띠"""
    s=Surf(0x55303f,seed,wall=True);f=fbm(60,seed+1,2);s.tone(.90+.20*f);damask(s,0,T,1.62,T-.42,0x74445a)
    s.tone(.97+.06*fbm(3,seed+2,2));s.box(0,0,T,1.50,0x2b2226,.020,.02);n=4
    for i in range(n):
        x0,x1=i*T/n+.13,(i+1)*T/n-.13;s.box(x0,.30,x1,1.28,0x1f181c,-.010,.03);s.box(x0+.07,.37,x1-.07,1.21,0x3a2d33,.016,.045)
    s.box(0,0,T,.17,0x1d171a,.030,.02);s.box(0,1.46,T,1.60,0x34282d,.045,.03);s.box(0,1.515,T,1.545,0xb08c4c,.010,.01);s.box(0,T-.42,T,T,0x2b2226,.030,.02);s.box(0,T-.40,T,T-.365,0xb08c4c,.010,.01)
    s.dirt(.22,2.4,3,0x20161b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def tablelinen(seed,mean):
    """거대한 식탁의 윗면: 검은 식탁보. 올이 보이고, 접어 두었던 자리가 바둑판으로 남았고, 은실 무늬가 희미하다"""
    s=Surf(0x3b3843,seed);yy,xx=np.mgrid[0:S,0:S].astype(np.float32);p=6.0
    w=.5+.5*np.sin(xx*2*np.pi/p);v=.5+.5*np.sin(yy*2*np.pi/p);k=((xx//p+yy//p)%2);s.tone(.86+.20*np.where(k>0,w,v));s.h+=(.004*np.where(k>0,w,v)).astype(np.float32)
    damask(s,.0,T,.0,T,0x4b4856,T/4)
    x=xx/U;y=yy/U
    for a in(0,T/2):
        for q in(x,y): d=np.minimum(np.abs(q-a),np.abs(q-a-T));s.c*=(1+.20*np.exp(-((d-.035)/.030)**2)-.26*np.exp(-(d/.020)**2)-.08*np.exp(-(d/.20)**2))[...,None];s.h+=(.010*np.exp(-((d-.03)/.03)**2)).astype(np.float32)
    s.tone(.90+.20*fbm(70,seed+1,3));return s.finish(mean=mean,ao=.5)
def mirrorwall(seed,mean):
    """검은 거울 벽: 옻칠 기둥 사이로 길게 선 흐린 유리. 테두리에 가는 놋쇠 줄, 은이 삭은 얼룩"""
    s=Surf(0x1d1a20,seed,wall=True);n=3;f=fbm(40,seed+1,3,(1,3));yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U
    for i in range(n):
        x0,x1=i*T/n+.17,(i+1)*T/n-.17;s.box(x0-.05,.36,x1+.05,T-.40,0x9a7a42,.012,.012);s.box(x0,.41,x1,T-.45,0x39425a,-.014,.012);a,b=s.mask(s.rect(x0,.41,x1,T-.45)) if 0 else (None,None);X0,X1=int(x0*U),int(x1*U);m=np.zeros((S,S),np.float32);m[int(.45*U):int((T-.41)*U),X0:X1]=1
        t=(xx-x0)+(T-yy)*.42;sh=np.zeros_like(xx)
        for c,wd,k in((.35+i*.13,.10,.34),(.62+i*.13,.035,.26),(1.45+i*.1,.16,.20)): sh+=np.clip(1-np.abs(t-c)/wd,0,1)*k
        rot=np.clip((f-.60)/.18,0,1)*np.clip(1.25-np.minimum(xx-x0,x1-xx)/.22,0,1);s.c=s.c*(1+m*(sh+.30*(f-.5)))[...,None]*(1-m*rot*.55)[...,None]
    s.box(0,0,T,.24,0x17141a,.030,.02);s.box(0,T-.30,T,T,0x231f26,.034,.025);s.box(0,T-.27,T,T-.235,0x9a7a42,.008,.01);s.dirt(.14,2.4,3,0x121016,lo=.55,hi=.95);return s.finish(mean=mean,ao=.7)
def stillfloor(seed,mean):
    """결전의 바닥: 물처럼 검게 닦인 돌. 큰 판 사이 이음매는 가늘고, 갈라진 금을 바랜 금빛으로 메웠다"""
    s=Surf(0x3a3a44,seed);s.grid(T/2,pal=(0x5b5c69,0x53545f,0x626371),gap=.018,dh=.008,bevel=.02,var=.03);v=fbm(46,seed+1,4,(3,1));w=np.exp(-((v-.5)/.018)**2);v2=fbm(30,seed+4,4,(1,2));w2=np.exp(-((v2-.52)/.012)**2)
    s.c=s.c*(1+.62*w[...,None]+.36*w2[...,None]);s.tone(.84+.32*fbm(120,seed+2,2));rs=s.rs
    for x,y,a in((.8,3.7,-.5),(3.3,1.5,2.5),(1.0,1.2,.4),(3.6,3.9,-2.2)):
        P=[(x,y)]
        for _ in range(9): a+=rs.uniform(-.55,.55);P.append((P[-1][0]+.17*math.cos(a),P[-1][1]+.17*math.sin(a)))
        if all(.05<p<T-.05 and .05<q<T-.05 for p,q in P): s.line(P,.044,0x201e24,-.004,.9);s.line(P,.022,0xf0a834,.004,1)
    return s.finish(mean=mean,ao=.45)
def facewall(seed,mean):
    """내 얼굴이 늘어선 벽: 검붉은 칸마다 눈 감은 가면이 하나씩. 어둠에 반쯤 잠겼다"""
    s=Surf(0x2c1f25,seed,wall=True);n=4;w=T/n;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;rs=s.rs
    s.box(0,0,T,.62,0x1f1619,.026,.02);s.box(0,.62,T,.70,0x3c2c30,.040,.02);s.box(0,T-.34,T,T,0x231a1e,.032,.025);s.box(0,T-.335,T,T-.305,0x94743f,.008,.01)
    for j in range(3):
        for i in range(n):
            x0,y0=i*w+.09,.80+j*1.08;x1,y1=x0+w-.18,y0+.96;cx,cy=(x0+x1)/2,(y0+y1)/2+.01;s.box(x0-.035,y0-.035,x1+.035,y1+.035,0x43313a,.014,.02);s.box(x0,y0,x1,y1,0x190f14,-.030,.05)
            c=rgb((0x8d8272,0x877c6e,0x94897a)[(i+j)%3])*(.92+rs.uniform(-.05,.05));egg=[(cx+.225*math.sin(a)*(1-.16*(1-math.cos(a))/2),cy+.325*math.cos(a)) for a in np.linspace(0,6.283,40)];s.add(s.mask(egg),c,.050,.13)
            for q in(-1,1):
                E=[(cx+q*.095+t*.060,cy+.020-.026*(1-t*t)) for t in np.linspace(-1,1,9)];s.line(E,.020,0x2a1c1e,-.004,.95);s.line([(cx+q*.095+t*.068,cy+.110+.020*(1-t*t)) for t in np.linspace(-1,1,7)],.013,0x4a3a36,0,.8)
                s.disc(cx+q*.115,cy-.085,.050,c*1.10,.006,.05,.5)
            s.add(s.mask([(cx-.022,cy+.045),(cx+.022,cy+.045),(cx+.036,cy-.085),(cx,cy-.105),(cx-.036,cy-.085)]),c*1.12,.016,.03,.8);s.line([(cx+t*.070,cy-.185+.024*t*t) for t in np.linspace(-1,1,9)],.018,0x5c2a28,-.003,.95)
    s.tone(np.clip(.70+.12*yy[::-1],.5,1.0)*(.92+.16*fbm(40,seed+3,2)));s.dirt(.26,2.4,3,0x150d11,lo=.45,hi=.9);return s.finish(mean=mean,ao=.8)
LOOKS={
 'longtable':lambda:(even(even(feasthall(511,84))),plumwall(512,112)),
 'sixmirrors':lambda:(even(even(tablelinen(521,94))),mirrorwall(522,104)),
 'selfmask':lambda:(even(even(stillfloor(531,94))),facewall(532,104)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    ps=[mp.Process(target=job,args=(k,)) for k in want];[p.start() for p in ps];[p.join() for p in ps]
    sheet(want,'/tmp/w/out/tks7.jpg',cols=3,w=700,h=400)

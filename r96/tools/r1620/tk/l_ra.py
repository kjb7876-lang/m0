# R-01 구역 바닥·벽
from l_rc import *
from looks import *
def platform(seed,mean):
    """오래된 지하 승강장 바닥: 한 자 반짜리 인조석 판, 사람 발에 닳아 밝아진 길, 껌 자국과 가는 금"""
    s=Surf(0x57534e,seed);s.grid(T/4,pal=(0x938c80,0x8b857a,0x9a9387),gap=.035,dh=.012,bevel=.03,var=.035);rs=s.rs
    d=fbm(150,seed+1,2);s.tone(.90+.20*d);k=np.clip((fbm(110,seed+2,2)-.70)/.1,0,1);s.c=s.c*(1-k[...,None]*.35)+rgb(0x4d4a48)*k[...,None]*.35
    s.tone(.95+.09*fbm(4,seed+3,3));[s.disc(rs.uniform(.2,T-.2),rs.uniform(.2,T-.2),rs.uniform(.025,.045),0x4a4642,.002,.01,.7) for _ in range(9)];s.cracks(2,4,.013,1.3,dark=.45);s.dirt(.18,2.4,3,0x3c3630,lo=.52,hi=.95);return s.finish(mean=mean,ao=.55)
def stationwall(seed,mean):
    """세월에 갈라진 역 벽: 병빛 사기 타일 띠와 크림색 타일, 떨어져 나간 자리의 모르타르, 흘러내린 녹물"""
    s=Surf(0x6d685e,seed,wall=True);rs=s.rs;q=T/12;h=.225
    for j in range(20):
        y=j*h
        for i in range(-1,12):
            x=i*q+(j%2)*q/2;x0,x1=max(0,x+.012),min(T,x+q-.012)
            if x1<=x0+.02: continue
            low=j<5;band=j in(5,6);c=(0x3f5b50,0x466357,0x3a544a) if low else (0x9c4a3c,0xa55244) if band else (0xc2b99f,0xb9b096,0xcac1a8);g=fbm_at(seed,x+q/2,y+h/2)
            if g>.80 and not band: continue
            s.add(s.mask(s.rect(x0,y+.010,x1,min(T,y+h-.010))),rgb(int(rs.choice(c)))*(1+rs.uniform(-.05,.05)),.018,.018)
    s.box(0,0,T,.13,0x2f3b36,.040,.03);s.box(0,5*h-.03,T,5*h+.012,0x2b3a34,.034,.02);s.box(0,7*h-.012,T,7*h+.03,0x2b3a34,.034,.02)
    d=np.clip((fbm(14,seed+5,4,(1,10))-.60)/.2,0,1)*np.clip(fbm(3,seed+6,2)*1.6-.5,0,1);s.c=s.c*(1-d[...,None]*.5)+rgb(0x5a3a26)*d[...,None]*.5;s.cracks(2,5,.016,1.7,dark=.4);s.dirt(.24,2.4,3,0x37322b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
_FB={}
def fbm_at(seed,x,y):
    f=_FB.setdefault(seed,fbm(7,seed+31,3));return float(f[int(min(S-1,max(0,(T-y)*U))),int(min(S-1,max(0,x*U)))])
def patchfloor(seed,mean):
    """여섯 세계의 바닥을 굵은 실로 꿰매 붙인 땅: 붉은 융단, 교실 마루, 도장 마루, 쇠판, 돌길, 실험실 타일"""
    s=Surf(0x5a5248,seed);rs=s.rs;W=T/2;H=T/3;L=.52
    def norm(c): c=rgb(c);return c*(L/ max(1e-3,(c*np.array([.3,.59,.11])).sum()))*.86
    for j in range(3):
        for i in range(2):
            k=(0,1,3,4,2,5)[j*2+i];x0,y0,x1,y1=i*W,j*H,(i+1)*W,(j+1)*H;B=lambda a,b,c_,d,c,dh=.006,bv=.02:s.box(max(x0,a),max(y0,b),min(x1,c_),min(y1,d),None,dh,bv) or 0
            m=np.zeros((S,S),np.float32);a,(p0,p1,q0,q1)=s.mask(s.rect(x0,y0,x1,y1));m[p0:p1,q0:q1]=a
            if k==0:
                s.box(x0,y0,x1,y1,norm(0x9a4a48),.004,.03);[s.line([(x0+(t+.5)*W/5,y0),(x0+(t+.5)*W/5,y1)],.055,norm(0xa85a50)) for t in range(5)];s.box(x0+.16,y0+.16,x1-.16,y1-.16,norm(0x8f4240),0,.0,.6)
            if k==1: s.boards(H/6,(tuple([norm(0xa07a50)])[0],),'x',.022,None,.008,.14,x0=x0,x1=x1,y0=y0,y1=y1,mask=m,var=.0) if 0 else [s.box(x0,y0+t*H/6+.010,x1,y0+(t+1)*H/6-.010,norm((0xa07a50,0x997248,0xa98258)[t%3]),.010,.02) for t in range(6)]
            if k==2: [s.box(x0+t*W/7+.009,y0,x0+(t+1)*W/7-.009,y1,norm((0xb07a48,0xa87040,0xb88450)[t%3]),.010,.02) for t in range(7)]
            if k==3: s.box(x0,y0,x1,y1,norm(0x7b8288),.004,.03);[s.box(x0+(u+.5)*W/6-.085,y0+(v+.5)*H/4-.026,x0+(u+.5)*W/6+.085,y0+(v+.5)*H/4+.026,norm(0x8d949a),.010,.02) if (u+v)%2 else s.box(x0+(u+.5)*W/6-.026,y0+(v+.5)*H/4-.085,x0+(u+.5)*W/6+.026,y0+(v+.5)*H/4+.085,norm(0x8d949a),.010,.02) for u in range(6) for v in range(4)]
            if k==4: [s.disc(x0+(u+.5+.5*(v%2))*W/6,y0+(v+.5)*H/4,.155,norm((0x868078,0x8e887f,0x7c766f)[(u+v)%3])*(1+rs.uniform(-.05,.05)),.022,.06,1,.150) for v in range(4) for u in range(-1 if 0 else 0,6-(v%2))]
            if k==5: [s.box(x0+u*W/4+.012,y0+v*H/3+.012,x0+(u+1)*W/4-.012,y0+(v+1)*H/3-.012,norm((0x86a096,0x8fa89e)[(u+v)%2]),.008,.02) for u in range(4) for v in range(3)]
    s.tone(.95+.10*fbm(24,seed+1,3));t=0x2a2420;w_=.030
    def seam(a,b,n):
        s.line([a,b],.050,0x2a221d,-.016,.95)
        for q in range(n):
            u=(q+.5)/n;cx,cy=a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u;v=(b[1]-a[1]!=0);r=.105+.015*((q*7)%3)
            P=[(cx-r,cy-.035),(cx+r,cy+.035)] if v else [(cx-.035,cy-r),(cx+.035,cy+r)];s.line(P,w_+.014,0x1d1815,.004,.85);s.line(P,w_,0xcfc4ac,.026,1)
    for i in range(3): seam((i*W,0),(i*W,T),15)
    for j in range(4): seam((0,j*H),(T,j*H),15)
    s.dirt(.18,2.4,3,0x2c241f,lo=.52,hi=.95);return s.finish(mean=mean,ao=.6)
def scenerywall(seed,mean):
    """겹쳐 세운 무대 배경 벽: 돌담 위로 교실 벽, 그 위로 붉은 벽지, 맨 위로 도장 널이 찢긴 채 겹쳤다"""
    s=Surf(0x77706a,seed,wall=True);yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;yy=T-yy;rs=s.rs;y=0;r=0
    while y<T:
        x=-(r%2)*.42
        while x<T: a,b=max(0,x+.02),min(T,x+.82);a<b-.03 and s.add(s.mask(s.rect(a,y+.02,b,min(T,y+.40))),rgb(int(rs.choice((0x7e7973,0x746f6a,0x87817a))))*(1+rs.uniform(-.05,.05)),.014,.03);x+=.84
        y+=.42;r+=1
    f=fbm(18,seed+2,4)-.5;f2=fbm(5,seed+3,3)-.5
    def layer(edge,draw,base):
        """edge(x) 높이보다 위쪽만 덮는 종이 한 겹. 찢긴 가장자리는 희게, 아래로 그늘"""
        e=yy-(edge+.42*f2+.10*f);m=np.clip(e/.010,0,1);sh=np.clip(1+(e/.13),0,1)*(e<0);s.c*=(1-.55*sh)[...,None];c0=s.c.copy();h0=s.h.copy();s.c=np.ones_like(s.c)*rgb(base);s.h=np.zeros_like(s.h);draw();s.c=c0*(1-m[...,None])+s.c*m[...,None];s.h=h0*(1-m)+(s.h+.030)*m;l=np.clip(1-np.abs(e-.022)/.024,0,1);s.c=s.c*(1-l[...,None]*.62)+rgb(0xb4aa94)*l[...,None]*.62
    tri=lambda p,a,b:a+(b-a)*np.abs(((xx/T*2+p)%2)-1)
    def school(): s.c[:]=rgb(0xa8a894);s.box(0,0,T,1.75,0x61796b,.004,.02);s.box(0,1.72,T,1.82,0x7a5c40,.024,.02);[s.box(x-.012,0,x+.012,T,0x8b8b7a,-.006,.01) for x in np.linspace(.5,T-.5,4)]
    def rose_():
        s.c[:]=rgb(0x83403f);[s.box(i*T/8,0,i*T/8+T/16,T,0x8f4b47,0,0) for i in range(8)]
        for i in range(8):
            for j in range(9): x=i*T/8+T/32;y=j*.5+(i%2)*.25;s.disc(x,y,.055,0xb98a6a,.003,.01,.8);s.line([(x-.09,y-.02),(x-.05,y-.10)],.022,0x5f6a4c);s.line([(x+.09,y-.02),(x+.05,y-.10)],.022,0x5f6a4c)
    def dojo(): s.c[:]=rgb(0x9c6d46);[s.box(0,j*.32+.012,T,(j+1)*.32-.012,(0x9f7048,0x94653f,0xa8794f)[j%3],.014,.02) for j in range(15)];s.box(0,2.62,T,2.76,0x5e4029,.034,.03)
    layer(tri(.15,.42,.86),school,0xa8a894);layer(tri(1.05,1.36,1.92),rose_,0x83403f);layer(tri(.62,2.36,2.74),dojo,0x9c6d46)
    s.tone(.94+.11*fbm(22,seed+7,3));s.dirt(.24,2.4,3,0x2d2520,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def herring(seed,mean):
    """전시장 헤링본 마루: 짙은 참나무 토막을 엇물린 무늬, 말라붙은 물감 방울 몇 점"""
    s=Surf(0x2d2019,seed);rs=s.rs;q=T/8;a=q*.5;P=(0x7d5a3e,0x735138,0x866245,0x6d4c35);n=T/6;w=n/2.0;L=n*1.5
    # 엇물림: 45도 대신 축에 나란한 토막(2:1)을 바구니처럼 — 화면에서는 마름모결로 보인다
    u=T/12
    for j in range(-3,15):
        for i in range(-3,15):
            k=(i-j)%6
            if k==0: r=(i*u,j*u,(i+3)*u,(j+1)*u)
            elif k==5: r=(i*u,j*u,(i+1)*u,(j+3)*u)
            else: continue
            x0,y0,x1,y1=max(0,r[0]+.010),max(0,r[1]+.010),min(T,r[2]-.010),min(T,r[3]-.010)
            if x1-x0<.02 or y1-y0<.02: continue
            s.box(x0,y0,x1,y1,rgb(int(rs.choice(P)))*(1+rs.uniform(-.06,.06)),.010,.018)
    s.tone(.93+.13*fbm(40,seed+1,3));s.tone(.95+.09*fbm(4,seed+2,3))
    for c in(0x2f6b6c,0x8f7433,0x7c342c,0x34507c,0x2f6b6c): x,y,r=rs.uniform(.4,T-.4),rs.uniform(.4,T-.4),rs.uniform(.035,.065);s.disc(x,y,r,c,.004,.02,.85);s.disc(x+r*1.7,y+r*.8,r*.35,c,.003,.01,.85)
    s.dirt(.16,2.4,3,0x201712,lo=.52,hi=.95);return s.finish(mean=mean,ao=.6)
def museumwall(seed,mean):
    """전시장 벽: 잿빛 도는 청록 회벽, 낮은 참나무 굽도리와 그림걸이 쇠줄, 떼어 낸 그림이 남긴 네모난 흔적"""
    s=Surf(0x586668,seed,wall=True);s.tone(.94+.12*fbm(26,seed+1,4));s.tone(.95+.10*fbm(5,seed+2,3,(1,3)))
    for x0,y0,w_,h_ in((.62,1.30,1.05,1.02),(2.86,1.18,.86,1.20)): s.box(x0,y0,x0+w_,y0+h_,0x687779,0,0,.55);[s.line(P,.014,0x46525a,0,.7) for P in(((x0,y0),(x0+w_,y0)),((x0+w_,y0),(x0+w_,y0+h_)),((x0+w_,y0+h_),(x0,y0+h_)),((x0,y0+h_),(x0,y0)))]
    s.box(0,0,T,.62,0x5b412d,.020,.03);[s.box(i*T/5+.09,.14,(i+1)*T/5-.09,.50,0x4d3626,-.012,.03) for i in range(5)];s.box(0,.60,T,.70,0x6f5139,.040,.03);s.box(0,0,T,.10,0x3c2a1e,.040,.03);s.box(0,2.74,T,2.80,0x9b8148,.034,.02);s.box(0,2.86,T,3.02,0x4d3a2c,.045,.03)
    s.cracks(1,7,.012,1.2,dark=.5);s.dirt(.18,2.4,3,0x2a3032,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def bedsnow(seed,mean):
    """침대가 끝없이 놓인 눈밭: 바람에 결이 진 눈, 얕은 발자국 자리의 푸른 그늘"""
    s=Surf(0xc6ccd6,seed);n=fbm(5,seed+1,4,(3,1));r=np.sin((n*3.2+fbm(2,seed+2,3)*1.2)*6.283);s.h+=.010*blur(r.astype(np.float32),.03);k=np.clip(r,0,1);s.c=s.c*(1-k[...,None]*.16)+rgb(0x8f9db4)*k[...,None]*.16
    s.tone(.96+.07*fbm(60,seed+3,2));m=np.clip((fbm(3,seed+4,4)-.62)/.2,0,1);s.c=s.c*(1-m[...,None]*.18)+rgb(0x8793a6)*m[...,None]*.18;return s.finish(mean=mean,ao=.35,hi=.3)
def frostschool(seed,mean):
    """핏기 잃은 잿빛 학교 벽: 얼어붙은 창마다 안쪽에서 일그러진 노란 별이 소용돌이친다"""
    s=Surf(0x757a80,seed,wall=True);s.tone(.93+.13*fbm(24,seed+1,4));rs=s.rs;W=T/2
    for i in range(2):
        cx=(i+.5)*W;x0,x1,y0,y1=cx-.80,cx+.80,1.06,2.62;s.box(x0-.12,y0-.12,x1+.12,y1+.12,0x54595e,.030,.03);m,(a0,a1,b0,b1)=s.mask(s.rect(x0,y0,x1,y1));s.h[a0:a1,b0:b1]=s.h[a0:a1,b0:b1]*(1-m)-.020*m
        yy,xx=np.mgrid[a0:a1,b0:b1].astype(np.float32)/U;yy=T-yy;c=np.ones((*m.shape,3),np.float32)*rgb(0x22324c);f=fbm(9,seed+5+i,4)[a0:a1,b0:b1]
        flow=np.sin((yy*7+1.5*np.sin(xx*3+i)+f*4))*.5+.5;c+=flow[...,None]*rgb(0x3b5878)*.42
        for sx,sy,R in((cx-.38,2.12,.34),(cx+.36,1.80,.40),(cx-.30,1.42,.22)):
            d=np.hypot(xx-sx,yy-sy);t=np.arctan2(yy-sy,xx-sx);w=np.clip(1-d/R,0,1);sp=np.sin(t*2+d/R*11+f*2)*.5+.5;g=w**.8*(.45+.55*sp);c=c*(1-g[...,None]*.92)+rgb(0xc79a36)*g[...,None]*.92;q=np.clip((R*.22-d)/.03,0,1);c=c*(1-q[...,None])+rgb(0xe2c578)*q[...,None]
        s.c[a0:a1,b0:b1]=s.c[a0:a1,b0:b1]*(1-m[...,None])+c*m[...,None]
        for x in(x0+.533,x0+1.067): s.box(x-.030,y0,x+.030,y1,0x5e6368,.040,.02)
        s.box(x0,1.78,x1,1.84,0x5e6368,.040,.02);s.box(x0-.18,y0-.20,x1+.18,y0-.08,0x6b7076,.050,.03)
        fr=np.clip(1-(np.minimum(np.minimum(xx-x0,x1-xx),np.minimum(yy-y0,y1-yy))-.02-.10*f)/.07,0,1)*m;s.c[a0:a1,b0:b1]=s.c[a0:a1,b0:b1]*(1-fr[...,None]*.6)+rgb(0xa7b4c2)*fr[...,None]*.6
    s.box(0,0,T,.34,0x5c6166,.030,.03);s.box(0,2.88,T,3.02,0x5f6469,.045,.03);s.box(0,3.00,T,3.05,0xb9c4d0,.05,.02)
    for x in(0,W,T): s.box(max(0,x-.09),0,min(T,x+.09),T,0x6a6f75,.026,.03)
    s.cracks(2,6,.013,1.3,dark=.45);s.dirt(.22,2.4,3,0x34383d,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
def wardlino(seed,mean):
    """학교에서 병동으로 이어진 바닥: 크림과 물빛 비닐 타일, 닳은 솔기, 노란 물감이 튄 자국"""
    s=Surf(0x4f554f,seed);s.grid(T/6,pal=(0x9aa294,0x8f9a8f),gap=.018,dh=.006,bevel=.02,var=.025,chk=True,grout=.6);s.tone(.95+.08*fbm(50,seed+1,2));s.tone(.95+.09*fbm(4,seed+2,3));rs=s.rs
    for _ in range(11): x,y,r=rs.uniform(.2,T-.2),rs.uniform(.2,T-.2),rs.uniform(.014,.036);s.disc(x,y,r,0xa98534,.003,.01,.8)
    for _ in range(4): x,y=rs.uniform(.4,T-1.2),rs.uniform(.3,T-.3);s.line([(x,y),(x+rs.uniform(.4,.9),y+rs.uniform(-.12,.12))],.022,0x6f776c,0,.5)
    s.cracks(2,3,.012,1.3,dark=.5);s.dirt(.18,2.4,3,0x33382f,lo=.52,hi=.95);return s.finish(mean=mean,ao=.5)
def splitwall(seed,mean):
    """학교 벽과 병동 벽을 한 면에 맞댄 벽: 왼쪽은 나무 허리판의 교실, 오른쪽은 병원 회벽. 이음매마다 물감이 흐른다"""
    s=Surf(0x9b9a8c,seed,wall=True);W=T/2;s.tone(.94+.11*fbm(24,seed+1,4));s.box(W,0,T,T,0x93a09d,0,0);s.box(0,0,W,1.22,0x6b4d35,.012,.02);[s.box(i*W/5+.05,.22,(i+1)*W/5-.05,1.10,(0x745539,0x6a4c33)[i%2],-.010,.02) for i in range(5)];s.box(0,1.18,W,1.30,0x5a3f2b,.034,.03)
    s.box(W,0,T,1.30,0x5f7d79,.004,.02);s.box(W,1.27,T,1.36,0x49615e,.020,.02);s.box(W,1.62,T,1.72,0x7a6046,.045,.03);s.box(0,0,T,.18,0x3b352d,.036,.03);s.box(0,2.76,T,2.90,0x5f594e,.040,.03);s.tone(.95+.09*fbm(6,seed+2,3))
    # 이음매: 가는 틈 하나, 물감은 한 이음매에서만 제멋대로 흘러내린다
    for x in(0,W,T): s.box(max(0,x-.022),.18,min(T,x+.022),2.78,0x2f2d28,-.012,.02,.9)
    for X,l,w in((W-.13,.62,.040),(W-.05,1.52,.062),(W+.035,2.18,.050),(W+.12,.98,.042),(W+.21,.34,.034)):
        s.line([(X,2.76),(X+.012,2.76-l*.5),(X-.004,2.76-l)],w,0xc8921c,.016,.95);s.disc(X-.004,2.76-l,w*.78,0xd6a02a,.022,.015,.95)
    s.cracks(2,6,.013,1.3,dark=.45);s.dirt(.22,2.4,3,0x35332b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
LOOKS={
 'yesterdaystation':lambda:(even(even(platform(411,96))),stationwall(412,140)),
 'stitchedland':lambda:(even(even(patchfloor(421,96))),scenerywall(422,134)),
 'dogyeommuseum':lambda:(even(even(herring(431,90))),museumwall(432,128)),
 'sunlesssnow':lambda:(even(even(bedsnow(441,150))),frostschool(442,138)),
 'gardenward':lambda:(even(even(wardlino(451,104))),splitwall(452,142)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for k in want: p=mp.Process(target=job,args=(k,));p.start();p.join()
    sheet(want,'/tmp/w/out/tkra.jpg',cols=3,w=700,h=400)

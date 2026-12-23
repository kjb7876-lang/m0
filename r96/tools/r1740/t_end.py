from tk2 import *
def m1floor():
    s=Surf(0x7d5c40,21);herring(s);s.cracks(4,3,.034,1.9,dark=.55);s.dirt(.22,2.4,3);s.tone(.86+.28*fbm(2.2,5,4));return s.finish(sat=1,mean=112,con=1.12)
def m1wall():
    s=Surf(0xb9a88c,22,wall=True);ph(s,'beige_wall_001',2.25,0xc4b496,.1,.8,.01);w=0x7a5638
    s.box(0,0,T,1.02,0x8a6647,.02,.012)
    for i in range(6):x=i*T/6;s.box(x+.07,.26,x+T/6-.07,.90,0x7d5a3d,-.018,.02)
    s.box(0,.98,T,1.08,w,.05,.02);s.box(0,0,T,.18,0x5e4029,.045,.02);s.cracks(4,8,.036,1.5,dark=.55,area=(0,1.1,T,3.0));s.dirt(.16,3,5,lo=.5);feet(s);return s.finish(sat=1,mean=138,con=1.1)
def m2floor():
    s=Surf(0x6e675c,31);ph(s,'old_linoleum_flooring_01',2.25,0x77705f,.2,1.1,.01);s.grid(1.125,pal=(0x77705f,0x635d50),chk=True,gap=.014,dh=.006,bevel=.008,grout=.5,mask=np.full((S,S),.55,np.float32)) ;s.dirt(.30,2.2,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(mean=98,con=1.12)
def m2wall():
    """세 시대의 벽이 한 벽에 맞붙었다: 경성 꽃벽지 | 미래 강판 | 병원 타일. 이음새는 검은 실로 기웠다"""
    s=Surf(0x8a7c68,32,wall=True);e=[0,1.5,3.0,T]
    m=lambda a,b:s.mask([(a,0),(b,0),(b,T),(a,T)])
    s.add(m(0,1.5),0x9a7a5c)
    for i in range(6):
        for j in range(16):x=.13+i*.25+(j%2)*.125;y=.14+j*.28;s.disc(x,y,.045,0xb0504a,.004,.01,.75);s.disc(x+.05,y+.05,.022,0x5a7048,.003,.01,.8);s.disc(x-.05,y+.04,.02,0x5a7048,.003,.01,.8)
    s.box(0,0,1.5,.86,0x6d4c33,.03,.015);s.box(0,.84,1.5,.92,0x553a27,.05,.02)
    ph(s,'metal_plate_02',1.5,0x66707a,.1,1.2,.03,m(1.5,3.0));
    for y in(.62,1.55,2.4):s.box(1.52,y,2.98,y+.06,0x46505a,-.02,.01);
    for x in(1.7,2.8):
        for y in(.3,.9,1.3,1.9):s.disc(x,y,.026,0x9aa4ac,.02,.008)
    s.box(1.62,1.12,2.88,1.17,0x6fd0d8,.0,0,.9)
    s.add(m(3.0,T),0xa9b7ae);s.grid(.25,.25,pal=(0xb0beb4,0xa5b4aa),gap=.018,dh=.012,bevel=.008,grout=.55,x0=3.0,x1=T,y0=0,y1=1.25);s.box(3.0,1.25,T,1.32,0x6a8078,.03,.01);s.box(3.0,1.32,T,T,0xc2c2b4,0,0)
    rs=s.rs
    for x in(1.5,3.0):
        s.line([(x+.03*math.sin(y*3),y) for y in np.linspace(0,T,30)],.10,0x2a221d,-.03)
        for k in range(12):y=.12+k*.38;s.line([(x-.09,y+rs.uniform(-.03,.03)),(x+.09,y+.07+rs.uniform(-.03,.03))],.05,0x17120f,.02)
    s.dirt(.22,2.6,6);feet(s,.28);return s.finish(sat=.95,mean=116,con=1.1)
def m3floor():
    s=Surf(0x3a3e48,41);ph(s,'marble_01',2.25,0x3c404c,.0,.9,.004);s.grid(1.5,pal=(0x3a3e4a,0x444956),chk=True,gap=.02,dh=.006,bevel=.01,grout=.4,mask=np.full((S,S),.6,np.float32))
    for a in(0,1.5,3.0):
        for b in(0,1.5,3.0):s.disc(a+1.5 if a<3 else 0,b,.05,0xb99a58,.004,.01,.9)
    s.tone(.82+.36*fbm(1.6,7,4));return s.finish(mean=66,con=1.25)
def m3wall():
    s=Surf(0x2c2f3a,42,wall=True);ph(s,'painted_plaster_wall',2.25,0x333744,.0,.9,.01)
    for i in range(3):x=i*1.5+.75;s.box(x-.17,0,x+.17,T,0x3e4352,.06,.03);s.box(x-.23,0,x+.23,.30,0x474d5e,.08,.03);s.box(x-.21,2.36,x+.21,2.60,0x474d5e,.08,.03);s.box(x-.02,.34,x+.02,2.32,0xa68a4e,.02,.01)
    s.box(0,0,T,.14,0x232631,.05,.02);s.box(0,2.50,T,2.62,0x565c6e,.05,.02);s.tone(.86+.28*fbm(1.4,9,4));feet(s,.35,.6);return s.finish(mean=74,con=1.2)
if __name__=='__main__':
    J={'m1room':(m1floor,m1wall),'m2maze':(m2floor,m2wall),'m3door':(m3floor,m3wall)};k=sys.argv[1:] or list(J)
    for n in k:look(n,J[n][0](),J[n][1]())
    show(k,'/tmp/w/r17/sheets/t_end.jpg',cols=min(3,len(k)))

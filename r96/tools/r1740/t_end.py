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
    """방과 방 사이 통로의 벽: 빛바랜 회벽 한 가지. 갈라진 틈을 검은 실로 기웠다"""
    s=Surf(0x7f7467,32,wall=True);ph(s,'painted_plaster_wall',2.25,0x857a6c,.1,1.0,.012);s.box(0,0,T,.22,0x4c4239,.03,.015)
    rs=s.rs
    for x0,y0,L in((1.15,.55,1.75),(3.35,1.15,1.05)):
        P=[(x0+.11*math.sin(q*4.1+x0)+.16*q,y0+q*L) for q in np.linspace(0,1,18)];s.line(P,.034,0x2c231f,-.02)
        for k in range(1,17,3):x,y=P[k];s.line([(x-.075,y+rs.uniform(-.03,.03)),(x+.075,y+.04+rs.uniform(-.03,.03))],.026,0x231b18,.012,.9)
    s.dirt(.24,2.6,6);s.tone(.88+.24*fbm(1.8,8,4));feet(s,.30);return s.finish(sat=.85,mean=112,con=1.12)
def w_one():
    """단칸방: 누렇게 뜬 꽃무늬 벽지, 짙은 장판 굽도리, 천장에서 번진 빗물 얼룩"""
    s=Surf(0xb59a68,61,wall=True);ph(s,'beige_wall_001',2.25,0xb89c6a,.0,.7,.006)
    for i in range(10):s.box(i*.45+.215,0,i*.45+.235,T,0xa78a58,0,0,.7)
    for i in range(10):
        for j in range(8):
            x=.225+i*.45;x=x-.225+.225;y=.62+j*.50+(i%2)*.25;x-=.112 if False else 0
            for k in range(5):q=k*1.2566+.3;s.disc(x+.052*math.cos(q),y+.052*math.sin(q),.034,0xa04a3e,.002,.008,.80)
            s.disc(x,y,.022,0xdcc070,.002,.005,.9);s.line([(x,y-.05),(x-.03,y-.17)],.016,0x5f6d42,0,.8);s.disc(x-.065,y-.13,.026,0x64734a,.001,.008,.75);s.disc(x+.035,y-.15,.022,0x64734a,.001,.008,.75)
    s.box(0,0,T,.30,0x5a3f28,.035,.02);s.box(0,.28,T,.325,0x3b291b,.045,.01)
    s.tone(1-.26*np.clip((fbm(1.5,17,5)-.52)*5,0,1));s.dirt(.18,2.4,6);feet(s,.22);return s.finish(sat=1,mean=124,con=1.10)
def w_kw():
    """경성 거리: 붉은 벽돌 아랫단, 돌 띠, 나무 기둥과 회벽"""
    s=Surf(0x7d6a55,62,wall=True);ph(s,'painted_plaster_wall',2.25,0xb7a688,.05,.9,.01);s.grid(.375,.14,pal=(0x8a4a38,0x7a3f31,0x96543f,0x6e3a2e),gap=.020,dh=.022,bevel=.014,off=.5,grout=.42,x0=0,x1=T,y0=0,y1=1.12)
    s.box(0,1.10,T,1.24,0x8d8371,.05,.03)
    for i in range(3):x=.75+i*1.5;s.box(x-.085,1.24,x+.085,T,0x4a3121,.045,.02)
    s.box(0,2.50,T,2.66,0x4a3121,.055,.02);s.dirt(.24,2.4,6);s.cracks(2,8,.018,.9,dark=.55,area=(0,1.3,T,2.4));feet(s,.28);return s.finish(sat=.95,mean=106,con=1.14)
def w_ft():
    """미래 도시: 이음매가 반듯한 강철 판과 허리 높이의 푸른 유도등"""
    s=Surf(0x3a4552,63,wall=True);ph(s,'metal_plate_02',2.25,0x465362,.0,.8,.012);s.grid(1.125,.98,pal=(0x4a5767,0x414d5b,0x505e6e),gap=.035,dh=.03,bevel=.03,grout=.38,mask=np.full((S,S),.72,np.float32))
    for i in range(4):
        for j in range(3):
            x=i*1.125;y=j*.98
            for dx,dy in((.10,.10),(1.02,.10),(.10,.88),(1.02,.88)):s.disc(x+dx,y+dy,.024,0x8a97a4,.012,.006)
    s.box(0,1.06,T,1.24,0x1d252e,-.03,.015);s.box(0,1.11,T,1.19,0x68d4e2,0,0);s.box(0,0,T,.20,0x252d37,.04,.02)
    for i in range(2):x=.56+i*2.25;s.box(x-.24,1.55,x+.24,1.85,0x222b35,-.03,.012);[s.box(x-.20,1.59+k*.062,x+.20,1.615+k*.062,0x566473,.01,.004) for k in range(4)]
    s.dirt(.16,2.4,6);feet(s,.30);return s.finish(sat=1.05,mean=92,con=1.18)
def w_wd():
    """병동: 연녹색 타일 아랫단, 청록 띠, 흰 칠벽과 나무 손잡이 난간"""
    s=Surf(0xc6c7ba,64,wall=True);ph(s,'beige_wall_001',2.25,0xc9cabd,.0,.6,.006);s.grid(.28125,.28,pal=(0xa9bcb0,0x9fb3a7,0xb2c4b8),gap=.018,dh=.014,bevel=.010,grout=.56,x0=0,x1=T,y0=0,y1=1.12);s.box(0,1.12,T,1.20,0x4f7f7b,.02,.01)
    s.box(0,1.36,T,1.47,0x8a6844,.055,.03)
    for i in range(4):x=.56+i*1.125;s.box(x-.03,1.33,x+.03,1.50,0x7d8688,.06,.01)
    s.box(0,0,T,.12,0x66786f,.03,.01);s.dirt(.18,2.6,6);feet(s,.24);return s.finish(sat=.95,mean=128,con=1.10)
def wallfile(n,f,size=640):
    """벽 그림 한 장(방마다 따로 입힌다)"""
    p=f'/tmp/w/bl/decal/{n}.webp';Image.fromarray((np.clip(f,0,1)*255+.5).astype(np.uint8)).resize((size,size),Image.LANCZOS).save(p,quality=88,method=6);print(n,f.mean()*255,os.path.getsize(p)//1024,'KB')
def m3floor():
    s=Surf(0x3a3e48,41);ph(s,'marble_01',2.25,0x3c404c,.0,.9,.004);s.grid(1.5,pal=(0x3a3e4a,0x444956),chk=True,gap=.02,dh=.006,bevel=.01,grout=.4,mask=np.full((S,S),.6,np.float32))
    for a in(0,1.5,3.0):
        for b in(0,1.5,3.0):s.disc(a+1.5 if a<3 else 0,b,.05,0xb99a58,.004,.01,.9)
    s.tone(.82+.36*fbm(1.6,7,4));return s.finish(mean=66,con=1.25)
def m3wall():
    s=Surf(0x2c2f3a,42,wall=True);ph(s,'painted_plaster_wall',2.25,0x333744,.0,.9,.01)
    for i in range(3):x=i*1.5+.75;s.box(x-.17,0,x+.17,T,0x3e4352,.06,.03);s.box(x-.23,0,x+.23,.30,0x474d5e,.08,.03);s.box(x-.21,2.36,x+.21,2.60,0x474d5e,.08,.03);s.box(x-.02,.34,x+.02,2.32,0xa68a4e,.02,.01)
    s.box(0,0,T,.14,0x232631,.05,.02);s.box(0,2.50,T,2.62,0x565c6e,.05,.02);s.tone(.86+.28*fbm(1.4,9,4));feet(s,.35,.6);return s.finish(mean=74,con=1.2)
if __name__=='__main__' and sys.argv[1:2]==['walls']:
    for n,f in(('m2-w-one',w_one),('m2-w-kw',w_kw),('m2-w-ft',w_ft),('m2-w-wd',w_wd)):
        if not sys.argv[2:] or n in sys.argv[2:]:wallfile(n,f())
elif __name__=='__main__':
    J={'m1room':(m1floor,m1wall),'m2maze':(m2floor,m2wall),'m3door':(m3floor,m3wall)};k=sys.argv[1:] or list(J)
    for n in k:look(n,J[n][0](),J[n][1]())
    show(k,'/tmp/w/r17/sheets/t_end.jpg',cols=min(3,len(k)))

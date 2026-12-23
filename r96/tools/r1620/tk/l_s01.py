from tilekit import *
import time
def parlor_floor(pal=(0xb07c58,0xa67350,0xb6825e,0x9c6a4a,0xad7654),seed=3):
    """쪽마루: 1.125칸 네모 틀 안에 널 세 장씩, 방향을 번갈아. 널마다 밝기가 다르고 이음은 굵고 옅게(화면이 가는 줄을 점선으로 깨므로).
    1차 심사: 격자가 너무 고르게 되풀이 → 틀을 널과 비슷한 빛으로 낮추고, 널마다 빛을 다르게, 큰 얼룩은 뺐다"""
    s=Surf(0x74503c,seed);q=T/4;g=.018
    for j in range(4):
        for i in range(4):
            x,y=i*q,j*q;f=.15;sq=1+s.rs.uniform(-.022,.022)
            for k in range(3):
                w=(q-2*f)/3;r=s.rect(x+f+g,y+f+k*w+g,x+q-f-g,y+f+(k+1)*w-g) if (i+j)%2 else s.rect(x+f+k*w+g,y+f+g,x+f+(k+1)*w-g,y+q-f-g);s.add(s.mask(r),rgb(int(s.rs.choice(pal)))*sq*(1+s.rs.uniform(-.074,.074)),.009,.02)
            for r in ((x+g,y+g,x+q-g,y+f-g),(x+g,y+q-f+g,x+q-g,y+q-g),(x+g,y+f+g,x+f-g,y+q-f-g),(x+q-f+g,y+f+g,x+q-g,y+q-f-g)): s.add(s.mask(s.rect(*r)),rgb(0x9a6a4b)*sq*(1+s.rs.uniform(-.07,.07)),.009,.02)
    s.tone(.965+.07*fbm(9,5,4));gx=fbm(5,8,4,(9,1));gy=fbm(5,9,4,(1,9));yy,xx=np.mgrid[0:S,0:S];par=(((xx/U/q).astype(int)+(yy/U/q).astype(int))%2).astype(np.float32);s.tone(.955+.09*(gx*par+gy*(1-par)));s.dirt(.08,5,1,lo=.55,hi=.95);return s.finish(sat=1.02,mean=102,con=1.0,ao=.5)
def rose(s,x,y,r,c0,c1,leaf,mix=.85):
    """벽지 장미 한 송이: 겹꽃잎 + 잎 둘"""
    for a in(2.5,.65,4.6): 
        pts=[(x+math.cos(a)*r*(1.0+.95*t)+math.cos(a+1.57)*r*.38*math.sin(t*3.14)*q,y+math.sin(a)*r*(1.0+.95*t)+math.sin(a+1.57)*r*.38*math.sin(t*3.14)*q) for q in(1,) for t in np.linspace(0,1,8)]+[(x+math.cos(a)*r*(1.0+.95*t)-math.cos(a+1.57)*r*.38*math.sin(t*3.14),y+math.sin(a)*r*(1.0+.95*t)-math.sin(a+1.57)*r*.38*math.sin(t*3.14)) for t in np.linspace(1,0,8)];s.add(s.mask(pts),leaf,0,0,mix)
    for k,(rr,n) in enumerate(((1.0,6),(.72,5),(.42,4))):
        for i in range(n):
            a=i*6.283/n+k*.5;s.disc(x+math.cos(a)*r*rr*.52,y+math.sin(a)*r*rr*.52,r*rr*.52,(rgb(c0)*(1-k*.33)+rgb(c1)*k*.33)*(1+.10*((i%2)*2-1)),0,0,mix)
    s.disc(x,y,r*.20,c1,0,0,mix)
def parlor_wall(seed=4):
    s=Surf(0xe9d8c8,seed,wall=True);k=6
    for i in range(k): s.box(i*T/k,1.0,(i+.5)*T/k,T,0xd9bfb2,0,0,.75)
    for i in range(k+1): s.box(i*T/k-.012,1.0,i*T/k+.012,T,0xb58f7e,0,0,.8);s.box((i+.5)*T/k-.012,1.0,(i+.5)*T/k+.012,T,0xb58f7e,0,0,.8)
    for i in range(k):
        for j in range(4): rose(s,(i+.25)*T/k if j%2 else (i+.75)*T/k,1.36+j*.56,.15,0xb4545c,0x7a2a36,0x6d7a5c)
    s.dirt(.22,3,2,lo=.5,hi=.95);n=fbm(3,77,4,(1,5));s.tone(1-.20*np.clip((n-.55)/.4,0,1))
    # 징두리널 + 걸레받이 + 띠장
    s.box(0,0,T,1.02,0x9c6e57,.0,0);p=T/4
    for i in range(4):
        x=i*p;s.box(x+.12,.32,x+p-.12,.88,0xa87860,-.03,.03);s.box(x+.20,.40,x+p-.20,.80,0xb4836a,.035,.035)
    s.box(0,0,T,.20,0x7d5542,.05,.02);s.box(0,.98,T,1.10,0x8c604b,.06,.025)
    # 벽지를 꿰맨 검은 실
    for x in(T*.25,T*.75):
        pts=[(x+.03*math.sin(z*2.1),z) for z in np.arange(1.12,T,.06)];s.line(pts,.016,0x1a1418)
        for z in np.arange(1.2,T,.15): s.line([(x-.075+.03*math.sin(z*2.1),z-.03),(x+.075+.03*math.sin(z*2.1),z+.03)],.022,0x1a1418)
    g=1-.30*np.clip((np.linspace(1,0,S,dtype=np.float32)*T-0)/.35,0,1)[:,None];return s.finish(sat=1.0,mean=176,con=1.06)
if __name__=='__main__':
    t=time.time();look('roseparlor',parlor_floor(),parlor_wall());print(time.time()-t);sheet(['roseparlor','roseparlor'],'/tmp/w/out/tk.jpg',cols=1,w=1000,h=560,z=1.25)

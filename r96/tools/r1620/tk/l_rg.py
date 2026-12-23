from tilekit import *
import time
def clinic_floor(seed=11,pal=(0xc9c8ba,0xbfc3b6,0xc4c0b0),line=0x9aa096,mean=118):
    """병원 비닐 타일: 1.125칸 네모, 엷은 두 색, 둥근 솔기, 발에 닳은 자리"""
    s=Surf(0x8d918a,seed);q=T/4;g=.05
    for j in range(4):
        for i in range(4): s.add(s.mask(s.rect(i*q+g/2,j*q+g/2,(i+1)*q-g/2,(j+1)*q-g/2)),rgb(int(pal[(i+j)%2]))*(1+s.rs.uniform(-.035,.035)),.010,.03)
    s.tone(.93+.14*fbm(6,seed+2,4));s.dirt(.22,2.2,1,lo=.5,hi=.95);n=fbm(16,seed+5,3,(3,1));s.tone(1-.10*np.clip((n-.7)/.2,0,1));
    return s.finish(sat=1.0,mean=mean,ao=.7,con=1.02)
def clinic_wall(seed=12,up=0xe6dfd0,low=0xa9bfae,rail=0x967050,base=0x87958b,mean=190):
    """얇은 회벽 + 허리 아래 옅은 녹색 칠 + 나무 손잡이대. 가는 진한 줄은 게임에서 점선으로 부서지므로 넓고 옅은 띠만 쓴다"""
    s=Surf(up,seed,wall=True);s.tone(.95+.10*fbm(4,seed+1,5));s.tone(1-.08*np.clip((fbm(2.2,seed+4,4,(1,3))-.55)/.4,0,1))
    s.box(0,0,T,1.20,low,.004,.04);s.dirt(.14,3,5,lo=.5,hi=.95)
    s.box(0,.86,T,1.08,rail,.016,.09);s.box(0,0,T,.20,base,.010,.05)
    return s.finish(sat=1.0,mean=mean,con=1.0,ao=.55)
if __name__=='__main__':
    t=time.time();look('clinic',clinic_floor(),clinic_wall());print(time.time()-t);sheet(['clinic','roseparlor'],'/tmp/w/out/tk.jpg',cols=2,w=800,h=460)

# 현대 병동 바닥·벽
import sys;sys.path.insert(0,'/tmp/w/tk')
from tilekit import *
def vinyl(seed=11,pal=(0xb9b6a8,0xb3b0a2,0xbdbaad),step=1.125,tone=.10,mean=150,stripe=None):
    """넓은 비닐 타일: 얇은 이음매, 은은한 반점, 닦인 길"""
    s=Surf(0xa9a698,seed);s.grid(step,pal=pal,gap=.012,dh=.006,bevel=.006,var=.03,grout=.62)
    rs=s.rs
    for _ in range(900):   # 비닐 반점(작지만 .05 칸 이상)
        x,y=rs.uniform(0,T),rs.uniform(0,T);r=rs.uniform(.018,.040);s.disc(x,y,r,int(rs.choice([0x9c9a8d,0xcfccbf,0xa7a497])),0,0,.5)
    n=fbm(2.2,seed+1,4);s.tone(1-tone+2*tone*n);s.dirt(.16,3,2,lo=.55,hi=.95);return s.finish(sat=.9,mean=mean,con=.96,brush=5)
def wardwall(seed=12,up=0xd8d5c8,low=0xa9bab1,rail=0x9a7550,base=0x76837c,mean=182):
    """흰 회벽 + 옅은 녹색 아랫벽 + 나무 손잡이 + 걸레받이"""
    s=Surf(up,seed,wall=True);n=fbm(4,seed,5);s.h+=.006*n;s.box(0,0,T,1.02,low,.012,.01)
    for i in range(1,3):s.box(i*T/3-.010,.22,i*T/3+.010,1.0,0x8b9c94,-.008,0,.8)
    s.box(0,.84,T,.98,rail,.055,.03);s.box(0,.815,T,.835,0x8f775c,.0,0,.6)
    for i in range(3):x=(i+.5)*T/3;s.box(x-.03,.80,x+.03,.86,0x7e8380,.03,.01)
    s.box(0,0,T,.13,base,.022,.012);s.dirt(.10,3,4,lo=.5,hi=.95);g=1-.22*np.clip((np.linspace(1,0,S,dtype=np.float32)*T)/.30,0,1)[:,None]
    s.tone(1-.05*np.clip((fbm(2,seed+7,4,(1,4))-.5)/.4,0,1));return s.finish(sat=.95,mean=mean,con=1.0,top=.5)
if __name__=='__main__':
    look('m4ward',vinyl(pal=(0xa9aeaa,0xa1a7a4,0xb0b4af),mean=134),wardwall());sheet(['m4ward'],'/tmp/w/r17/sheets/t_hosp.jpg',cols=1,w=1000,h=560,z=1.25)

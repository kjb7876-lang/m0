# R-05 구역 바닥·벽
from l_rf import *
def even(o,k=.75):
    """넓은 얼룩만 고르게: 크게 뭉갠 밝기로 나눠 준다(이어 붙는 그림이라 감아서 흐린다)"""
    n=o.shape[0];L=o.mean(-1);b=cv2.GaussianBlur(np.tile(L,(3,3)),(0,0),n/14)[n:2*n,n:2*n];return o*(1+k*(b.mean()/b-1))[...,None]
LOOKS={
 # R-05-1 객차가 지나는 플랫폼: 닳은 승강장 판돌 / 흰 유약 타일과 짙은 초록 띠
 'oldplatform':lambda:(calm(flag,151,(0x8f918b,0x878983,0x979992),102,4,gap=.05,var=.05,crack=0,dirt=.18,base=0x686963),glazed(152,178)),
 # R-05-2 무너진 계단의 생존자: 그을린 콘크리트 / 거푸집 자국 콘크리트 벽
 'wreckplat':lambda:(calm(concrete_floor,161,96),concrete(162,166,0x9b9892,1.5,True,.24,0,low=None)),
 # R-05-3 승전식: 빛나는 상아빛 대리석 / 검붉은 무대 장막
 'triumph':lambda:(calm(marble,171,(0xc9c2b4,0xbfb8a9),112,3,0x8f7a4e,.10,gap=.045),curtain(172,150,0x6d3a3c,0x3a1c20,.42,rod=0x9a7a44)),
 # R-05-4 마지막 객차: 좁은 널마루 / 초록 칠 철판 벽
 'railcar':lambda:(even(calm(boards,181,(0x7b6a58,0x74634f,0x82715e),100,.28125,0x4a3d32)),carwall(182,170)),
}
def glazed(seed,mean):
    """승강장 벽: 벽돌처럼 어긋나게 붙인 흰 유약 타일, 짙은 초록 띠 둘, 위쪽은 때 탄 회벽"""
    s=Surf(0xa8a79b,seed,wall=True);s.tone(.94+.12*fbm(4,seed+1,5));s.box(0,0,T,2.2,0x8d9088,.0,.01);h=.2;w=T/9
    for j in range(11):
        for i in range(-1,9):
            x=i*w+(w/2 if j%2 else 0);c=0x3c5a50 if j in(1,9) else int(s.rs.choice((0xc8ccc2,0xbec3b8,0xd0d3c9)));s.add(s.mask(s.rect(x+.016,j*h+.016,x+w-.016,(j+1)*h-.016)),rgb(c)*(1+s.rs.uniform(-.05,.05)),.010,.02)
    s.box(0,2.16,T,2.28,0x37564c,.03,.03);s.dirt(.30,2.6,3,0x5a4a3c,lo=.48,hi=.95);s.tone(1-.18*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));return s.finish(mean=mean,ao=.45)
def carwall(seed,mean):
    """객차 안벽: 아래는 나무 허리판, 위는 바랜 크림 칠 철판. 이음마다 누름쇠와 못"""
    s=Surf(0xb4ab92,seed,wall=True);s.tone(.95+.09*fbm(4,seed+1,5));q=T/4
    for i in range(12): c=rgb((0x6b4a33,0x654530,0x714f38)[i%3])*(1+s.rs.uniform(-.05,.05));s.add(s.mask(s.rect(i*T/12+.012,.20,(i+1)*T/12-.012,1.22)),c,.012,.02)
    g=fbm(16,seed+5,4,(1,9));s.box(0,0,T,.20,0x3a332c,.03,.03);s.box(0,1.20,T,1.36,0x5a3d2a,.045,.04);s.box(0,1.36,T,1.41,0xa08a58,.03,.02)
    for i in range(4):
        x=i*q+q/2;s.box(x-.05,1.41,x+.05,T,0x9a927c,.018,.02)
        for y in np.arange(1.6,T,.32): s.disc(x,y,.022,0x6f6a5c,.012,.015,.9)
    s.dirt(.22,2.6,3,0x6b4a34,lo=.52,hi=.92);s.tone(1-.16*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));s.tone(.96+.08*g);return s.finish(mean=mean,ao=.6)
def concrete_floor(seed,mean):
    return flag(seed,(0x7f7d79,0x777571,0x868480),mean,2,gap=.045,var=.05,crack=0,dirt=.34,base=0x575552)
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for k in want: p=mp.Process(target=job,args=(k,));p.start();p.join()
    sheet(want,'/tmp/w/out/tk.jpg',cols=2,w=760,h=430)

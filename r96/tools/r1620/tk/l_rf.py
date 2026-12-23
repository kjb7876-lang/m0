# R-06 구역 바닥·벽
from l_rg import *
def pagewall(seed,mean,wall=0xbdb5a4):
    """원고지를 겹겹이 바른 벽: 크기가 다른 종이, 굵고 옅은 글줄, 들뜬 귀퉁이. 아래는 시멘트 걸레받이"""
    s=Surf(wall,seed,wall=True);s.tone(.96+.08*fbm(5,seed+1,4));pal=(0xddd5c0,0xd2c9b3,0xe4ddcb,0xc9c0ab,0xd8d2c4);rs=s.rs
    cells=[(i*.75+rs.uniform(-.06,.06)+(.36 if j%2 else 0)-.4,.18+j*.62+rs.uniform(-.05,.05)) for j in range(8) for i in range(8)];rs.shuffle(cells)
    for x,y in cells:
        w,h=rs.choice([.62,.74,.86]),rs.choice([.72,.84,.60]);a=math.radians(rs.uniform(-4,4));R=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a));c=rgb(int(rs.choice(pal)))*(1+rs.uniform(-.04,.04))
        s.add(s.mask([R(0,0),R(w,0),R(w,h),R(0,h)]),c,.006,.012,set_h=.0+.006*rs.rand())
        n=int((h-.16)/.095)
        for k in range(n):
            if rs.rand()<.12:continue
            L=(w-.16)*(rs.uniform(.45,.7) if k==n-1 or rs.rand()<.2 else 1);yy=h-.10-k*.095;s.add(s.mask([R(.08,yy),R(.08+L,yy),R(.08+L,yy-.042),R(.08,yy-.042)]),rgb(0x8f877a),0,0,.46)
        if rs.rand()<.16: s.add(s.mask([R(w*.30,h*.30),R(w*.72,h*.30),R(w*.72,h*.44),R(w*.30,h*.44)]),rgb(0xe9e5da),0,0,.95)          # 비워 둔 마지막 글자 칸
    s.box(0,0,T,.24,0x86817a,.014,.05);s.dirt(.10,3,5,lo=.5,hi=.95);return s.finish(mean=mean,ao=.55)
def boards(seed,pal,mean,w,seam,ends=(2.2,4.2)):
    """널마루: 게임이 바닥 그림을 줄여 그릴 때 가는 검은 이음이 점선으로 부서진다 → 이음을 조금 넓고 옅게, 그림 전체를 화면 점 크기로 살짝 부드럽게"""
    s=Surf(seam,seed);s.c=s.c/.30;s.boards(w,pal,'x',.046,ends,.004,.10,var=.10)          # boards 는 이음을 바탕색의 30% 로 칠한다 → 미리 나눠 둔다
    g=fbm(20,seed+9,3,(14,1));s.tone(1-.13*np.clip((g-.56)/.12,0,1));s.tone(.975+.05*fbm(5,seed+3,3,(4,1)));o=s.finish(mean=mean,ao=.10,edge=.25)
    b=cv2.GaussianBlur(np.tile(o,(3,3,1)),(0,0),2.3)[o.shape[0]:2*o.shape[0],o.shape[1]:2*o.shape[1]];return o*.25+b*.75
def whitewash(seed,mean):
    """흰 물감이 닳은 넓은 널: 화실의 밝은 바닥"""
    return boards(seed,(0xb9b3a8,0xb1aba0,0xc0bab0),mean,.5625,0x746e66,ends=(2.6,4.4))
def slab(seed,mean):
    """차가운 미술관 바닥: 큰 잿빛 돌판, 옅은 결"""
    return marble(seed,(0xa3a5a8,0x999ba0),mean,2,0x7c7f86,.10,gap=.045)
LOOKS={
 # R-06-1 선생님의 빈 얼굴: 기름 먹인 교실 마루 / 초록 허리벽
 'emptyclass':lambda:(calm(boards,121,(0x8d6f52,0x84674b,0x957757),100,.375,0x4e3c2d),plaster(122,0xd3cdb9,176,0x6d8a78,0x5d4632,0x4c3b2c,1.40,.13,.16,0)),
 # R-06-2 종이 아이들의 통로: 차가운 돌바닥 / 원고지를 바른 벽
 'paperhall':lambda:(calm(slab,131,106),pagewall(132,178)),
 # R-06-3 그림을 그리지 않을 권리: 흰 널마루 / 잿빛 섞인 옅은 하늘색 회벽
 'quietstudio':lambda:(calm(whitewash,141,120),plaster(142,0xc6cbcb,188,0xb2b9ba,0x8b8174,0x7d7468,.95,.09,.12,0)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for k in want: p=mp.Process(target=job,args=(k,));p.start();p.join()
    sheet(want,'/tmp/w/out/tk.jpg',cols=3,w=640,h=390)

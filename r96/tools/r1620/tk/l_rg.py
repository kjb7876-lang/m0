# R-07 구역 바닥·벽
from looks import *
def clinic_floor(seed=11,pal=(0xc9c8ba,0xbfc3b6,0xc4c0b0),line=0x9aa096,mean=106):
    """병원 비닐 타일: 1.125칸 네모, 엷은 두 색, 둥근 솔기, 발에 닳은 자리"""
    s=Surf(0x8d918a,seed);q=T/4;g=.05
    for j in range(4):
        for i in range(4): s.add(s.mask(s.rect(i*q+g/2,j*q+g/2,(i+1)*q-g/2,(j+1)*q-g/2)),rgb(int(pal[(i+j)%2]))*(1+s.rs.uniform(-.045,.045)),.010,.03)
    # 1차 심사: 구름 같은 얼룩 → 큰 얼룩을 빼고, 모서리 가까이만 살짝 어둡게 눌린 자국과 고운 결만 남긴다
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;d=np.minimum(np.minimum(xx%q,q-xx%q),np.minimum(yy%q,q-yy%q));s.tone(1-.055*np.clip(1-d/.20,0,1)**2);s.tone(.975+.05*fbm(18,seed+2,4));n=fbm(26,seed+5,3,(4,1));s.tone(1-.045*np.clip((n-.74)/.2,0,1))
    return s.finish(sat=1.0,mean=mean,ao=.55,con=1.02)
def clinic_wall(seed=12,up=0xe6dfd0,low=0xa9bfae,rail=0x967050,base=0x87958b,mean=190):
    """얇은 회벽 + 허리 아래 옅은 녹색 칠 + 나무 손잡이대"""
    s=Surf(up,seed,wall=True);s.tone(.98+.04*fbm(6,seed+1,5));s.tone(1-.035*np.clip((fbm(5,seed+4,4,(1,4))-.55)/.4,0,1))
    s.box(0,0,T,1.20,low,.004,.04);s.dirt(.05,5,5,lo=.5,hi=.95)
    s.box(0,.86,T,1.08,rail,.016,.09);s.box(0,0,T,.20,base,.010,.05)
    return s.finish(sat=1.0,mean=mean,con=1.0,ao=.55)
def calm(f,*a,k=.3,**kw):
    """바닥의 구름 같은 큰 얼룩(넓은 때·명암)을 눌러 돌·널의 모양만 남기고, 대신 고운 결을 조금 준다"""
    import tilekit,looks;d0=tilekit.Surf.dirt;sh=looks._shade;fin=tilekit.Surf.finish
    tilekit.Surf.dirt=lambda s,amt=.3,*x,**y:d0(s,amt*k,*x,**y);looks._shade=lambda s,kk,sd,oct=5,amt=.12,st=(1,1):sh(s,kk,sd,oct,amt*k,st)
    tilekit.Surf.finish=lambda s,*x,**y:fin(s.tone(.965+.07*tilekit.fbm(46,s.seed+77,3)),*x,**y)
    bo=tilekit.Surf.boards;tilekit.Surf.boards=lambda s,*x,var=.10,**y:bo(s,*x,var=var*.35,**y)
    try:return f(*a,**kw)
    finally:tilekit.Surf.boards=bo;tilekit.Surf.dirt=d0;looks._shade=sh;tilekit.Surf.finish=fin
LOOKS={
 'clinic':lambda:(clinic_floor(),clinic_wall()),
 # R-07-10 처음의 정원: 밤이슬 젖은 풀밭 / 이끼 낀 궁전 정원 담
 'palacegarden':lambda:(calm(grass,21,96,(0x56644a,0x5f6d53,0x4d5a43),0x5a4c3e,(0xc9c3b0,16),soilamt=.30),block(22,(0xb9b3a4,0xa8a294,0xc4beb0),176,.70,(1.0,1.6),.07,0x5c574d,moss=0x4d5a40,crack=0)),
 # R-07-9 열네 등 병동: 길안내 띠가 있는 장판 / 청록 아래칠·깨진 회벽
 'lamp14ward':lambda:(calm(lino,31,(0xb7bcb8,0xabb2ae),112,3,0x7e8683,[(0x5d8a94,2.25,.20)]),plaster(32,0xd6d8d0,182,0x6f9a98,0xb8bdb8,0x5a6b6b,1.45,.16,.20,0)),
 # R-07-8 설원·호텔: 눈밭 / 눈 앉은 붉은 벽돌
 'snowroad':lambda:(snow(41,150),brick(42,(0x9c6a5a,0x8a5a4c,0xa97566),170,.24,.72,.05,0x7d746c,(0xcfc8bc,2.3,.42))),
 # R-07-7 카이로 회랑: 상감 대리석 / 벽기둥 있는 흰 돌벽
 'kairocorridor':lambda:(calm(marble,51,(0xcbc4b4,0xb9b3a6),122,2,0x7c7466,.12,ring=(.62,0xa98b52,.12)),plaster(52,0xd8d2c4,186,0xc2bbab,0xb39455,0x8f897c,1.0,.16,.10,0,pil=(0xe6e0d2,.52,2.25))),
 # R-07-6 두 사람의 성: 판석 / 잿빛 성벽
 'twocastle':lambda:(calm(flag,61,(0x9b948a,0x918b82,0xa29b90),112,4,.07,var=.03),block(62,(0x8f8a84,0x7f7b76,0x9d9890),162,.75,(1.0,1.7),.08,0x47433f,crack=0)),
 # R-07-5 빈 제단: 그을린 흑석 바닥 / 그을린 성당 벽
 'burntaltar':lambda:(calm(marble,71,(0x827c79,0x787371),98,4,0x4a4442,.18),plaster(72,0xa79f98,158,0x7a716c,0x5a4f4a,0x4c4542,1.1,.20,.30,0,.28,(0x8f8680,.60,2.25))),
 # R-07-4 도겸의 작업실: 물감 얼룩 마루 / 밝은 회벽과 그림 걸이 띠
 'dogyeomstudio':lambda:(calm(planks,81,(0xb09478,0xab8f73,0xb3977b),118,.5625,.035,'x',.08,dirt=.08,k=.2),plaster(82,0xe2d8c6,186,None,0x8a6a4c,0x8a6a4c,2.55,.12,.16,0)),
 # R-07-3 마지막 선: 무너진 미술관 성당, 검고 흰 대리석 / 짙은 자줏빛 천벽
 'lastline':lambda:(calm(checker,91,0xb3aca5,0x77727a,108,4,.05,.25,2),panel(92,168,0x6b5148,0x4a3833,(0x8a5c62,0x7a4f56),1.25,3,0xa58a5c)),
 # R-07-2 기둥 고리 안: 놋 못 박힌 철판 / 기둥과 같은 돌을 크게 쌓은 고리 벽(격자로 보이던 놋쇠 판을 뺌)
 'pillarring':lambda:(iron(101,100,(0x7b746a,0x6f695f,0x87806f),2,0x8f7a50,.30),block(102,(0x9a8c78,0x8f826f,0xa59782),166,.90,(1.5,2.4),.045,0x6a5f50,crack=0,drip=.10)),
 # R-07-1 겹친 밤의 전장: 재와 흙 / 무너진 미술관 벽
 'nightfield':lambda:(soil(111,96,0x6a645e,(0x7a736c,0x565049),60,.35),block(112,(0xaaa49c,0x99938b,0xb6b0a7),168,.80,(1.2,2.0),.08,0x4e4a45,crack=0)),
}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or [k for k in LOOKS if k!='clinic']
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    import time
    ps=[]
    for k in want:
        while sum(p.is_alive() for p in ps)>=3:time.sleep(.2)
        p=mp.Process(target=job,args=(k,));p.start();ps.append(p)
    [p.join() for p in ps];sheet(want,'/tmp/w/out/tk.jpg',cols=3,w=640,h=390)

# S-01 긴 식탁의 방 — 게임에 넣을 그림: python s01b.py <일감…>
import sys;sys.path.insert(0,'/tmp/w/bl')
from s01 import *
import paint
def fin(n,**k):
    img,m,P=paint.finish(n,**k);print('FIN',n,m['w'],m['h'],flush=True);return img,m,P
CLOTH={ # 옷 빛깔: 가라앉은 상복 빛에 금실 자수 옷깃
 'w0':dict(kind='woman',cloth=(.135,.030,.042),hair=(.030,.020,.018),style='bun'),
 'w1':dict(kind='woman',cloth=(.052,.064,.098),hair=(.20,.18,.165),style='up'),
 'w2':dict(kind='woman',cloth=(.165,.130,.085),hair=(.035,.025,.020),style='bob'),
 'w3':dict(kind='woman',cloth=(.058,.078,.060),hair=(.33,.32,.31),style='bun'),
 'm0':dict(kind='man',cloth=(.045,.040,.046),hair=(.022,.018,.017),style='part'),
 'm1':dict(kind='man',cloth=(.105,.068,.046),hair=(.24,.23,.22),style='bald'),
 'm2':dict(kind='man',cloth=(.068,.080,.100),hair=(.045,.030,.022),style='part')}
def seated(key,rot,seed=0,rib=True,hands='knee'):
    def f():
        with group() as g:
            chair(rib,seed)
            with group() as h: sit(seed=seed+3,hands=hands,**CLOTH[key])
            move(h.objs,(.02,0,0),0,1.0)
        move(g.objs,(0,0,0),rot)
    return f
JOBS={}
for i,k in enumerate(('w0','m0','w1','m1','w2','m2','w3')):
    JOBS['s01_%s_s'%k]=(seated(k,-90,i),{})     # 남쪽(+y) 줄: 식탁(-y)을 본다 → 등이 보인다
    JOBS['s01_%s_n'%k]=(seated(k,90,i),{})      # 북쪽(-y) 줄: 식탁(+y)을 본다 → 얼굴이 보인다
JOBS['s01_host']=(seated('w0',0,9,True,'mouth'),{})
JOBS['s01_chair_n']=(lambda:move(grp(lambda:chair(True)),(0,0,0),90),{});JOBS['s01_chair_s']=(lambda:move(grp(lambda:chair(True)),(0,0,0),-90),{})
def tab(L=15.0): cloth_table(L=L,W=1.9);setting(L=L,W=1.9)
JOBS['s01_table']=(lambda:tab(),{'k':2,'samples':14,'slice':('x',[-7.55]+[(i-5.5)*1.34 for i in range(1,11)]+[7.55])})
JOBS['s01_wilt']=(lambda:wilt((0,0,0)),{})
for i in range(3): JOBS['s01_clock%d'%i]=((lambda i:lambda:clock(i,cord=[1.9,1.35,1.6][i]))(i),{})
def doll(kind,seed,turn,rot): return lambda:move(grp(lambda:stand_doll(kind,seed,(30,turn))),(0,0,0),rot)
# 북쪽 벽(앞 = +y)·서쪽 벽(앞 = +x) 시종 인형: 모두 식탁 서쪽 끝의 젊은 여자 쪽으로 고개를 꺾는다
for n,k,sd,tu in (('na','maid',1,-25),('nb','butler',2,-45),('nc','maid',3,-60),('nd','butler',4,-62)): JOBS['s01_doll_'+n]=(doll(k,sd,tu,90),{})
for n,k,sd,tu in (('wa','maid',5,-46),('wb','butler',6,42),('wc','maid',7,58)): JOBS['s01_doll_'+n]=(doll(k,sd,tu,0),{})
# 평소 자세: 고개를 들고 앞만 본다(여자가 떨 때만 위의 꺾인 자세로)
def calm(kind,seed,rot): return lambda:move(grp(lambda:stand_doll(kind,seed,(0,0))),(0,0,0),rot)
for n,k,sd,r in (('na','maid',1,90),('nb','butler',2,90),('nc','maid',3,90),('nd','butler',4,90),('wa','maid',5,0),('wb','butler',6,0),('wc','maid',7,0)): JOBS['s01_doll_'+n+'0']=(calm(k,sd,r),{'k':3})
def grp(f):
    with group() as g: f()
    return g.objs
if __name__=='__main__':
    for n in sys.argv[1:]:
        f,kw=JOBS[n];k_=kw.pop('k',3);sm=kw.pop('samples',36);sl=kw.pop('slice',None);shot(n,f,k=k_,samples=sm)
        if sl:
            from slc import slices;print(slices(n,*sl,**kw),flush=True)
        else: fin(n,**kw)

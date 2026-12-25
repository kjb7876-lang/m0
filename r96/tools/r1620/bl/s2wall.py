# 칠판이 벽으로 번진 자리(s2_chalkwall0~4): 짙은 칠판 빛이 가장자리가 해진 얼룩으로 번지고 그 위에 손글씨가 겹쳤다. 벽 기울기로 눕힌다. 자리표(fin/*.json)도 여기서 적는다
import json,sys,math,numpy as np,cv2
sys.path.insert(0,'/tmp/w/bl')
from s2tex import _hand,F
from PIL import Image,ImageFilter
P=150;W,H=3.0,2.75   # 칸당 점, 판 크기(칸). 판의 왼쪽 아래 = (-1.5, 0)
def flat(k):
    """0 넓은 벽: 옅은 잔글씨 위에 크게 끊어 쓴 문장. 1 좁은 기둥: 낱말만 세로로. 2 넓은 벽: 아래로 갈수록 커지며 기우는 문장. 3 좁은 기둥: 이름만 되풀이. 4 가운데 벽: 흘러내리는 한 줄과 바닥에 닿은 큰 낱말"""
    r=np.random.RandomState(90+k);w,h=int(W*P),int(H*P);out=np.zeros((h,w),'f4')
    def layer(L,al,sm=0):
        nonlocal out
        im=Image.new('RGB',(w,h),(0,0,0))
        for i,(t,x,z,s,a) in enumerate(L): _hand(im,t,(x+W/2)*P,(H-z)*P,s*P,(255,255,255),k*50+i+int(al*10),rot=a,wob=1.1,gap=.92,xmax=w-6)
        g=np.asarray(im).astype('f4')[...,0]/255
        if sm: b=cv2.GaussianBlur(g,(0,0),P*.05);g=np.maximum(g,np.roll(b,int(P*.05),1)*sm)
        out=1-(1-out)*(1-g*al)
    if k==0:
        layer([('은재는 먼저 돌아갔다',-1.24+r.uniform(0,.08),.36+i*.300,.240,r.uniform(-2.5,2.5)) for i in range(8)],.26,.4)
        layer([('은재는 먼저',-1.24,2.32,.46,-2.0),('돌아갔다',-.96,1.80,.58,1.6),('은재는 먼저',-1.22,1.27,.45,2.4),('돌아갔다',-1.22,.80,.52,-2.6),('은재는',-.30,.40,.40,1.0)],.92,.30)
    elif k==2:
        layer([('은재는 먼저 돌아갔다',-1.26+r.uniform(0,.30),.30+i*.235,.185,-5+r.uniform(-2,2)) for i in range(10)],.30,.4)
        layer([('은재는 먼저 돌아갔다',-1.22,2.36,.25,3),('은재는 먼저',-1.16,2.00,.36,5),('돌아갔다',-1.24,1.46,.62,6),('먼저',-.70,.62,.98,-4)],.92,.30)
    elif k==3:
        layer([('은재',-.58+r.uniform(0,.12),.30+i*.21,.20,r.uniform(-9,9)) for i in range(11)],.34,.4)
        layer([('은재는',-.60,2.42,.34,6),('은재는',-.62,2.02,.40,-5),('은재',-.54,1.48,.56,7),('은재',-.62,.78,.62,-6)],.92,.30)
    elif k==4:
        layer([('돌아갔다',-1.00+r.uniform(0,.5),.34+i*.27,.22,r.uniform(-6,6)) for i in range(9)],.28,.4)
        layer([('은재는',-.98,2.34,.40,9),('먼저',-.30,1.88,.44,11),('돌',-.86,1.46,.50,-8),('아',-.40,1.20,.54,10),('갔',.06,.92,.60,-6),('다',.34,.52,.60,12)],.92,.30)
    else:
        layer([(t,-.50,.38+i*.30,.24,r.uniform(-5,5)) for i,t in enumerate(('은재는','먼저 돌','돌아갔','은재는','먼저 돌','돌아갔','은재는','먼저'))],.26,.4)
        layer([('은재는',-.60,2.30,.42,-3),('먼저',-.46,1.76,.50,3),('돌아',-.52,1.24,.52,-2),('갔다',-.44,.74,.50,4)],.92,.30)
    n=cv2.resize(r.rand(h//5+2,w//5+2).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC);yy,xx=np.mgrid[0:h,0:w].astype('f4');e=np.clip(np.minimum(xx,w-1-xx)/(P*.10),0,1)*np.clip(np.minimum(yy,h-1-yy)/(P*.08),0,1)
    g=np.clip(out*(1-.50*np.clip((n-.55)/.25,0,1))*e,0,1)
    # 얼룩: 큰 글씨 둘레를 감싸고, 붓처럼 해진 가장자리와 아래로 흐른 몇 줄기
    N=lambda c,s_:cv2.resize(np.random.RandomState(s_).rand(h//c+3,w//c+3).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC)
    m=cv2.GaussianBlur(np.clip(out*1.3,0,1),(0,0),P*.15);m=m/m.max()+.16*(N(26,k+7)-.5)+.10*(N(8,k+17)-.5)
    for i in range(4): x0=int(r.uniform(.22,.78)*w);y0=int(r.uniform(.55,.75)*h);l=int(r.uniform(.12,.22)*h);cv2.line(m,(x0,y0),(x0+int(r.uniform(-.03,.03)*P),min(h-8,y0+l)),.9,int(P*r.uniform(.03,.06)))
    b=np.clip(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy)*1.2)/(P*.12),0,1);s_=np.clip((m*b-.235)/.05,0,1);q_,lab,st,_=cv2.connectedComponentsWithStats((s_>.2).astype('u1'));big=1+int(np.argmax(st[1:,4]));keep=(lab==big);s_=s_*keep
    hole=cv2.morphologyEx(keep.astype('u1'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(P*.14)|1,)*2));q_,lab2,st2,_=cv2.connectedComponentsWithStats(1-hole);[hole.__setitem__(lab2==i,1) for i in range(1,q_) if st2[i,4]<P*P*.10];s_=np.maximum(s_,cv2.GaussianBlur(hole.astype('f4'),(0,0),2))
    haze=np.clip(cv2.GaussianBlur(g,(0,0),P*.07)*.55*(.5+N(14,k+3)),0,.34);return g*np.clip(s_*1.4-.4,0,1),s_,haze*s_
for k in map(int,sys.argv[1:] or '01234'):
    a,st_,hz=flat(k);U=(2.84,1.30,2.84,1.30,2.10)[k];q=2;pad=5
    for d in'nw':
        n=f'/tmp/w/bl/fin/s2_chalkwall{k}_{d}';s=1 if d=='n' else -1;w=int(round(U*34*q))+pad*2;h=int(round(U*17*q+H*41.64*q))+pad*2;ox=w/2;oy=pad+H*41.64*q+U/2*17*q   # ox, oy = 벽 밑 가운데가 놓일 점
        # 판 (u,v) → 칸 (t,z) → 그림 (x,y)
        M=np.array([[34*q/P,0,ox-W/2*34*q],[s*17*q/P,41.64*q/P,oy-s*W/2*17*q-H*41.64*q]],'f8');B=lambda v:cv2.warpAffine(cv2.GaussianBlur(v,(0,0),max(.6,P/(41.64*q)*.42)),M,(w,h),flags=cv2.INTER_LINEAR);T,A,Hz=B(a),np.clip((B(st_)-.25)/.6,0,1),B(hz);T=np.clip(np.maximum(T,Hz),0,1);C=np.array((36,42,28),'f4')*(1-T[...,None])+np.array((212,224,218),'f4')*T[...,None]
        lo,hi=[-U/2,-.021,.12],[U/2,-.015,2.70]
        if d=='w': lo,hi=[.015,-U/2,.12],[.021,U/2,2.70]
        cv2.imwrite(n+'.png',np.dstack([C,A*255]).clip(0,255).astype('u1'));json.dump({'name':f's2_chalkwall{k}_{d}','k':q,'w':w,'h':h,'ox':ox,'oy':oy,'lo':lo,'hi':hi,'flat':1},open(n+'.json','w'));print(n[-15:],w,h,'덮인 넓이',round(float((A>.2).mean()),2),'가장자리',round(float(max(A[0].max(),A[-1].max(),A[:,0].max(),A[:,-1].max())),2))

# R-05 바닥 깔개: 선로, 노란 안내줄, 조명 웅덩이 둘레 금줄, 그을음, 금 간 바닥, 낭떠러지, 징검다리 발판, 빛 카펫
from decals_rf import *
import cv2
def _grid(W,H): w,h=int(W*K),int(H*K);y,x=np.mgrid[0:h,0:w].astype('f4')/K;return w,h,x,y
def rails(W=8,H=3.0,name='rails',rust=1.0,seed=2):
    """선로 한 토막(가로로 이어 붙인다): 자갈, 침목, 녹슨 레일 두 줄. 빛은 왼쪽 위에서"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);X2=np.minimum(x,W-x)
    # 자갈: 가장자리로 갈수록 드문드문
    B=np.zeros((h,w,3),'f4')+np.array((46,44,43));al=np.zeros((h,w),'f4');S=2;im=Image.new('RGBA',(w*S,h*S),(38,36,35,0));d=ImageDraw.Draw(im)
    for i in range(int(W*H*150)):
        cx,cy=r.uniform(0,W),r.uniform(.05,H-.05);e=min(cy,H-cy)/.42
        if r.rand()>e: continue
        q=r.uniform(.022,.052);c=int(r.uniform(62,112));a=r.uniform(0,3.14);P=[((cx+q*r.uniform(.7,1.1)*math.cos(t+a))*K*S,(cy+q*r.uniform(.6,1.0)*math.sin(t+a))*K*S) for t in(0,1.2,2.4,3.6,4.9)]
        for ox in(0,-W,W):
            Q=[(p[0]+ox*K*S,p[1]) for p in P];d.polygon([(p[0]+.012*K*S,p[1]+.016*K*S) for p in Q],fill=(22,21,21,255));d.polygon(Q,fill=(c,c-3,c-8,255))
    o=np.asarray(im.resize((w,h),1)).astype('f4');ga=o[...,3]/255;ed=np.clip(np.minimum(y,H-y)/.55,0,1);al=np.maximum(ga*.95,ed*.90);rgb=np.where(ga[...,None]>.02,o[...,:3],B)*(.72+.28*ed[...,None])
    n=noise(w,h,20,seed+1)
    for i in range(int(W/.72)+1):
        c=(i+.5)*W/round(W/.72);u=np.abs(x-c);m=np.clip((.125-u)/.018,0,1)*np.clip((y-.42)/.03,0,1)*np.clip((H-.42-y)/.03,0,1);sh=np.clip(1-np.abs(x-c-.15)/.09,0,1)*np.clip((y-.44)/.05,0,1)*np.clip((H-.36-y)/.05,0,1)
        rgb*=1-.55*sh[...,None]*(1-m[...,None]);t=(62+10*np.sin(y*3+i)+22*(n-.5)+7*np.sin((x-c)*90+4*n));col=np.stack([t,t*.86,t*.74],-1);rgb=rgb*(1-m[...,None])+col*m[...,None];al=np.maximum(al,m)
    for yy in(.86,H-.86):
        v=y-yy;sh=np.clip(1-np.abs(v-.12)/.10,0,1);rgb*=1-.62*sh[...,None];b=np.clip((.085-np.abs(v))/.012,0,1);rgb=rgb*(1-b[...,None])+(np.array((74,48,37))*(.8+.45*n)[...,None])*b[...,None]
        q=np.clip((.036-np.abs(v+.012))/.010,0,1);wear=np.clip((n-.36)*4,0,1)*rust;rgb=rgb*(1-q[...,None])+((np.array((150,152,154))*(1-wear)[...,None]+np.array((112,74,54))*wear[...,None]))*q[...,None];al=np.maximum(al,b)
    save(rgb,al,name)
def tactile(W=8,H=.5,name='tactile',seed=3):
    """승강장 끝 노란 안내줄: 닳은 볼록점 판"""
    w,h,x,y=_grid(W,H);n=noise(w,h,18,seed);e=np.minimum(y-.03,H-.03-y);al=np.clip(e/.02,0,1);p=W/16;q=np.minimum(np.mod(x,p),p-np.mod(x,p));L=1-.45*np.clip(1-q/.018,0,1);a=p/4;u,v=np.mod(x,a)-a/2,np.mod(y-.03,(H-.06)/4)-(H-.06)/8;d=np.sqrt(u*u+v*v);L+=.28*np.clip((.036-np.sqrt((u+.012)**2+(v+.012)**2))/.02,0,1)-.30*np.clip((.044-np.sqrt((u-.016)**2+(v-.018)**2))/.02,0,1)*(d>.034)
    rgb=np.array((142,113,54))*L[...,None]*(.72+.5*n)[...,None];worn=np.clip((noise(w,h,40,seed+7)-.56)*5,0,1);save(rgb,al*(.92-.62*worn),name)
def scorch(W=5,H=4,name='scorch',seed=5):
    """그을음: 둘레가 흩어진 검은 얼룩"""
    w,h,x,y=_grid(W,H);n=noise(w,h,60,seed)*.6+noise(w,h,18,seed+1)*.4;r=np.sqrt(((x-W/2)/(W/2))**2+((y-H/2)/(H/2))**2);al=np.clip((1-r-.55*(1-n))*1.7,0,1)*.80;rgb=np.zeros((h,w,3),'f4')+np.array((15,13,13));save(rgb,al,name)
def cracks(W=6,H=5,name='cracks',seed=9):
    """바닥에 번진 금: 부딪친 자리에서 뻗는다. 몇 조각은 내려앉아 더 어둡다"""
    S=3;im=Image.new('L',(int(W*K*S),int(H*K*S)),0);hi=Image.new('L',im.size,0);d=ImageDraw.Draw(im);e=ImageDraw.Draw(hi);r=np.random.RandomState(seed);c0=(W*.48,H*.50)
    def go(x,y,a,l,wd,dep):
        P=[(x,y)];
        while l>0:
            s=r.uniform(.10,.24);a+=r.normal(0,.26);x+=s*math.cos(a);y+=s*math.sin(a)*.95;l-=s;P.append((x,y))
            if dep<2 and r.rand()<.24: go(x,y,a+r.choice((-1,1))*r.uniform(.5,1.1),l*.55,wd*.6,dep+1)
        n=len(P)
        for i in range(n-1): q=max(1,int(wd*(1-i/n)*K*S));d.line([tuple(v*K*S for v in P[i]),tuple(v*K*S for v in P[i+1])],fill=255,width=q);e.line([tuple((v+.020)*K*S for v in P[i]),tuple((v+.020)*K*S for v in P[i+1])],fill=255,width=max(1,q//2))
    for i in range(9): a=i*.698+r.uniform(-.2,.2);go(c0[0],c0[1],a,r.uniform(1.1,2.5),.050,0)
    g=lambda q:np.asarray(q.filter(ImageFilter.GaussianBlur(1.6)).resize((int(W*K),int(H*K)),1)).astype('f4')/255
    m,b=g(im),g(hi);w,h,x,y=_grid(W,H);f=np.clip(1-np.sqrt(((x-c0[0])/1.1)**2+((y-c0[1])/.9)**2),0,1)*.42*noise(w,h,30,4);rgb=np.zeros(m.shape+(3,),'f4')+np.array((14,13,13))+(np.clip(b-m,0,1)*150)[...,None];save(rgb,np.maximum(np.maximum(m*.88,np.clip(b-m,0,1)*.30),f),name)
def abyss(W=15,H=4.6,name='abyss',seed=21):
    """선로가 끊긴 시꺼먼 구멍: 각지게 부서진 콘크리트 가장자리, 안쪽으로 보이는 바닥판 두께와 휜 철근, 그 아래는 빛이 닿지 않는다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,60,seed)*.6+noise(w,h,20,seed+3)*.4
    u=np.abs(x-W/2)/(W/2-.80);v=np.abs(y-H/2)/(H/2-.74);d=1-(u**3.2+v**2.6)**(1/2.9)+(n-.5)*.34;d=np.where((np.minimum(x,W-x)<.30)|(np.minimum(y,H-y)<.26),-1,d)
    # 각진 조각: 보로노이 칸마다 안팎을 정한다
    P=np.stack([r.uniform(0,W,900),r.uniform(0,H,900)],1);seedm=np.ones((h,w),'u1');px=np.clip((P[:,0]*K).astype(int),0,w-1);py=np.clip((P[:,1]*K).astype(int),0,h-1);seedm[py,px]=0
    wx=np.clip(x+(noise(w,h,7,seed+8)-.5)*.10,0,W-.01);_,lab=cv2.distanceTransformWithLabels(seedm,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);L=lab.max()+1;s_=np.bincount(lab.ravel(),d.ravel(),L)/np.maximum(np.bincount(lab.ravel(),minlength=L),1);hole=(s_[lab]>.0).astype('u1')
    _c,lb,st_,_=cv2.connectedComponentsWithStats(hole,connectivity=4);hole=(lb==1+int(np.argmax(st_[1:,4]))).astype('u1');_c,lb,_,_=cv2.connectedComponentsWithStats(1-hole,connectivity=4);hole=((lb==0)|(lb!=lb[0,0])).astype('u1');hole[(lb==lb[0,0])]=0
    hs=np.clip((cv2.GaussianBlur(hole.astype('f4'),(0,0),1.1)-.35)/.30,0,1);hb=hs>.5
    # 깊이: 화면 아래로 d 만큼 내려간 안쪽 벽은 바닥 좌표로 (+a,+a) 자리에 보인다
    t=np.full((h,w),9.,'f4');side=np.zeros((h,w),'f4')
    for a in np.arange(1.5,-.001,-1/K):
        q=int(round(a*K));o=np.zeros((h,w),bool);o[q:,q:]=~hb[:h-q,:w-q] if q else ~hb;t[o]=a
    ny=np.zeros((h,w),bool);q=int(.10*K);ny[q:]=~hb[:h-q]
    gx=cv2.Sobel(cv2.GaussianBlur(hs,(0,0),5),cv2.CV_32F,1,0);gy=cv2.Sobel(cv2.GaussianBlur(hs,(0,0),5),cv2.CV_32F,0,1);k=np.clip(t*K,0,1.5*K).astype(int);Y,X=np.mgrid[0:h,0:w];sx=gx[np.clip(Y-k,0,h-1),np.clip(X-k,0,w-1)];sy=gy[np.clip(Y-k,0,h-1),np.clip(X-k,0,w-1)];north=np.clip(.5+(sy-np.abs(sx))*6,0,1)
    tone=(.70+.42*north)*(.80+.40*noise(w,h,6,seed+5));rgb=np.zeros((h,w,3),'f4')+np.array((5,5,7),'f4')
    def lay(a0,a1,c,soft=.02):
        nonlocal rgb
        m=(np.clip((t-a0)/soft,0,1)*np.clip((a1-t)/soft,0,1)*hs)[...,None];rgb=rgb*(1-m)+np.array(c,'f4')*tone[...,None]*m
    lay(-.05,.07,(112,109,104));lay(.07,.46,(70,68,65));lay(.44,.50,(34,33,33));lay(.50,.78,(30,29,30),.10);lay(.72,1.20,(15,15,17),.30)
    al=np.maximum(hs,0)
    # 바깥 테: 떨어져 나간 바닥 껍질과 그을음
    out=cv2.distanceTransform((~hb).astype('u1'),cv2.DIST_L2,5)/K;rim=np.clip(1-out/.16,0,1)*np.clip((noise(w,h,9,seed+9)-.30)/.25,0,1)*(1-hs);soot=np.clip(1-out/.55,0,1)**1.6*(1-hs)*.42*(.5+n);rgb=np.where((hs>0)[...,None],rgb,np.array((14,13,14),'f4'));rgb=rgb*(1-(rim*.8)[...,None])+np.array((92,89,85),'f4')*(rim*.8)[...,None];al=np.maximum(al,np.maximum(rim*.62,soot))
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('u1'),'RGBA').resize((w*2,h*2),Image.BICUBIC);dr=ImageDraw.Draw(im);k2=K*2
    # 휜 철근: 안쪽 단면(깊이 .26)에서 나와 처진다
    ed=[(X_,Y_) for X_ in range(int(.9*K),int((W-.9)*K),int(.62*K)) for Y_ in [next((yy for yy in range(h) if hb[yy,X_]),None)] if Y_]
    for i,(X_,Y_) in enumerate(ed):
        if r.rand()<.42: continue
        x0,y0=X_/K+.24,Y_/K+.24;l=r.uniform(.35,.85);b=r.uniform(-.25,.25);Q=[]
        for z in np.linspace(0,1,9): dz=.42*z*z*l;Q.append(((x0+b*z*z+dz)*k2,(y0+l*z+dz)*k2))
        dr.line([(p[0]+2,p[1]+5) for p in Q],fill=(4,4,5,210),width=int(.05*k2),joint='curve');dr.line(Q,fill=(74,54,44,255),width=int(.045*k2),joint='curve');dr.line([(p[0]-1,p[1]-1) for p in Q],fill=(118,92,76,255),width=max(1,int(.014*k2)),joint='curve')
    im=im.resize((w,h),Image.BOX);a_=np.asarray(im).astype('f4');save(a_[...,:3],a_[...,3]/255,name)
def footplates(W=8,H=2.6,n=8,name='footplates',seed=6):
    """끊어진 선로 위에 붓으로 놓은 징검다리: 넓은 붓으로 한 번씩 그은 물빛 발판. 붓털 결과 갈라진 끝"""
    w,h,x,y=_grid(W,H);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4');r=np.random.RandomState(seed);pal=((86,112,122),(104,120,104),(112,106,122),(80,102,124))
    for i in range(n):
        cx=.65+i*(W-1.3)/(n-1);cy=H/2+.50*math.sin(i*1.25+.4);a=r.uniform(-.35,.35);u=(x-cx)*math.cos(a)+(y-cy)*math.sin(a);v=-(x-cx)*math.sin(a)+(y-cy)*math.cos(a);B=cv2.GaussianBlur(r.rand(400).astype('f4').reshape(-1,1),(0,0),2.0).ravel();B=(B-B.min())/(B.max()-B.min());b=B[np.clip(((v+.5)*380).astype(int),0,399)]
        L=.36+.13*(b-.5);m=np.clip((L-np.abs(u))/.05,0,1)*np.clip((.215-np.abs(v)+.02*np.sin(u*9+i))/.022,0,1);dry=np.clip((np.abs(u)-.12)/.30,0,1)*np.clip((.52-b)*3.2,0,1);c=np.array(pal[i%4])*(1+.0*i);t=(.86+.36*b+.10*np.clip(1-np.abs(v+.13)/.05,0,1))
        g=np.clip(1-np.sqrt((u/.62)**2+(v/.42)**2),0,1)*.26*(1-m);rgb=rgb*(1-m[...,None])+(c*t[...,None])*m[...,None]+(np.array((30,42,50))*(1-m)[...,None])*(g>0)[...,None]*(al<.02)[...,None];al=np.maximum(al,np.maximum(m*(.92-.60*dry),g))
    save(rgb,al,name)
def runner(W=3.4,H=9,name='runner',seed=7):
    """승전식 길: 흰 융단, 금줄 두 가닥, 발자국 하나 없는 가운데와 올 풀린 끝"""
    w,h,x,y=_grid(W,H);n=noise(w,h,20,seed);e=np.minimum(x-.10,W-.10-x);b=np.minimum(y-.08-.05*np.sin(x*40)*(.4+n),H-.08-y-.05*np.sin(x*37)*(.4+n));al=np.clip(np.minimum(e,b)/.03,0,1);rgb=(np.array((176,170,158))*(.90+.20*n)[...,None])*(1+.03*np.sin(y*60)[...,None])
    for q,ww in((.26,.045),(.42,.018)): m=np.clip((ww-np.abs(e-q))/.012,0,1);rgb=rgb*(1-m[...,None])+np.array((158,116,48))*(.85+.3*n)[...,None]*m[...,None]
    rgb*=(1-.30*np.clip(1-e/.10,0,1))[...,None];save(rgb,al*.94,name)
def medals(W=4,H=3,name='medals',seed=8):
    """떨어진 금실 날짜와 깨진 훈장"""
    S=3;k=K*S;im=Image.new('RGBA',(int(W*k),int(H*k)),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.RandomState(seed)
    for i in range(46):
        a=r.rand()*6.28;q=math.sqrt(r.rand());x,y=W/2+q*(W/2-.3)*math.cos(a),H/2+q*(H/2-.3)*math.sin(a);t=r.uniform(0,3.14);l=r.uniform(.05,.12);P=[(x,y),(x+l*math.cos(t),y+l*math.sin(t)),(x+l*math.cos(t)+.05*math.cos(t+1.4),y+l*math.sin(t)+.05*math.sin(t+1.4))]
        d.line([(p[0]*k+3,p[1]*k+4) for p in P],fill=(10,8,8,130),width=int(.022*k));d.line([(p[0]*k,p[1]*k) for p in P],fill=(188,138,52,255),width=int(.018*k),joint='curve')
    for x,y,q in((1.3,1.2,.10),(2.5,1.8,.11),(2.1,.9,.09),(1.6,2.1,.10),(3.0,1.1,.085)):
        d.ellipse(((x-q+.02)*k,(y-q*.9+.03)*k,(x+q+.02)*k,(y+q*.9+.03)*k),fill=(8,7,7,140));d.ellipse(((x-q)*k,(y-q*.9)*k,(x+q)*k,(y+q*.9)*k),fill=(172,122,44,255));d.ellipse(((x-q*.72)*k,(y-q*.65)*k,(x+q*.72)*k,(y+q*.65)*k),fill=(204,156,72,255));d.line([((x-q*.8)*k,(y+q*.2)*k),((x-.1*q)*k,(y-.1*q)*k),((x+q*.7)*k,(y-q*.5)*k)],fill=(40,28,14,255),width=int(.014*k))
    o=np.asarray(im.resize((int(W*K),int(H*K)),1)).astype('f4');save(o[...,:3],o[...,3]/255,name)
if __name__=='__main__':
    want=sys.argv[1:] or ['rails','tactile','scorch','cracks','abyss','footplates','runner','medals']
    for k in want: globals()[k]();print(k)

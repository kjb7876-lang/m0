"""봉합부인 그림 조각 마무리: 휘어진 원화 조각을 곧게 편 띠(목덧옷·소매·소맷부리·허리띠·리본), 꽃잎 둘레 다듬은 장미, 곧게 세운 잎, 직접 칠한 가위·바늘"""
import sys;sys.path[:0]=['/tmp/s85','/tmp/pup']
from cut85 import *
SRC=RGB
def curve(P,n):
    P=np.array(P,float);t=np.linspace(0,len(P)-1,n);i=np.clip(np.floor(t).astype(int),0,len(P)-2);f=(t-i)[:,None];g=lambda j:P[np.clip(j,0,len(P)-1)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);k=(i==0)[:,None];a=np.where(k,2*b-c,a);k=(i==len(P)-2)[:,None];d=np.where(k,2*c-b,d);return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-3*c+d-a)*f**3)
def warp(A,B,w,h,mid=None,src=None):
    """A: v=0 가장자리(u 0→1), B: v=1 가장자리. 두 곡선 사이를 곧은 네모로"""
    a,b=curve(A,w),curve(B,w);v=np.linspace(0,1,h)[:,None,None];q=a[None]*(1-v)+b[None]*v
    if mid is not None:m=curve(mid,w)[None]-(a+b)[None]/2;q=q+m*(4*v*(1-v))
    return cv2.remap(SRC if src is None else src,q[...,0].astype(np.float32),q[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def solid(n,c,m=None):T[n]=(np.clip(c,0,255).astype(np.float32),np.ones(c.shape[:2],np.float32) if m is None else m)
def flatten(c,k=.75,s=18):
    """큰 명암(그림자 한쪽)을 덜어 이어 붙여도 띠가 안 보이게"""
    l=c@LUM;b=gaussian_filter(l,s,mode='nearest');return c*(1+(l.mean()/np.maximum(b,1)-1)*k)[...,None]
# ---- 옷: 목덧옷 한 폭, 소매, 소맷부리, 몸판, 허리띠
c=warp([(600,484),(615,482),(640,480),(662,468)],[(593,556),(625,561),(672,552),(728,523)],150,92);T['capeS']=(c.astype(np.float32),np.ones(c.shape[:2],np.float32));l=c@LUM
m=np.ones(c.shape[:2],bool);m[78:]=(l[78:]>92)&((c[78:,:,0]-c[78:,:,1])<78);m=binary_fill_holes(m);m[:78]=True;m=np.logical_and.accumulate(m,0);h9=gaussian_filter(m.sum(0).astype(float),.9,mode='nearest');m=np.arange(92)[:,None]<np.minimum(h9,89)[None];T['capeS']=(bleed(c,binary_erosion(m,iterations=1)|(np.arange(92)[:,None]<76)).astype(np.float32),soft(m,.8))
c=warp([(664,556),(680,552),(700,545),(716,545)],[(724,702),(738,703),(754,699),(766,694)],96,176,None);a=curve([(666,556),(678,590),(685,625),(686,662),(698,690),(726,702)],176);b=curve([(716,545),(727,580),(744,612),(768,640),(774,665),(764,695)],176);u=np.linspace(0,1,96)[None,:,None];q=a[:,None]*(1-u)+b[:,None]*u;c=cv2.remap(SRC,q[...,0].astype(np.float32),q[...,1].astype(np.float32),cv2.INTER_CUBIC);solid('slv',flatten(c,.35,24))
c=warp([(441,579),(452,583),(464,586),(478,589)],[(424,601),(438,617),(454,624),(470,627)],72,50);solid('cuff',flatten(c,.45,14))
c=warp([(562,522),(575,524),(590,527)],[(578,570),(596,576),(620,580)],60,56);solid('bod',flatten(c,.5,14))
c=warp([(575,562),(600,574),(630,580),(658,574)],[(577,584),(600,600),(630,605),(658,597)],100,36);solid('sashS',flatten(c,.5,20))
# ---- 붉은 리본 띠: 원화 띠의 결과 색을 재어 길게 다시 칠함(끝은 비스듬히 자른 제비꼬리)
rs2=np.random.RandomState(5)
def ribbon(w,h,end='swallow',folds=4,dark=1.):
    k=4;W,H=w*k//2,h*k//2;x=np.linspace(-1,1,W)[None];y=np.linspace(0,1,H)[:,None];s=np.zeros((H,W))
    for i in range(folds):
        c0=rs2.uniform(-.8,.8);dr=rs2.uniform(-.35,.35);wd=rs2.uniform(.10,.26);am=rs2.uniform(.25,.6)*(1 if i%2 else -1);s+=am*np.exp(-((x-c0-dr*(y-.5)-.06*np.sin(y*9+i))/wd)**2)
    s+=gaussian_filter(rs2.normal(0,1,(H,W)),(26,2.2))*1.1;s=np.clip(.52+s*.42-.10*np.abs(x)**3,0,1);A=np.array([[62,12,24],[104,22,34],[146,38,44],[178,58,56],[206,92,80]],float);t=s*4;i=np.clip(t.astype(int),0,3);f=(t-i)[...,None];c=A[i]*(1-f)+A[i+1]*f
    c*=1+gaussian_filter(rs2.normal(0,1,(H,W)),(.7,.7))[...,None]*.05
    e=1-np.abs(x);px=e*W/2;c*=(1-.55*np.exp(-(px/2.2)**2))[...,None];c+=(22*np.exp(-((px-6)/2.)**2))[...,None]*np.array([1,.6,.55]);c*=(1-.30*np.exp(-((px-9.5)/1.4)**2))[...,None]
    m=np.ones((H,W))
    if end=='swallow':yy=(1-y)*H;cut=np.abs(x)*W*.38;m=(yy>W*.40-cut);d=(yy-(W*.40-cut));c*=(1-.6*np.exp(-(np.maximum(d,0)/3.)**2))[...,None]
    if end=='slant':yy=(1-y)*H;m=yy>(x+1)*W*.22;d=yy-(x+1)*W*.22;c*=(1-.6*np.exp(-(np.maximum(d,0)/3.)**2))[...,None]
    c=cv2.resize(np.clip(c*dark,0,255).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);m=cv2.resize(np.asarray(m,np.float32),(w,h),interpolation=cv2.INTER_AREA);return c,np.clip(m,0,1)
T['rbT']=ribbon(64,250,'slant',5);T['rbS']=ribbon(30,120,'swallow',2);T['rbL']=ribbon(96,48,None,3);T['rbI']=ribbon(48,48,None,2,.46);T['rbP']=ribbon(40,40,None,2)
# ---- 장미: 둥근 둘레를 살려 다듬고, 크림 장미에서 옅은 분홍을 하나 더
for n,o in dict(c9=6,c10=8,r1=3,r12=3,r7=3,r8=3,r11=3,r13=2).items():
    m=mask(n);y0,y1,x0,x1=box(m,5);m=m[y0:y1,x0:x1];cc_=RGB[y0:y1,x0:x1];m=pure(cc_,m,'pale' if n[0]=='c' else 'red',op=o);b=box(m,3);T[n]=(bleed(cc_,binary_erosion(m,iterations=2))[b[0]:b[1],b[2]:b[3]].astype(np.float32),soft(m[b[0]:b[1],b[2]:b[3]]))
c,m=T['c9'];l=(c@LUM)[...,None]/210;T['p9']=(np.clip(c*np.array([1.0,.74,.75])*(.90+.12*l),0,255).astype(np.float32),m)
# ---- 잎: 줄기가 위, 끝이 아래로 오게 곧게 세움 (꽃다발 확대 그림의 눈금에서 읽은 윤곽)
o_=lambda P:[(410+x/3,105+y/3) for x,y in P]
LF=dict(la=([(1090,622),(1102,566),(1150,541),(1210,536),(1280,533),(1262,560),(1245,600),(1215,630),(1170,652),(1125,655),(1097,640)],(1094,630),(1280,533)),
 lb=([(1172,700),(1184,668),(1215,650),(1255,656),(1285,681),(1308,725),(1325,790),(1280,784),(1230,792),(1192,770),(1174,735)],(1172,694),(1325,790)),
 lc=([(283,193),(330,172),(390,163),(440,176),(474,214),(490,248),(468,284),(420,284),(362,287),(332,250),(318,222)],(488,252),(283,193)),
 lf=([(778,1056),(790,1017),(840,1004),(890,1016),(925,1050),(931,1086),(915,1145),(870,1129),(820,1109),(792,1084)],(782,1024),(915,1145)),
 lh=([(155,928),(143,870),(160,816),(200,786),(236,791),(254,828),(230,870),(190,886)],(240,800),(155,928)),
 li=([(425,466),(460,491),(500,521),(509,560),(494,609),(442,609),(406,595),(393,560),(402,510)],(462,612),(425,466)),
 lk=([(1045,279),(1015,330),(1001,374),(950,399),(908,399),(882,369),(901,331),(940,301),(990,286)],(884,392),(1045,279)))
for n,(P,s0,s1) in LF.items():
    P,(a,b)=np.array(o_(P)),np.array(o_([s0,s1]));d=b-a;L=np.hypot(*d);an=math.atan2(d[0],d[1]);k=1.0;R=np.array([[math.cos(an),-math.sin(an)],[math.sin(an),math.cos(an)]]);Q=(P-a)@R.T;w=np.abs(Q[:,0]).max();W=int(2*w)+8;H=int(Q[:,1].max()-min(0,Q[:,1].min()))+8;o0=np.array([W/2,4-min(0,Q[:,1].min())])
    A=np.hstack([R,(o0-R@a)[:,None]]);c=cv2.warpAffine(SRC,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(m,[np.int32(curve(np.vstack([Q,Q[:1]])+o0,140)*4)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)/255.;g=(c[...,1]>c[...,0]*.80);K=binary_erosion(m>.5,iterations=2)&g;T[n]=(bleed(c,K).astype(np.float32),soft(m>.5,.7))
# ---- 금빛 손잡이·강철 날·바늘(직접 칠함), 숟가락은 원화
def ramp(s,A):A=np.array(A,float);t=np.clip(s,0,1)*(len(A)-1);i=np.clip(t.astype(int),0,len(A)-2);f=(t-i)[...,None];return A[i]*(1-f)+A[i+1]*f
GOLD=[[58,34,20],[112,70,30],[176,126,54],[222,178,92],[250,226,160]];STEEL=[[44,40,48],[96,92,102],[158,154,162],[214,210,212],[246,244,242]]
h,w=64,256;x=np.linspace(0,1,w)[None];y=np.linspace(0,1,h)[:,None];n9=gaussian_filter(rs2.normal(0,1,(h,w)),(1.2,5));n9/=n9.std()
solid('gold',ramp(.50+.34*np.cos((y-.30)*2*np.pi)+.05*n9+.05*np.sin(x*60),GOLD))
h,w=72,360;x=np.linspace(0,1,w)[None];y=np.linspace(0,1,h)[:,None];n9=gaussian_filter(rs2.normal(0,1,(h,w)),(.8,9));n9/=n9.std();s=np.where(y<.36,.80-.25*y/.36,.44+.28*(y-.36)/.64)+.045*n9;c=ramp(s,STEEL);r9=np.clip((.17-x)/.17,0,1)*np.clip(gaussian_filter(rs2.normal(0,1,(h,w)),4)*9+.4,0,1);c=c*(1-.55*r9[...,None])+np.array([118,40,34])*.55*r9[...,None]
c*=(1-.62*np.exp(-(((1-y)*h)/2.6)**2))[...,None];c*=(1-.35*np.exp(-(((y-.36)*h)/1.3)**2))[...,None];c+=(34*np.exp(-(((y-.40)*h)/1.8)**2))[...,None];solid('blade',c)
h,w=24,220;y=np.linspace(0,1,h)[:,None];x=np.linspace(0,1,w)[None];solid('ndl',ramp(.55+.40*np.cos((y-.32)*2*np.pi)+.03*np.sin(x*40),STEEL))
m=np.zeros((560,320),np.uint8);S4=lambda P:np.int32([((x-648)*8,(y-634)*8) for x,y in P]);cv2.ellipse(m,(int((666-648)*8),int((700-634)*8)),(13*8,17*8),0,0,360,255,-1);cv2.fillPoly(m,[S4([(655,634),(661,634),(664,652),(669,684),(664,687),(660,668)])],255);m=cv2.resize(m,(40,70),interpolation=cv2.INTER_AREA)/255.;c=RGB[634:704,648:688] if False else RGB[634:719,648:688];m=np.zeros((85*8,40*8),np.uint8);cv2.ellipse(m,(int((666-648)*8),int((700-634)*8)),(13*8,17*8),0,0,360,255,-1);cv2.fillPoly(m,[S4([(655,634),(661,634),(664,652),(669,684),(664,687),(660,668)])],255);m=cv2.resize(m,(40,85),interpolation=cv2.INTER_AREA)/255.;T['spn']=(bleed(c,binary_erosion(m>.5)).astype(np.float32),m.astype(np.float32))
# ---- 목 리본: 매듭과 늘어진 두 끝만
m=np.zeros(RGB.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32([(571,476),(580,463),(596,460),(604,460),(613,472),(617,488),(612,496),(606,494),(604,522),(589,522),(592,500),(580,516),(569,506),(580,488)])],1);y0,y1,x0,x1=box(m>0,3);mm=m[y0:y1,x0:x1]>0;c=RGB[y0:y1,x0:x1];mm=pure(c,mm,'red',op=1);T['nb']=(bleed(c,binary_erosion(mm)).astype(np.float32),soft(mm,.7))
# ---- 치마 밑단 천(무늬 없는 폭)과 속치마
def hemcloth(src,w=120,h=150,seam=None):
    c,m=T[src];y1,x0,x1=int(c.shape[0]*.40),int(c.shape[1]*.22),int(c.shape[1]*.78);q=c[int(c.shape[0]*.16):y1+20,x0:x1];q=cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC);x=np.linspace(0,1,w)[None];fold=.5+.5*np.sin(x*2*np.pi*3.3+.7+.5*np.sin(np.linspace(0,1,h)[:,None]*3));q=q*(.80+.30*fold)[...,None]
    yy=(h-1-np.arange(h))[:,None]
    if seam is not None:d=((np.arange(w)//5)%2==0)[None]&(np.abs(yy-12)<=1);q=np.where(d[...,None],np.array(seam,float),q)
    e=np.minimum(np.minimum(np.arange(w),w-1-np.arange(w))[None],yy);q=q*(1-.62*np.exp(-(e/1.5)**2))[...,None];return np.clip(q,0,255).astype(np.float32),np.ones((h,w),np.float32)
T['hR']=hemcloth('r8a',seam=(224,170,120));T['hO']=hemcloth('o3',seam=(214,168,120));T['hB']=hemcloth('g8');T['hC']=hemcloth('a8')
c,_=hemcloth('o7',160,120);solid('under',c*np.array([.62,.56,.60]))
if __name__=='__main__':
    from PIL import ImageDraw
    ns=[n for n in ('capeS slv cuff bod sashS rbT rbS rbL rbI rbP c9 c10 p9 r1 r12 r7 r8 r11 r13 b3 b4 b5 b6 la lb lc lf lh li lk gold blade ndl spn nb bowR bowL hR hO hB hC under str1 str2').split()];W=1500;x=y=sh=0;S=Image.new('RGB',(W,1300),(120,124,150));d=ImageDraw.Draw(S);k=1.5
    for n in ns:
        c,m=T[n];h,w=m.shape
        im=Image.fromarray(np.dstack([np.clip(c,0,255),np.clip(m,0,1)*255]).astype(np.uint8)).resize((int(w*k),int(h*k)),Image.LANCZOS);w,h=im.size
        if x+w+8>W:x=0;y+=sh+16;sh=0
        S.paste(im,(x+4,y+14),im);d.text((x+4,y+1),f'{n} {m.shape[1]}x{m.shape[0]}',fill=(255,255,0));x+=w+8;sh=max(sh,h)
    S=S.crop((0,0,W,y+sh+20));S.save('/tmp/s85/ref/tex.jpg',quality=90);print(S.size);pickle.dump(T,open('/tmp/s85/tex.pkl','wb'))

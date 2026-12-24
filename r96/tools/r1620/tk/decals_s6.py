# S-06 바닥 깔개: 검은 명령선 · 도약 고리 · 설계 홀로그램 · 시간의 금 · 대피 화살 · 탄피 · 끌린 자국 · 벙커 돗자리 · 현관 깔개 · 초록 밤빛 · 짐 끈 자국
from decals_s7 import *
from decals_s7 import _aa,_out,_rot,_grid,_trail
def cmdlines(W=11,H=8,name='cmdlines',seed=4):
    """바닥을 갉아 나가는 검은 명령선: 한 줄기에서 갈라져 가늘어지고, 가장자리에 식은 붉은 빛"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);S=[]
    def walk(x,y,a,w,n,dep):
        P=[(x,y)]
        for i in range(n):
            a+=r.uniform(-.34,.34);x+=.30*math.cos(a);y+=.30*math.sin(a)
            if not(.2<x<W-.2 and .2<y<H-.2): break
            P.append((x,y))
            if dep<3 and r.rand()<.20: walk(x,y,a+r.choice((-1,1))*r.uniform(.5,1.1),w*.62,int(n*.62),dep+1)
        S.append((P,w))
    for i in range(9): walk(W*.5,H*.46,i*.698+r.uniform(-.2,.2),.20,22,0)
    for col,q,dy in(((112,22,16,255),1.42,0),((12,10,14,255),1.0,0),((66,60,72,255),.20,-.03)):
        for P,w in S:
            n=len(P)
            for i in range(n-1): ww=max(.022,w*(1-.86*i/max(1,n)))*q;d.line([(P[i][0]*k,(P[i][1]+dy*w*4)*k),(P[i+1][0]*k,(P[i+1][1]+dy*w*4)*k)],fill=col,width=max(1,int(ww*k)));d.ellipse([(P[i][0]-ww/2)*k,(P[i][1]+dy*w*4-ww/2)*k,(P[i][0]+ww/2)*k,(P[i][1]+dy*w*4+ww/2)*k],fill=col)
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');save(a[...,:3]*(.8+.3*noise(w,h,24,seed))[...,None],a[...,3]/255*np.clip(1.15-np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))**4*.5,0,1)*.96,name)
def coilring(W=6,H=6,name='coilring',seed=6):
    """도착한 자리: 바닥에 눌어붙은 고리 셋과 눈금, 아직 식지 않은 가운데 고리"""
    w,h,x,y=_grid(W,H);cx=cy=W/2;q=np.hypot(x-cx,y-cy);a=np.arctan2(y-cy,x-cx);n=noise(w,h,16,seed);n2=noise(w,h,60,seed+1);al=np.zeros((h,w),'f4');rgb=np.zeros((h,w,3),'f4')+np.array((20,17,17))
    burn=np.clip(1-np.abs(q-1.9)/1.0,0,1)*(.35+.65*n)*.62;al=burn
    for R0,wd,c,s in((2.55,.13,(28,24,24),1),(1.78,.10,(214,96,34),.95),(1.10,.09,(30,26,26),1)):
        brk=np.clip((np.sin(a*7+R0*3)+np.sin(a*3+R0)+1.35)/.35,0,1);m=np.clip((wd-np.abs(q-R0))/.022,0,1)*brk*(.72+.28*n2)*s;hot=np.array(c,'f4')*(.72+.5*n)[...,None];rgb=rgb*(1-m[...,None])+hot*m[...,None];al=np.maximum(al,m)
        if c[0]>100: g=np.exp(-((q-R0)/.20)**2)*brk*.42;rgb+=g[...,None]*(1-m[...,None])*np.array((120,44,12));al=np.maximum(al,g)
    t=np.clip((.5-np.abs(((a/(2*math.pi)*36)%1)-.5)*3.2)/.12,0,1)*np.clip((.10-np.abs(q-2.18))/.02,0,1);rgb=rgb*(1-t[...,None])+np.array((36,31,30))*t[...,None];al=np.maximum(al,t*.95);save(np.clip(rgb,0,240),np.clip(al,0,.95),name)
def planrings(W=7.6,H=7.6,name='planrings',seed=2):
    """투사대에서 바닥으로 새어 나온 도약 발판의 설계 빛줄기"""
    im,d,k=_aa(W,H);c=W/2;C=(96,196,220,255);D=(52,118,140,255);ring=lambda R,wd,c_:d.ellipse([(c-R)*k,(c-R)*k,(c+R)*k,(c+R)*k],outline=c_,width=max(2,int(wd*k)))
    for R,wd,cc in((3.55,.045,C),(3.30,.018,D),(2.55,.030,C),(1.55,.030,C),(1.40,.014,D),(.62,.030,C)): ring(R,wd,cc)
    for i in range(72): a=i*math.pi/36;R0=3.38 if i%6 else 3.12;d.line([((c+R0*math.cos(a))*k,(c+R0*math.sin(a))*k),((c+3.55*math.cos(a))*k,(c+3.55*math.sin(a))*k)],fill=C if i%6==0 else D,width=max(2,int(.022*k)))
    for i in range(8):
        a=i*math.pi/4+.2;x,y=c+2.05*math.cos(a),c+2.05*math.sin(a);d.polygon([(p*k,q*k) for p,q in _rot(x,y,.52,.36,a)],outline=C,width=max(2,int(.028*k)));d.line([(x*k,y*k),((c+.62*math.cos(a))*k,(c+.62*math.sin(a))*k)],fill=D,width=max(2,int(.016*k)))
    for a in(.0,math.pi/2): d.line([((c-3.55*math.cos(a))*k,(c-3.55*math.sin(a))*k),((c+3.55*math.cos(a))*k,(c+3.55*math.sin(a))*k)],fill=D,width=max(2,int(.014*k)))
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');g=np.asarray(im.filter(ImageFilter.GaussianBlur(int(.07*k))).resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;m=a[...,3]/255;n=noise(w,h,40,seed);save(np.maximum(a[...,:3],np.array((60,150,178))*g[...,None]),np.clip(np.maximum(m*(.55+.40*n),g*.30),0,.92),name)
def timecrack(W=9,H=4,name='timecrack',seed=9):
    """시간이 갈라진 금: 창백한 푸른 금이 어긋난 조각을 잇는다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);S=[]
    def go(x,y,a,w,n):
        P=[(x,y)]
        for i in range(n):
            a2=a+r.uniform(-.75,.75);l=r.uniform(.30,.70);x+=l*math.cos(a2);y+=l*math.sin(a2)
            if not(.15<x<W-.15 and .15<y<H-.15): break
            P.append((x,y));(go(x,y,a+r.choice((-1,1))*r.uniform(.6,1.2),w*.6,n//2) if r.rand()<.40 and w>.03 else None)
        S.append((P,w))
    go(W*.5,H*.5,.12,.10,14);go(W*.5,H*.5,math.pi+.12,.10,14)
    for c,q in(((8,9,12,255),1.7),((74,116,130,255),.52),((8,9,12,255),.30)):
        for P,w in S:
            for i in range(len(P)-1): d.line([(p*k,q_*k) for p,q_ in P[i:i+2]],fill=c,width=max(1,int(w*q*(1-.75*i/len(P))*k)))
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');save(a[...,:3],a[...,3]/255*.95,name)
def evacarrow(W=6,H=1.3,name='evacarrow',seed=3):
    """대피로 화살: 반쯤 닳은 붉은 화살 셋과 글자"""
    im,d,k=_aa(W,H);c=(150,52,40,255);f=ImageFont.truetype(FONT,int(.62*k));d.text((.12*k,.26*k),'제3',font=f,fill=(168,150,112,255))
    for i in range(3): x=1.75+i*1.42;d.polygon([(p*k,q*k) for p,q in((x,.48),(x+.72,.48),(x+.72,.22),(x+1.18,.65),(x+.72,1.08),(x+.72,.82),(x,.82))],fill=c)
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,18,seed);n2=noise(w,h,70,seed+1);save(a[...,:3]*(.82+.3*n2)[...,None],a[...,3]/255*np.clip((n*.6+n2*.4-.28)/.16,.12,.90),name)
def casings(W=2.6,H=1.9,name='casings',seed=5):
    """한 방 앞에만 쏟아진 탄피"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);q=[]
    for i in range(30):
        for _ in range(40):
            x,y=W/2+r.normal(0,.46),H/2+r.normal(0,.32)
            if .15<x<W-.15 and .15<y<H-.15 and all(math.hypot(x-a,y-b)>.15 for a,b in q): break
        else: continue
        q.append((x,y));a=r.uniform(0,3.14);l=.155;P=lambda dx,dy,L,w_:[(p*k,s*k) for p,s in _rot(x+dx,y+dy,L,w_,a)];d.polygon(P(.022,.028,l,.055),fill=(6,6,7,150));d.polygon(P(0,0,l,.052),fill=(150,104,42,255));d.polygon(P(-.012*math.sin(a),-.012*abs(math.cos(a)),l*.9,.014),fill=(226,184,104,255));e=(x+l*.5*math.cos(a),y+l*.5*math.sin(a));d.ellipse([(e[0]-.026)*k,(e[1]-.026)*k,(e[0]+.026)*k,(e[1]+.026)*k],fill=(38,26,14,255))
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');save(a[...,:3],a[...,3]/255,name)
def dragmark(W=7,H=1.8,name='dragmark',seed=7,c=(24,24,27),rows=((.45,.16),(1.35,.16))):
    """무거운 것을 끌고 간 두 줄: 끝에서 가늘어진다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,20,seed);n2=noise(w,h,90,seed+2);m=np.zeros((h,w),'f4')
    for y0,wd in rows: yy=y0+.10*np.sin(x*.9+y0)+.03*np.sin(x*2.3);m=np.maximum(m,np.clip((wd*(.55+.45*np.sin(np.clip(x/W,0,1)*math.pi))-np.abs(y-yy))/.05,0,1)*np.clip((.40+.6*n+.5*np.sin(y*120+3*n)*.25+.2*n2-.36)/.3,0,1))
    e=np.clip(x/.8,0,1)*np.clip((W-x)/1.1,0,1);save(np.zeros((h,w,3),'f4')+np.array(c,'f4')*(.8+.4*n)[...,None],m*e*.72,name)
def reedmat(W=3.6,H=2.8,name='reedmat',seed=8):
    """왕골 돗자리: 가로 결과 붉은 테, 한 귀퉁이가 닳았다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,14,seed);b=.5+.5*np.sin(y*2*math.pi/.075);v=.5+.5*np.sin(x*2*math.pi/.30+math.pi*(np.floor(y/.15)%2));rgb=np.array((146,118,70),'f4')*(.66+.26*b+.16*v+.14*n)[...,None];e=np.minimum(np.minimum(x,W-x),np.minimum(y,H-y));t=(e<.17);rgb=np.where(t[...,None],np.array((112,38,30),'f4')*(.78+.24*b+.2*n)[...,None],rgb);l=np.clip(1-np.abs(e-.18)/.016,0,1);rgb*=(1-.5*l)[...,None];g=((np.abs(x-W/2)%(.62))<.03)&(e>.3);rgb=np.where(g[...,None],rgb*.62,rgb);save(rgb*np.clip(.55+e/.10*.45,.55,1)[...,None],np.clip(e/.025,0,1)*.98,name)
def shoemat(W=1.7,H=1.05,name='shoemat',seed=3):
    """원룸 현관 깔개: 낡은 남색 발판"""
    w,h,x,y=_grid(W,H);n=noise(w,h,60,seed);n2=noise(w,h,8,seed);e=np.minimum(np.minimum(x,W-x),np.minimum(y,H-y));rib=.5+.5*np.sin(x*2*math.pi/.055);rgb=np.array((54,66,92),'f4')*(.62+.24*rib+.24*n+.18*n2)[...,None];rgb=np.where((np.abs(e-.10)<.018)[...,None],np.array((140,132,110),'f4')*(.8+.3*n)[...,None],rgb);save(rgb,np.clip(e/.02,0,1)*.97,name)
def auroraveil(W=14,H=7,name='auroraveil',seed=5):
    """눈 위에 드리운 초록 밤빛: 길게 접힌 장막의 그림자"""
    w,h,x,y=_grid(W,H);n=noise(w,h,260,seed);v=y-H/2-.55*np.sin(x*.50+.6)-.28*np.sin(x*1.1+2);m=np.exp(-(v/1.05)**2)*(.55+.45*np.sin(x*2.3+9*n)**2)+.55*np.exp(-((v+1.5)/.45)**2);e=np.clip(x/2.6,0,1)*np.clip((W-x)/2.6,0,1)*np.clip(y/1.3,0,1)*np.clip((H-y)/1.3,0,1);e=e*e*(3-2*e);save(np.zeros((h,w,3),'f4')+np.array((74,214,156),'f4'),np.clip(m,0,1)*e*.30,name)
def snowdrag(W=8,H=2.2,name='snowdrag',seed=11):
    """눈밭을 기어온 자국: 가운데 눌린 골과 양옆 팔꿈치 자국. 이어 붙일 수 있다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,18,seed);c=H/2+.10*np.sin(2*math.pi*x/W);v=y-c;tr=np.clip((.36-np.abs(v))/.16,0,1);p=x%1.0;el=np.zeros_like(x)
    for s,o in((-1,.25),(1,.75)): el=np.maximum(el,np.clip(1-np.hypot((p-o)/.20,(v-s*.62)/.13),0,1)**.6)
    m=np.maximum(tr,el);dy=np.gradient(m,axis=0)*9;lit=np.clip(-dy,0,1)*.6;sh=np.clip(dy,0,1);rgb=np.array((70,96,102),'f4')*(.85+.3*n)[...,None]+lit[...,None]*np.array((110,124,126));save(np.clip(rgb,0,240),np.clip(m*.46+lit*.35+sh*.25,0,.86),name)
ALL=[cmdlines,coilring,planrings,timecrack,evacarrow,casings,dragmark,reedmat,shoemat,auroraveil,snowdrag]
if __name__=='__main__':
    want=sys.argv[1:]
    for f in ALL:
        if not want or f.__name__ in want: f()

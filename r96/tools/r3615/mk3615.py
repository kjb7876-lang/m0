# R3615 새 3D 소품 자료 만들기: python mk3615.py OUT_DIR 자료이름 지역…  → client-source/props-3d-r3615-<이름>.js + assets/r3615/<지역>.webp·<지역>-cast.webp
import sys,json,os,cv2,numpy as np
sys.path.insert(0,'/tmp/w/bl');from pack import bleed;from PIL import Image
O,name,zones=sys.argv[1],sys.argv[2],sys.argv[3:]
R='/home/user/m0/r96';AD=f'{R}/runtime-text/assets/r3615';os.makedirs(AD,exist_ok=True)
LIFT={'y_clock':.72,'k_tree':.78,'x_loop':.80,'d_shade':.74,'d_shadeb':.74}   # 심사에서 어둡다고 짚은 물건
P=json.load(open('/tmp/packs.json'));SEAT=json.load(open('/tmp/seats.json'));XTRA=json.load(open('/tmp/extra.json'));POST=json.load(open('/tmp/w/post.json')) if os.path.exists('/tmp/w/post.json') else {}
def fade(im,part):
    h=im.shape[0];n=int(h*part);r=np.clip(np.arange(h)/max(1,n),0,1);r=r*r*(3-2*r);o=im.copy();o[...,3]=(o[...,3]*r[:,None]).astype(np.uint8);return o
def load(tag,k):
    m=json.load(open(f'{O}/{tag}.json'));im=cv2.imread(f'{O}/{tag}.png',-1);n=tag.rstrip('~');g=GROW.get(n,1);s=k*g/m['k'];h,w=im.shape[:2];W,H=max(1,round(w*s)),max(1,round(h*s))
    a=im.astype(np.float32);al=a[...,3:]/255;p=np.dstack([a[...,:3]*al,a[...,3:]]);r=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA) if (W,H)!=(w,h) else p;ra=r[...,3:]/255;c=np.where(ra>1/255,r[...,:3]/np.maximum(ra,1/255),0);o=np.dstack([np.clip(c,0,255),r[...,3:]]).astype(np.uint8);o[o[...,3]<10]=0
    if n in POST:o=fade(o,POST[n])
    # 떠 있는 부스러기(전체의 1.2% 아래 조각)는 걷는다: 화면에서는 점 찌꺼기로만 보인다
    nn,lb,stt,_=cv2.connectedComponentsWithStats((o[...,3]>60).astype(np.uint8),connectivity=8);tt=stt[1:,4].sum() if nn>1 else 0;small=[i for i in range(1,nn) if stt[i,4]<.013*tt]
    if small:
        mk=np.isin(lb,small).astype(np.uint8);mk=cv2.dilate(mk,np.ones((5,5),np.uint8));big=((lb>0)&~np.isin(lb,small)).astype(np.uint8);mk&=~cv2.dilate(big,np.ones((3,3),np.uint8))&1;o[mk>0]=0
    # 가는 가지가 끊겨 점으로 남는 것: 화면 크기로 줄여 봐도 떨어져 있는 조각을 걷는다
    q=max(1,max(W,H)//110);cw,ch=max(1,W//q),max(1,H//q);co=np.array(Image.fromarray(o[...,3]).resize((cw,ch),Image.BOX));nn,lb,stt,_=cv2.connectedComponentsWithStats((co>90).astype(np.uint8),connectivity=8);tt=stt[1:,4].sum() if nn>1 else 0;sm=[i for i in range(1,nn) if stt[i,4]<.013*tt]
    if sm:
        mk=cv2.resize(cv2.dilate(np.isin(lb,sm).astype(np.uint8),np.ones((3,3),np.uint8)),(W,H),interpolation=cv2.INTER_NEAREST);bg=cv2.resize(((lb>0)&~np.isin(lb,sm)).astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST);o[(mk>0)&(bg==0)]=0
    return bleed(o),m['ox']*W/w,m['oy']*H/h
GROW=json.load(open('/tmp/w/grow.json'))
def shelf(it,pad,maxw=2048):
    """윤곽선 채우기: 폭과 줄 세우는 차례를 여럿 해 보고 가장 작은 판을 고른다"""
    area=sum((t[1].shape[0]+pad)*(t[1].shape[1]+pad) for t in it);w0=max(t[1].shape[1] for t in it)+pad;s0=np.sqrt(area);W={int(np.ceil(max(w0,s0*f)/4)*4) for f in np.arange(.62,1.55,.03)};best=None
    for w in sorted(W):
        if w>maxw:continue
        for o in(lambda t:(-t[1].shape[0],-t[1].shape[1],t[0]),lambda t:(-t[1].shape[1],-t[1].shape[0],t[0]),lambda t:(-max(t[1].shape[:2]),t[0]),lambda t:(-t[1].shape[0]*t[1].shape[1],t[0])):
            r=fill(sorted(it,key=o),pad,w)
            if r and r[2]<=maxw and(best is None or r[1]*r[2]<best[1]*best[2]):best=r
    return best
def fill(it,pad,W):
    sky=[(0,0,W)];pos={}
    for key,im in it:
        h,w=im.shape[0]+pad,im.shape[1]+pad;best=None
        for i,(x,y,_) in enumerate(sky):
            if x+w>W:continue
            yy=0;j=i;rem=w
            while rem>0 and j<len(sky):yy=max(yy,sky[j][1]);rem-=sky[j][2];j+=1
            if rem>0:continue
            if best is None or yy+h<best[0]:best=(yy+h,x,yy)
        if best is None:return None
        b,x,y=best;pos[key]=(x,y);ns=[]
        for sx,sy,sw in sky:
            if sx+sw<=x or sx>=x+w:ns.append((sx,sy,sw));continue
            if sx<x:ns.append((sx,sy,x-sx))
            if sx+sw>x+w:ns.append((x+w,sy,sx+sw-x-w))
        ns.append((x,b,w));ns.sort();sky=[]
        for s in ns:
            if sky and sky[-1][1]==s[1] and sky[-1][0]+sky[-1][2]==s[0]:sky[-1]=(sky[-1][0],s[1],sky[-1][2]+s[2])
            else:sky.append(s)
    H=max(pos[k][1]+im.shape[0] for k,im in it)+pad;return pos,W,int(np.ceil(H/4)*4)
KEEP={'a_shoe'};CS=.8;D={};tot=0
def usage(pk,z,uses):
    zn=pk['zone'][z]
    for i,q in enumerate([*(zn.get('props') or []),*XTRA.get(z,[])]):
        o=q[3] if len(q)>3 and q[3] else {};fl=bool(o.get('flip'));st=SEAT.get(z,{}).get(str(i))
        if st and len(st)>2:fl=bool(st[2])
        uses.setdefault(q[0],set())
        if st!=0:uses[q[0]].add((fl,bool(o.get('up'))))
    for k in [*(zn.get('skin') or []),zn.get('mark')]:
        if k:uses.setdefault(k,set()).add((False,False))
    for v in (zn.get('swap') or {}).values():
        v=v if isinstance(v,list) else [v];uses.setdefault(v[0],set()).add((bool(len(v)>1 and v[1] and v[1].get('flip')),False))
done=set()
for z0 in zones:
    pk=next(p for p in P if z0 in p['zone']);z=z0;u0={};usage(pk,z0,u0);A_={k.split('/')[0] for k in u0}
    assert len(A_)==1,(z0,A_);an=A_.pop()
    if an in done:continue
    done.add(an);uses={}
    for q in P:
        for y in q['zone']:usage(q,y,uses)
    old=pk['atlas'][an];keys=[k for k in pk['art'] if k.startswith(an+'/')];it=[];cs=[];art={};keep=[];src=None
    for k in keys:
        n=k.split('/')[1];a=pk['art'][k];u=uses.get(k,set())
        if a[9] or n in KEEP or not os.path.exists(f'{O}/{n}.png'):   # 움직이는 것·아직 새로 굽지 않은 것은 옛 그림을 그대로 옮긴다
            if src is None:src=cv2.imread(f'{R}/runtime-text/{old[0]}',-1)
            w=a[3]*(a[9][0] if a[9] else 1);it.append([k,src[a[2]:a[2]+a[4],a[1]:a[1]+w].copy()]);art[k]=[a[3],a[5],a[6]];keep.append(n);continue
        im,ox,oy=load(n,2);it.append([k,im]);art[k]=[im.shape[1],round(ox,1),round(oy,1)]
        if any(f for f,_ in u):im,ox,oy=load(n+'~',2);it.append([k+'~',im]);art[k+'~']=[im.shape[1],round(ox,1),round(oy,1)]
        for q,g_ in it:
            if q.rstrip('~')==k and not a[7] and abs(g_.shape[0]-a[4]+a[6]-art[q][2])<1:art[q][2]=round(g_.shape[0]-a[4]+a[6],1)   # 벽에 건 것: 앞뒤 가림 기준이 그림 아래쪽 길이에서 나오므로 옛 값에 맞춘다
        for m in('','~'):
            c=f'{O}/{n}{m}.cast'
            if (m and k+'~' not in art) or not os.path.exists(c+'.png') or not a[7]:continue
            g=GROW.get(n,1);b_=[round(v*g,3) for v in json.load(open(c+'.json'))];ca=cv2.imread(c+'.png',0);ca=cv2.resize(ca,None,fx=CS,fy=CS,interpolation=cv2.INTER_AREA);ca=np.clip(ca.astype(np.float32)*(1.5 if (ca>70).mean()<.05 else 1),0,255).astype(np.uint8);cs.append([k+m,ca,b_])
    # 밝기: 새 재질은 어두운 데가 깊어 지역 전체가 어두워 보인다 → 옛 판 평균의 92% 까지만 감마로 들어 올린다(더 어둡게는 안 만든다)
    lum=lambda b:(b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]))[b[...,3]>200]
    if src is None:src=cv2.imread(f'{R}/runtime-text/{old[0]}',-1)
    want=.92*lum(src).mean();nw=np.concatenate([lum(im) for k,im in it if k.split('/')[1] not in keep] or [np.zeros(1)]);gm=1.
    while gm>.68 and (255*(nw/255)**gm).mean()<want:gm-=.02
    if gm<1:
        for t in it:
            if t[0].split('/')[1] in keep:continue
            b=t[1];l=np.maximum(1,b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]));g_=255*(l/255)**gm/l;t[1]=np.dstack([np.clip(b[...,:3]*g_[...,None],0,255).astype(np.uint8),b[...,3]])
    # 한 물건만 유난히 까맣게 뭉치면(어두운 10% 가 옛 그림의 반도 안 되면) 그 물건만 조금 더 들어 올린다
    dk=[]
    for t in it:
        n=t[0].split('/')[1].rstrip('~')
        if n in keep:continue
        if n in LIFT:b=t[1];L_=np.maximum(1,b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]));t[1]=np.dstack([np.clip(b[...,:3]*(255*(L_/255)**LIFT[n]/L_)[...,None],0,255).astype(np.uint8),b[...,3]])
        a=pk['art'][an+'/'+n];o=lum(src[a[2]:a[2]+a[4],a[1]:a[1]+a[3]]);l=lum(t[1])
        if len(o)<50 or len(l)<50:continue
        go=min(28,.5*np.percentile(o,10));p=max(1,np.percentile(l,10));g=1.
        while g>.80 and 255*(p/255)**g<go and (255*(l/255)**(g-.02)).mean()<1.25*o.mean():g-=.02
        if g<1:
            b=t[1];L_=np.maximum(1,b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]));t[1]=np.dstack([np.clip(b[...,:3]*(255*(L_/255)**g/L_)[...,None],0,255).astype(np.uint8),b[...,3]]);dk.append(f'{t[0].split("/")[1]}:{g:.2f}')
    # 희거나 밝은 물건(종이·천·시계판)이 빛을 등져 어두워지면 옛 밝기의 84% 까지 되돌린다(심사 권고: 글씨·바늘이 읽히게)
    up=[]
    for t in it:
        n=t[0].split('/')[1].rstrip('~')
        if n in keep:continue
        a=pk['art'][an+'/'+n];o=lum(src[a[2]:a[2]+a[4],a[1]:a[1]+a[3]]);l=lum(t[1])
        if len(o)<50 or len(l)<50 or o.mean()<100 or l.mean()>=.82*o.mean():continue
        g=1.
        while g>.45 and (255*(l/255)**g).mean()<.84*o.mean():g-=.01
        b=t[1];L_=np.maximum(1,b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]));t[1]=np.dstack([np.clip(b[...,:3]*(255*(L_/255)**g/L_)[...,None],0,255).astype(np.uint8),b[...,3]]);up.append(f'{t[0].split("/")[1]}:{g:.2f}')
    if up:print(an,'밝은 물건',' '.join(up))
    # 시계판·종이처럼 작은 흰 판: 가장 밝은 데가 옛 그림보다 많이 죽었으면 밝은 데만 올린다(바늘·글씨는 그대로 두어 더 잘 읽힌다)
    hi=[]
    for t in it:
        n=t[0].split('/')[1].rstrip('~')
        if n in keep:continue
        a=pk['art'][an+'/'+n];o=lum(src[a[2]:a[2]+a[4],a[1]:a[1]+a[3]]);l=lum(t[1])
        if len(o)<50 or len(l)<50:continue
        O9,N9=np.percentile(o,85),np.percentile(l,85)
        if O9<165 or N9>=.86*O9:continue
        s=min(.5,.92*O9/N9-1);b=t[1];L_=np.maximum(1,b[...,:3].astype(np.float32)@np.float32([.11,.59,.3]));lo=np.percentile(l,60);r=np.clip((L_-lo)/max(1,.85*N9-lo),0,1);r=r*r*(3-2*r);w_=(b[...,3]>0).astype(np.float32);r=cv2.GaussianBlur(r*w_,(0,0),2.2)/np.maximum(cv2.GaussianBlur(w_,(0,0),2.2),.01)   # 경계가 얼룩처럼 끊기지 않게 흐린다
        t[1]=np.dstack([np.clip(b[...,:3]*(1+s*r)[...,None],0,255).astype(np.uint8),b[...,3]]);hi.append(f'{t[0].split("/")[1]}:{s:.2f}')
    if hi:print(an,'흰 판',' '.join(hi))
    print(an,'감마',round(gm,2),'더 밝힘',' '.join(dk))
    pos,W,H=shelf(it,3);S=np.zeros((H,W,4),np.uint8);rows={}
    for k,im in it:x,y=pos[k];S[y:y+im.shape[0],x:x+im.shape[1]]=im;w,ox,oy=art[k];rows[k]=[x,y,w,im.shape[0],ox,oy]
    f=f'{AD}/{an}.webp';Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(f,quality=88,method=6,alpha_quality=100,exact=False);b0=os.path.getsize(f)
    cp,CW,CH=shelf([[k,c] for k,c,_ in cs],2) if cs else ({},4,4);C=np.zeros((CH,CW),np.uint8);cast={}
    for k,c,b in cs:x,y=cp[k];C[y:y+c.shape[0],x:x+c.shape[1]]=c;cast[k]=[x,y,c.shape[1],c.shape[0],*b]
    f=f'{AD}/{an}-cast.webp';Image.fromarray(np.dstack([np.zeros((CH,CW,3),np.uint8),C]),'RGBA').save(f,quality=60,method=6,alpha_quality=90,exact=True)
    D[an]={'atlas':[f'assets/r3615/{an}.webp',W,H,2],'cast':[f'assets/r3615/{an}-cast.webp',CW,CH],'art':{k.split('/')[1]:v for k,v in rows.items()},'shadow':{k.split('/')[1]:v for k,v in cast.items()},'keep':keep};tot+=b0
    print(z,an,W,H,'옛',old[1],old[2],'배',round(W*H/old[1]/old[2],2),b0//1024,'KB cast',CW,CH,os.path.getsize(f)//1024,'KB 옛그림',keep)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
L=[f'// R3615 새 3D 소품 자료 — {name} (자동 생성: r96/tools/r3615/mk3615.py). atlas=[그림,가로,세로,1px 당 그림 px], art=이름:[x,y,폭,높이,원점x,원점y] (이름~ = 뒤집어 놓을 때 쓰는, 모형째 뒤집어 구운 그림), shadow=이름:[x,y,폭,높이, 바닥 네모 x0,y0,x1,y1(칸)], keep=옛 그림 그대로인 것.','(window.__STORYWORLD_PROPS3D_DATA_R3615__||(window.__STORYWORLD_PROPS3D_DATA_R3615__=[])).push({']
for an,d in D.items():L+=[J(an)+':{atlas:'+J(d['atlas'])+',cast:'+J(d['cast'])+',keep:'+J(d['keep'])+',art:{']+[J(k)+':'+J(v)+',' for k,v in d['art'].items()]+['},shadow:{']+[J(k)+':'+J(v)+',' for k,v in d['shadow'].items()]+['}},']
L+=['});',''];open(f'{R}/client-source/props-3d-r3615-{name}.js','w').write('\n'.join(L));print('합',tot//1024,'KB')

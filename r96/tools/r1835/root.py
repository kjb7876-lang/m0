"""대수문장 06 — 원화 조각 인형(카드). 묶음: 1 S 윗몸(c0), 2 S·B 아랫몸, 3 W 걷는 아랫몸(ws0), 4 SR 낮은 아랫몸(as1), 5 SA 찌르는 온몸(as3), 6 F 윗몸, 7 F 아랫몸·팔·봉, 8 FA 내딛는 아랫몸·원근 봉(ad3), 9 B 등판, 10 BA 내딛는 아랫몸(au3), 11·12 밝아진 초승달(앞/뒤), 13·14 꺼진 초승달(앞/뒤)"""
from paths35 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time,json
from joints import V as JV,FAM,UP,UPC,HALF
t0=time.time()
if os.environ.get('FAST'):
    import glob;D={}
    for f in sorted(glob.glob(OUT9+'/cache/*.pkl'),key=os.path.getmtime):D[os.path.basename(f).rsplit('_',1)[0]]=f
    Q=[f'{n}_{v}' for v in ['S','W','SR','SA','F','FA','BA'] for n in PCS.table(v)]+['clk_B','head_B'];D={q:PCS.whole(q.rsplit('_',1)[0],pickle.load(open(D[q],'rb'))) for q in Q}
else:D=PCS.allp()
print('조각',len(D),round(time.time()-t0,1),'초')
class Thin(Card):
    KZ=.34      # 조각의 볼록함은 빛(결 방향)에만 다 쓰고, 실제 두께는 이만큼으로 눌러 층의 앞뒤가 분명하게
    def plate(s,n,v,slot,z,W,**k):
        i=len(s.M.P);super().plate(n,v,slot,z,W,**k)
        if len(s.M.P)==i:return
        P3=s.M.P[-1];w=s.M.W[-len(P3):];h=P3[:,2]-z;d=h*(1-s.KZ);m={b:s.mat(v,b) for b in {x for y in w for x in y}};L=np.array([0.,math.tan(EL)])
        for i,x in enumerate(w):
            A=np.zeros((2,2))
            for b,k_ in x.items():A+=k_*R2(m[b][0])
            P3[i,:2]-=np.linalg.solve(A,L*d[i])
        P3[:,2]-=d
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];at=Atlas(2048,2048,3);C=Thin(VW,at);B=C.bone;R=C.R
SLOT=dict(S=1,Sl=2,W=3,SR=4,SA=5,F=6,Fl=7,FA=8,B=9,BA=10,on=11,onB=12,off=13,offB=14)
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',moon='head',hornR='chest',hornL='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',wpn='chest',shR='hips',ftR='shR',shL='hips',ftL='shL')
def body(j):
    o={}
    if 'waist' in j:o.update(hips=(j['hip'],j['waist']),chest=(j['waist'],j['neck']))
    if 'top' in j:o['head']=(j['neck'],j['top'])
    for n in('moon','hornR','hornL','wpn'):
        if n in j:o[n]=j[n]
    for s in 'RL':
        if 'sh'+s in j:o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s])
        if 'gr'+s in j:o['hand'+s]=(j['wr'+s],j['gr'+s])
        if 'an'+s in j:o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],(j['an'+s][0],j['an'+s][1]+40))
    if 'hip' in j:o['sk']=(j['hip'],(j['hip'][0],j['hip'][1]+50))
    return o
b0=body(J)
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',*b0['sk'],'hips');CP=dict(sA='hornR',sB='hornL',cR='chest',cL='chest',cM='chest',pA='wpn',pB='wpn');CHAIN=['sA','sB','cR','cL','cM','k0','k1','k2','k3','k4','pA','pB']
for n in CHAIN:P_=VW['S'](J[n]);C.chain(n,J[n],CP.get(n,'sk'),lens=np.linalg.norm(np.diff(P_,axis=0),axis=1)*.9999)
for v,j in sorted(JV.items(),key=lambda q:q[0] not in('F','B')):      # 큰 보기부터: 나머지가 윗몸 자리를 빌려 간다
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j)
    if v in FAM and FAM[v]!=v and 'waist' not in j:   # 윗몸은 큰 보기의 것을 엉덩이에 맞춰 옮겨 온다
        f=FAM[v];dh=VW[v](j['hip'])-VW[f](JV[f]['hip'])
        for n in UP+['armR','foreR','handR','armL','foreL','handL','wpn']+[c for u in UPC for c in C.pc[u]]:
            if n in C.pt[f]:a,b=C.pt[f][n];C.pt[v][n]=(a+dh,b+dh)
    for n in CHAIN:
        if n in j:o[n]=j[n]
    C.paint(v,**{n:q for n,q in o.items()})
# ================= 그림 =================
SC=dict(S=1.,W=.80,SR=.80,SA=.90,F=.92,FA=.84,BA=.78,B=.86)
def scale(n):p,v=n.rsplit('_',1);return SC.get(v,1.)*(1. if v=='S' else 1.08 if p=='head' else 1.)
def lift(im,g=.86,top=1.45,fog=.018):
    """게임의 어두운 방에서 2D 그림의 그늘만큼은 남아 검은 덩어리로 뭉치지 않게 중간 어둠을 조금 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.04)/.08,0,1)*np.clip((.80-L)/.35,0,1);f=fog*np.clip(1-L/.25,0,1);o=im.copy();o[...,:3]=np.clip((c*k[...,None]+f[...,None]*np.array([1.05,.92,1.05],np.float32))*255+.5,0,255).astype(im.dtype);return o
def glow(p,g=1.42,w=np.array([22,4,30.]),sat=1.25):
    """밝아진 수정: 보랏빛이 짙은 자리만 골라 밝힌다"""
    q=dict(p);im=p['im'].copy();c=im[...,:3];b=cv2.GaussianBlur(c,(0,0),1.2);m=np.clip((np.minimum(b[...,0],b[...,2])-b[...,1]-8)/14,0,1);L=c.mean(-1,keepdims=True);im[...,:3]=np.clip((L+(c-L)*sat)*g+w,0,255);im[...,3]=im[...,3]*m;q['im']=im;return q
def halo(p,s=13,a=.62,pad=44):
    """초승달 둘레로 번지는 옅은 보랏빛: 초승달 모양을 흐려서 뜬다"""
    im=np.pad(p['im'],((pad,pad),(pad,pad),(0,0)));A=im[...,3]/255;g=cv2.GaussianBlur(A,(0,0),s)*1.5+cv2.GaussianBlur(A,(0,0),s*.4)*.5;g=np.clip(g,0,1)*a;o=np.zeros_like(im);o[...,:3]=np.array([196,138,240.]);o[...,3]=np.where(g>.02,40+g*215,0)*np.clip(g/.10,0,1);h=np.zeros(A.shape,np.float32);return dict(p,im=o.astype(np.float32),h=h,u=h.copy(),x0=p['x0']-pad,y0=p['y0']-pad)
def dim(p,g=.26):q=dict(p);im=p['im'].copy();c=im[...,:3];L=c.mean(-1,keepdims=True);im[...,:3]=(L+(c-L)*.35)*g+6;q['im']=im;return q
def graft(src,a,b,c,d,w=.86,tint=.80,rad=24):
    """먼 쪽 위팔: 가려져 있던 자리라 원화가 없으므로 앞 위팔의 쇠비늘을 거울로 옮겨 온다"""
    a,b,c,d=[np.array(q,np.float32) for q in(a,b,c,d)];us=(b-a)/np.linalg.norm(b-a);ud=(d-c)/np.linalg.norm(d-c);k=np.linalg.norm(b-a)/np.linalg.norm(d-c);ns=np.array([-us[1],us[0]]);nd=np.array([-ud[1],ud[0]]);x0,y0=np.floor(np.minimum(c,d)-rad-6).astype(int);x1,y1=np.ceil(np.maximum(c,d)+rad+6).astype(int);yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);al=(xx-c[0])*ud[0]+(yy-c[1])*ud[1];cr=((xx-c[0])*nd[0]+(yy-c[1])*nd[1])/w;mx=a[0]+us[0]*al*k-ns[0]*cr-src['x0'];my=a[1]+us[1]*al*k-ns[1]*cr-src['y0'];rm=lambda q:cv2.remap(q.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    A=rm(src['im'][...,3]);C_=rm(src['im'][...,:3]*src['im'][...,3:]/255)/np.maximum(A[...,None]/255,1e-3);return dict(src,im=np.dstack([np.clip(C_*tint,0,255),A]).astype(np.float32),h=rm(src['h']),u=rm(src['u']),x0=int(x0),y0=int(y0))
def trim(p,a,b,r):
    """팔 옆에 딸려 온 망토 부스러기를 지운다"""
    a,b=np.array(a,float),np.array(b,float);h,w=p['im'].shape[:2];yy,xx=np.mgrid[:h,:w];q=np.stack([xx+p['x0']-a[0],yy+p['y0']-a[1]],-1);u=b-a;L=np.linalg.norm(u);u=u/L;t=np.clip(q@u,0,L);d=np.linalg.norm(q-t[...,None]*u,axis=-1);im=p['im'].copy();im[...,3]=im[...,3]*np.clip((r+2-d)/4,0,1);return dict(p,im=im)
def clean_pole(p):
    """봉에 묻어 온 망토 부스러기: 수정 셋이 아닌 자리의 보랏빛은 쇠빛으로 되돌리고, 튀어나온 조각은 지운다"""
    im=p['im'].copy();h,w=im.shape[:2];X=np.arange(w)+p['x0'];Y=np.arange(h)+p['y0'];c=im[...,:3];L=c@np.array([.30,.59,.11],np.float32);jw=np.zeros(w,bool)
    for a,b in((314,344),(531,564),(748,781)):jw|=(X>=a)&(X<=b)
    pu=np.clip((np.minimum(c[...,0],c[...,2])-c[...,1]-10)/10,0,1)*(~jw)[None];g=np.minimum(L,70)[...,None]*np.array([.92,.84,.84],np.float32);im[...,:3]=c*(1-pu[...,None])+g*pu[...,None];bad=(X>=359)&(X<=376);im[np.ix_(Y>=580,bad)+(3,)]=0;return dict(p,im=im)
def largest(p):
    a=p['im'][...,3];_,L_,z,_=cv2.connectedComponentsWithStats((a>70).astype(np.uint8),connectivity=8);k=1+int(np.argmax(z[1:,cv2.CC_STAT_AREA]));m=cv2.dilate((L_==k).astype(np.uint8),np.ones((5,5),np.uint8));im=p['im'].copy();im[...,3]=a*m;return dict(p,im=im)
D['wpn_S']=clean_pole(D['wpn_S']);D['pdA_S']=largest(D['pdA_S']);D['pdB_S']=largest(D['pdB_S']);D['strA_S']=largest(D['strA_S']);D['strB_S']=largest(D['strB_S'])
JS_=JV['S'];D['armR_S']=trim(D['armR_S'],JS_['shR'],JS_['elR'],26);D['armL_S']=graft(D['armR_S'],JS_['shR'],JS_['elR'],JS_['shL'],JS_['elL'])
MB=D['moon_S'];D['moonon_S']=dict(MB,im=np.dstack([np.clip(MB['im'][...,:3]*1.42+np.array([48,26,54.]),0,255),MB['im'][...,3]]).astype(np.float32));D['moonoff_S']=dim(MB);D['halo_S']=halo(MB)
for s_ in 'AB':D[f'str{s_}on_S']=glow(D[f'str{s_}_S'])
D['wpnon_S']=glow(D['wpn_S'],1.5)
def slash():
    """봉 끝 수정이 지나간 자리: 수정과 날의 빛깔을 길게 끌고, 결마다 다른 길이로 갈라지게 한다"""
    q=D['wpn_S'];im=q['im'].astype(np.float32);y=int(571-q['y0']);x0,x1=int(725-q['x0']),int(832-q['x0']);H_,W_=200,64;rs=np.random.RandomState(5);c=im[y-9:y+10,x0:x1];w=c[...,3:]/255;P9=(c[...,:3]*w).sum(0)/np.maximum(w.sum(0),1.);P9=cv2.resize(P9[None],(W_,1),interpolation=cv2.INTER_AREA)[0];k=np.interp(np.arange(W_),np.linspace(0,W_-1,15),rs.rand(15));k2=np.interp(np.arange(W_),np.linspace(0,W_-1,31),rs.rand(31));v=np.linspace(0,1,H_)[:,None];e=np.sin(np.pi*np.linspace(.02,.98,W_))**.55;ln=.45+.55*(.6*k+.4*k2)
    m=e*np.clip((ln-v)/.30,0,1)*(.55+.45*k2);c=np.repeat(P9[None],H_,0);c=c*.55+np.array([150,112,186.])*.62;return np.clip(c,0,255),np.clip(m,0,1)
c_,m_=slash();at.put('slash',c_.astype(np.uint8),m_,lo=60)
if 'clk_B' in D:      # 등 위쪽의 깃 비늘은 몸보다 밝지 않게
    q=dict(D['clk_B']);im=q['im'].copy();Y=np.arange(im.shape[0])+q['y0'];im[...,:3]*=(.85+.15*np.clip((Y-430)/50.,0,1)).astype(np.float32)[:,None,None];q['im']=im;D['clk_B']=q
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot,**k):
    if f'{n}_{v}' in D:C.plate(f'{n}_{v}',v,SLOT[slot] if slot else 0,z,W,**{**dict(gs=20*JV[v]['PX']/380),**k})
SK=lambda *i:['sk']+[n for c in (i or range(5)) for n in C.pc[f'k{c}']]
def low(v,slot,far='L',Z={}):
    """아랫몸 한 벌: 치마(다섯 갈래) + 뒤로 물린 어두운 속겹 + 두 다리"""
    z=dict(skB=-.10,shinL=-.07,footL=-.065,shinR=.012,footR=.018,skirt=.045,knee=.035);z.update(Z);P('skirt',v,z['skirt'],SK(),slot,rel=5,p=3.2,eps=9,fz=.015,gs=17*JV[v]['PX']/380)
    C.plate(f'skirt_{v}',v,SLOT[slot],z['skB'],SK(),gs=34*JV[v]['PX']/380,rel=4,p=3,eps=12,tint=.40,off=(10,-16),name=f'skB_{v}')
    for s in 'RL':t=dict(tint=.80) if s==far else {};P('shin'+s,v,z['shin'+s],{'sh'+s:1.},slot,fz=.01,**t);P('foot'+s,v,z['foot'+s],{'ft'+s:1.},slot,**t)
    P('knee',v,z['knee'],{'shL':1.},slot)
TL=math.tan(EL);HANG={}
def hang(n,v,z,ch,slot,**k):
    """매달린 조각: 조각은 뼈 높이 그대로 두고, 앞으로 나온 만큼 올리는 몫은 나중에 사슬 뿌리에 준다"""
    i=len(C.M.P);P(n,v,z,C.pc[ch],slot,**k)
    if len(C.M.P)==i:return
    P3=C.M.P[-1];w=C.M.W[-len(P3):];m={b:C.mat(v,b) for b in {x for y in w for x in y}}
    for i,x in enumerate(w):
        A=np.zeros((2,2))
        for b,k_ in x.items():A+=k_*R2(m[b][0])
        P3[i,:2]-=np.linalg.solve(A,np.array([0.,z*TL]))
def string(slot,z,on=False):
    for s in 'AB':hang(f'str{s}{"on" if on else ""}','S',z,'s'+s,slot,p=16.,eps=1.2,gs=13)
string(0,.130);string('on',.133,True);string('onB',.133,True)
HW=dict(hornR=.55,hornL=.55)
def torso(v,slot,z=.075):P('torso',v,z,['hips','chest','hornR','hornL'],slot,rel=6,p=3.,eps=16,fz=.03,gs=17*JV[v]['PX']/380,rad=HW)
def pole(v,slot,z,src='S'):
    P('wpn',src,z,{'wpn':1.},slot,gs=26,tint=1.16)
    for s,o in(('A',26.5),('B',25)):hang('pd'+s,src,z-.006,'p'+s,slot,p=6.,eps=3.,gs=14,off=(o,0))
# ---- S 윗몸
def capes(v,slot,z,**k):
    for s in 'RL':P('cap'+s,v,z[s] if isinstance(z,dict) else z,['chest']+C.pc['c'+s],slot,rel=4,p=3.2,eps=10,fz=.012,rad=dict(chest=.5),**k)
torso('S','S');P('head','S',.062,{'head':1.},'S',gs=15);P('moon','S',.050,{'moon':1.},'S',gs=15);capes('S','S',dict(R=.030,L=-.055));pole('S','S',.190)
def arms(v,slot,z,only='RL',**k):
    for s in only:
        P('arm'+s,v,z['arm'+s],{'arm'+s:1.},slot,fz=.02,**k);P('fore'+s,v,z['fore'+s],{'fore'+s:1.},slot,fz=.01,**k);P('hand'+s,v,z['hand'+s],{'hand'+s:1.},slot,gs=14,**k)
ZA=dict(armR=.055,foreR=.165,handR=.210,armL=-.062,foreL=.150,handL=.204);arms('S','S',ZA)
low('S','Sl');low('W','W');low('SR','SR')
# ---- SA 온몸
torso('SA','SA');P('head','S',.062,{'head':1.},'SA',gs=15);P('moon','S',.050,{'moon':1.},'SA',gs=15);P('capR','SA',.058,['chest']+C.pc['cR'],'SA',rel=4,p=3.2,eps=10,fz=.012,rad=dict(chest=.5));pole('SA','SA',.140);arms('SA','SA',dict(armR=.150,foreR=.165,handR=.21),'R');low('SA','SA')
# ---- F
torso('F','F');capes('F','F',.030);ZH=JV['FH'];D['head_FH']=D['head_FA'];at.box['head_FH']=at.box['head_FA'];C.plate('head_FH','FH',SLOT['F'],.085,{'head':1.},gs=17);P('moon','S',.050,{'moon':1.},'F',gs=15)
low('F','Fl',far='');pole('F','Fl',.190)
ZF=dict(armR=.020,foreR=.165,handR=.210,armL=.020,foreL=.165,handL=.210)
def armsF(slot,hands='F'):
    for s in 'RL':P('arm'+s,'S',ZF['arm'+s],{'arm'+s:1.},slot,fz=.02);P('fore'+s,'F',ZF['fore'+s],{'fore'+s:1.},slot,fz=.01);P('hand'+s,hands,ZF['hand'+s],{'hand'+s:1.},slot,gs=14)
armsF('Fl');low('FA','FA',far='R',Z=dict(shinR=-.02,footR=-.015,shinL=.040,footL=.042,knee=.036));P('wpn','FA',.190,{'wpn':1.},'FA',gs=30);armsF('FA','FA')
# ---- B: 콘셉트의 등판
P('torso','S',.060,['hips','chest','hornR','hornL'],'B',rel=6,p=3.,eps=16,fz=.03,rad=HW);capes('S','B',.052);C.plate('clk_B','B',SLOT['B'],.095,['chest']+C.pc['cM'],gs=19,rel=4,p=3.2,eps=12,rad=dict(chest=.62));C.plate('head_B','B',SLOT['B'],.110,{'head':1.},gs=15);P('moon','S',.150,{'moon':1.},'B',gs=15,tint=.86);pole('S','B',-.165);arms('S','B',dict(armR=-.125,foreR=-.135,handR=-.150,armL=-.125,foreL=-.135,handL=-.150),tint=.84);low('BA','BA')
# ---- 초승달: 밝아짐 / 꺼짐
for s_,z in(('on',.040),('onB',.140)):P('halo','S',z,{'moon':1.},s_,gs=24)
P('moonon','S',.052,{'moon':1.},'on',gs=15);P('moonon','S',.153,{'moon':1.},'onB',gs=15);P('wpnon','S',.193,{'wpn':1.},'on',gs=26);P('wpnon','S',-.163,{'wpn':1.},'onB',gs=26);P('moonoff','S',.052,{'moon':1.},'off',gs=15);P('moonoff','S',.153,{'moon':1.},'offB',gs=15)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# 사슬 뿌리를 보기마다 제 깊이만큼 올린다. 드림추는 어느 보기에서나 봉의 같은 자리에 매단다
JP={n:[C.pt['S'][b] for b in C.pc[n]] for n in('pA','pB')}
for v in FAM:
    for n in('sA','sB','pA','pB'):
        if n[0]=='p':
            a,o=C.mat(v,'wpn');q0=JP[n][0][0];r0=o+R2(a)@(q0-R.J['wpn'][:2])
            for b,(x,y) in zip(C.pc[n],JP[n]):C.pt[v][b]=(r0+x-q0,r0+y-q0)
        e=np.array([0.,(.130 if n[0]=='s' else (-.165 if FAM[v]=='B' else .14 if v=='SA' else .19)-.006)*TL])
        for b in C.pc[n]:x,y=C.pt[v][b];C.pt[v][b]=(x+e,y+e)
ZT={}
for v in FAM:
    f=FAM[v];b=f=='B';ZT[v]=dict(hips=.06,chest=.06,head=.062 if f=='S' else .085 if f=='F' else .11,moon=.05 if not b else .15,hornR=.075 if not b else .06,hornL=.075 if not b else .06,wpn=-.165 if b else .14 if v=='SA' else .19,**{x+s:(-.13 if b else ZF[x+s] if f=='F' else ZA[x+s]) for x in('arm','fore','hand') for s in 'RL'})
# ================= 동작·정보·저장 =================
import boss_mo as MO
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.74,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    st=dict(w=6.6,c=2.6,g=0,wind=.10,gm=.5,max=34,up=1.,taper=1.,fl=.02);cp=dict(w=7.6,c=4.2,g=0,wind=.6,gm=.35,max=17,up=.7,taper=.93,fl=.02);sk=dict(w=9.4,c=4.8,g=0,wind=.6,gm=.28,max=16,up=.75,taper=.92,fl=.015);pd=dict(w=8.,c=2.4,g=0,wind=.08,gm=.5,max=70,up=1.,taper=1.,fl=.02)
    CH=[dict(b=C.pc[n],**(st if n[0]=='s' else pd if n[0]=='p' else cp if n[0]=='c' else sk)) for n in CHAIN];RS={v:C.rests(v,CH) for v in FAM}
    K=MO.K6Kin(C,JV,FAM,ZT);clips,meta=MO.all_clips(K,RS,CHAIN);print('동작',len(clips),round(time.time()-t0,1),'초')
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[5,6,7,8,9],k=.42,max=1.35,min=.55,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.18,14,.34),('head',-.24,16,.28),('hornR',.22,19,.16),('hornL',.20,18,.16))},
        card=dict(rest=RS,keep='^(hips|sk|sh|ft)',aim=.42,grow=['hips','wpn','moon'],wind=dict(idle=.6,walk=1.1,death=.12,burst=1.9)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'))
    ax=np.array(R.T['wpn'])-np.array(R.J['wpn']);ax=ax/np.linalg.norm(ax);uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)])
    X['blade']=dict(b='wpn',p=r4(-ax*.79),q=r4(ax*.79),window=.085,cap=.40,only=1,soft=dict(atk1=.35,atk2=.62,cast=.001,idle=.001,walk=.001,hit=.001,death=.001),head=[1.0,.92,1.08],tail=[.62,.50,.72],strands=[dict(uv=uv,v=[.80,1.0],w=[.80,1.0],len=1.,a=.85),dict(uv=uv,v=[.0,.20],w=[.80,1.0],len=1.,a=.75)])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')

"""초천사의 웃는 가면 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths98 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:
        PIC[v]=SG.art(v)
        if v=='K':      # 어깨 망토에 뚫린 검은 구멍 둘: 작은 화면에서 얼룩으로 보여 둘레 천으로 메운다
            a=np.clip(PIC[v],0,255).astype(np.uint8).copy();m=np.zeros(a.shape[:2],np.uint8)
            for q in ([(574,506),(606,506),(608,530),(594,545),(576,545)],[(584,533),(614,535),(613,549),(600,552),(587,550)]):cv2.fillPoly(m,[np.array(q,np.int32)],255)
            a[...,:3]=cv2.inpaint(a[...,:3].copy(),m,7,cv2.INPAINT_TELEA);PIC[v]=a.astype(PIC[v].dtype)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==(a.index(n) if n in a else 250)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def spot(w,g=2,o=3):w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,np.ones((o,o),np.uint8));return cv2.dilate(w,np.ones((3,3),np.uint8),iterations=g)>0
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]

import functools
_h=lambda P,x0,y0,q:[(x0+x*q,y0+y*q) for x,y in P]
UH=_h([(478,226),(430,292),(520,290),(620,355),(580,395),(580,488),(560,492),(400,499),(345,492),(312,420),(305,398),(270,407),(180,387),(160,402),(142,440),(157,515),(150,532),(110,475),(103,420),(140,375),(170,347),(170,312),(100,312),(76,350),(56,380),(40,438),(30,428),(33,350),(58,298),(100,278),(178,284),(150,236),(110,217),(40,217),(3,237),(8,203),(60,183),(115,176),(180,208),(225,220),(213,180),(193,146),(143,112),(138,96),(190,93),(237,118),(257,180),(277,214),(310,243),(350,258),(385,253),(420,233)],370,330,.262)
SW=dict(S=((806,498),(776,572)),SA=((842,598),(928,634)),FA=((986,572),(1034,518)),BA=((985,535),(1046,468)),K=((838,793),(898,818)))   # 손에 가려진 자루
SKB=dict(S=[(470,640),(640,620),(672,720),(655,830),(560,880),(440,870),(375,850),(370,790),(420,700)],F=[(450,620),(580,620),(610,720),(600,840),(545,902),(475,922),(405,892),(335,868),(332,790),(370,720)],FA=[(620,600),(760,600),(800,720),(790,860),(730,905),(650,905),(590,860),(540,800),(580,690)],
 FW=[(640,590),(760,590),(800,700),(830,850),(700,880),(560,870),(530,800),(600,700)],SA=[(600,620),(740,630),(770,760),(700,860),(600,880),(500,800),(540,700)],B=[(455,640),(590,640),(615,760),(610,850),(520,870),(400,860),(380,800),(430,720)],BA=[(620,600),(740,580),(790,720),(770,880),(600,880),(470,840),(520,760)],K=[(640,720),(790,720),(820,860),(780,920),(560,930),(440,900),(470,800),(560,780)])
UN={('S','uN'):[quad((440,400),(510,445),26,34)],('S','uF'):[[(640,330),(700,290),(740,300),(722,400),(660,430),(630,400)]],('S','dF'):[[(660,470),(800,475),(838,560),(800,600),(720,565),(660,540)]],('S','dN'):[quad((375,490),(440,520),30,34)],
 ('S','stC'):[[(533,625),(600,620),(612,700),(612,850),(570,880),(535,870),(528,740)]],('S','cape'):[quad((395,530),(420,640),30,40)],('S','stL'):[quad((508,610),(490,690),20,20)],('S','armR'):[quad((645,480),(690,540),34,34)],
 ('F','uN'):[quad((400,370),(450,410),26,32)],('F','dN'):[quad((380,465),(440,500),30,34)],('F','stL'):[quad((442,600),(425,690),18,20)],('F','cape'):[quad((395,520),(395,640),28,38)],('F','armR'):[quad((590,480),(625,540),32,34)],
 ('FA','uN'):[[(370,340),(530,350),(592,385),(575,415),(520,430),(450,436),(385,425)]],
 ('SA','lowR'):[quad((715,585),(792,662),30,30)],('SA','torso'):[[(640,480),(740,490),(760,600),(640,610)]],('SA','uF'):[[(790,430),(880,330),(905,340),(880,470),(810,480)]],('SA','dF'):[[(780,480),(860,500),(950,560),(960,612),(900,602),(810,545)]],('SA','uN'):[quad((590,410),(640,440),24,30)],('SA','dN'):[quad((550,500),(610,530),32,34)],('SA','stC'):[quad((685,640),(670,720),24,28)],
 ('FW','torso'):[[(600,400),(800,400),(790,560),(740,600),(660,600),(610,560)]],('FW','cape'):[[(480,660),(560,640),(560,760),(500,750)],[(920,680),(840,650),(840,760),(900,750)]],
 ('B','torso'):[[(440,400),(585,400),(568,560),(462,560)]],('B','stL'):[quad((455,470),(440,580),30,30)],('B','stR'):[quad((570,470),(585,580),26,28)],
 ('BA','torso'):[[(620,390),(760,390),(720,540),(620,540)]],('BA','armR'):[quad((790,455),(960,482),32,34)],('BA','cape'):[quad((655,580),(630,680),46,56)],('BA','lowL'):[quad((620,550),(520,610),34,32)],('BA','lowR'):[quad((750,560),(810,640),34,34)],('BA','skR'):[quad((800,640),(838,712),16,16)],
 ('K','uF'):[[(820,490),(890,400),(925,420),(880,505)]],('K','uN'):[quad((600,495),(650,520),24,30)],('K','dN'):[quad((540,555),(600,590),30,34)],('K','dF'):[quad((790,580),(860,580),30,34)],('K','stL'):[quad((655,740),(635,810),20,20)],('K','cape'):[quad((545,630),(560,720),28,34)]}
WR=dict(handR='armR',handL='armL',handLL='lowL',handLR='lowR')
OR=['halo','uF','dF','uN','dN','cape','skB','skR','lowR','handLR','stR','lowL','handLL','cen1','cen2','stC','stL','torso','armL','handL','armR','wpn','handR','uHL','head']
@functools.lru_cache(None)
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=[*SG.ALL[v]];T={};r=lambda x:x*k
    def put(n,L,**o):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    N9,D9=np.array(J['neck'],float),np.array(J['top'],float)
    v=='FW' and names.append('stC')
    for n in names:
        o=dict(under=list(UN.get((v,n),[])))
        if n in('uHR',) or (v=='F' and n in('uF','dF','wpn')) or (v in('FA','FW') and n=='uF') or (v in('S','SA') and n in('uF','dF')) or (v=='FA' and n=='wpn') or (v=='B' and n in('wpn','cen1','uF','lowL')) or (n in('cen1','cen2') and (v,n) not in(('B','cen2'),('K','cen1'),('K','cen2'))):continue
        if n[:2] in('uN','uF','dN','dF'):o.update(R=r(34),D=.035,dark=.62,rimw=.5)
        elif n=='halo':
            if v!='B':continue      # 온전한 고리 하나를 여덟 원화가 함께 쓴다(halo.py)
            o.update(R=r(12),D=.03,open=0,q=0,full=3)
        elif n=='head':o.update(R=r(95),D=.16,q=0,open=2 if v!='K' else 1)
        elif n=='torso':o.update(R=r(70),D=.12,dark=.6);v[0]!='B' and o['under'].append(quad(tuple(N9+(D9-N9)*.22),tuple(N9-(D9-N9)*.08),r(44),r(56)))
        elif n=='skB':o.update(R=r(80),D=.09,open=0,q=1,dark=.62,maxl=175.,under=[SKB[v]])
        elif n in('cape','skR'):o.update(R=r(50),D=.05,open=0,dark=.6)
        elif n[:2]=='st':o.update(R=r(26),D=.035,open=0,dark=.75)
        elif n in WR:
            a,b=(np.array(q,float) for q in J[WR[n]]);d=(b-a)/np.linalg.norm(b-a);w=np.array(J[n][0],float);o.update(R=r(16),D=.035,dark=.5);(v!='FW') and o['under'].append(quad(tuple(w-d*r(26)),tuple(w+d*r(6)),r(12),r(12)))
        elif n in('armR','armL','lowL','lowR'):o.update(R=r(36),D=.06,dark=.5)
        elif n=='wpn':o.update(R=r(22),D=.03,q=0,dark=1.,under=[quad(*SW[v],r(9),r(9))])
        elif n[:3]=='cen':o.update(R=r(22),D=.04,open=0,q=0,under=[])
        elif n=='uHL':o.update(R=r(20),D=.045,open=0,under=[quad((505,425),(565,445),24,26)],dark=.5)
        put(n,[n],**o)
    return T
def mirror_tab(a):
    a=a.astype(np.float32).copy();ys=np.arange(566,806);er=np.interp(ys,[580,620,690,740,790],[546,550,558,565,567]);el=np.interp(ys,[580,690,780,806],[480,473,467,465]);xs=np.arange(460,523)
    X=522+(522-xs[None])*((er-522)/(522-el))[:,None];Y=np.repeat(ys[:,None],len(xs),1);b=cv2.remap(a[...,:4],X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC);w=np.clip((806-ys)/16.,0,1)[:,None,None]
    a[566:806,460:523,:4]=b*w+a[566:806,460:523,:4]*(1-w);a[566:806,460:523,3]=255;return a
EDIT={}   # {(원화, 조각): 덧붙일 설정}
exec(open(HERE+'/edit.py',encoding='utf8').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    k.pop('ext',0);sh=own.shape
    if k.pop('full',0):
        import halo as HA;a=pic(v).astype(np.float32).copy();a[...,3]*=cv2.GaussianBlur(cv2.dilate(own.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.6);a,own=HA.ring(a,JV[v]['halo'],JV[v]['PX']);return make(a,own,name=f'{n}_{v}',**{**dict(sat0=1.,desat=.06),**k})
    if v=='FA' and n=='uHL':own=(poly(UH,sh)>.5)&(pic(v)[...,3]>60)
    if v=='FA' and n=='uN':own=(own|(lab(v,'uHL')&(poly(UH,sh)<.5)))&~(cv2.dilate(poly(UH,sh),np.ones((5,5)))>.5)
    a=pic(v)
    if v=='F' and n in('stC','skB'):   # 앞치마 천: 손과 향로에 가린 왼쪽을 성한 오른쪽 결로 채우고, 치맛단은 치마에 돌려준다
        tb=poly([(481,570),(545,570),(549,620),(557,690),(564,740),(566,846),(516,893),(466,858),(468,780),(474,690)],sh)>.5
        if n=='skB':own=(own|lab(v,'stC'))&~cv2.dilate(tb.astype(np.uint8),np.ones((3,3))).astype(bool)
        else:own=tb;a=mirror_tab(a)
    if v=='FW' and n=='stC':    # 감싼 원화는 날개에 가려 앞치마가 없다: 앞 원화의 성한 앞치마를 빌린다
        q=.966;tb=poly([(481,570),(545,570),(549,620),(557,690),(564,740),(566,846),(516,893),(466,858),(468,780),(474,690)],pic('F').shape[:2]);M9=np.float32([[q,0,703-516*q],[0,q,884-893*q]]);a=cv2.warpAffine(mirror_tab(pic('F')),M9,(sh[1],sh[0]),flags=cv2.INTER_CUBIC);own=cv2.warpAffine(tb.astype(np.float32),M9,(sh[1],sh[0]))>.5
    gm=k.pop('gam',None);g=k.pop('gain',None);sf=k.pop('soft',0);sw=k.pop('swhole',0);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',())
    if lk:   # 그늘에 든 조각의 빛깔을 같은 원화의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if gm:a=a.copy();a[...,:3]=np.power(np.clip(a[...,:3]/255.,0,1),gm)*255      # 깃 사이 먹선이 짙어 어두워 보이는 날개: 그늘만 들어 올린다
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    if sf:   # 치마 밑 그늘에 드는 허벅지: 메운 자리는 잔무늬 없이 부드러운 살결 그늘로
        m=(p['u']>.5) if not sw else p['im'][...,3]>128;im=p['im'];A_=(im[...,3:]>128).astype(np.float32);b=cv2.GaussianBlur(im[...,:3]*A_,(0,0),sf)/np.maximum(cv2.GaussianBlur(A_[...,0],(0,0),sf)[...,None],.02);w=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.)[...,None]*m[...,None];g=im[...,:3].mean(-1,keepdims=True);r=np.clip((g/np.maximum(b.mean(-1,keepdims=True),1)-.35)/.45,0,1);b=b*np.where(r<1,.85+.15*r,1.);f9=sw or .55;b=b*f9+im[...,:3]*(1-f9);im[...,:3]=im[...,:3]*(1-w)+b*w
    for P in hl:   # 메운 자리에 따라온 흰 손가락 조각을 둘레 살결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];w=q&(((c.max(-1)-c.min(-1)<30)&(c.mean(-1)>58))|((c[...,0]>c[...,1]+4)&(c.max(-1)>70)));w=cv2.dilate(w.astype(np.uint8),np.ones((3,3),np.uint8),iterations=1)*q.astype(np.uint8);im[...,:3]=np.where(w[...,None]>0,cv2.inpaint(np.clip(c,0,255).astype(np.uint8),w,4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);CODE=open(HERE+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):src=fn.__code__.co_code.hex()+repr(fn.__code__.co_consts)
    h=hashlib.md5(CODE+repr(('sm1',v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JV) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))

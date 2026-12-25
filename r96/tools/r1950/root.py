"""재판관 — 원화 조각 인형(카드). 묶음: 1 S 서기·걷기, 2 SP 의사봉 어깨, 3 SA 내려찍기, 4 S7 가로 후려치기, 5 F 앞, 6 B 뒤, 7 B2 뒤에서 의사봉 치켜들기"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time
from joints import V as JV,TW
import boss_mo as MO,json
from card import *
from paths50 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
# ---- 조각 손질: 삐져나온 끝을 자르고, 두건과 옷깃 밑 앞가슴을 그늘지게 이어 메운다
def cut(n,*PS):
    q=D[n];m=np.asarray(q['im']).copy()
    for P in PS:m[...,3]=m[...,3]*(PCS.poly(np.array(P,float)-(q['x0'],q['y0']),m.shape[:2])<.5)
    D[n]={**q,'im':m}
def chest(n='robe_SP',P=((362,389),(384,374),(400,350),(408,350),(408,424),(398,416),(380,404))):
    q=D[n];m=np.asarray(q['im']).astype(np.float32);p=np.array(P,float)-(q['x0'],q['y0']);z=(PCS.poly(p,m.shape[:2])>.5)&(m[...,3]<200);c=np.clip(m[...,:3],0,255).astype(np.uint8);h=(m[...,3]<200).astype(np.uint8);c=cv2.inpaint(c,h*255,5,cv2.INPAINT_TELEA) if z.any() else c
    m[z,:3]=c[z];m[z,3]=255;y=np.arange(m.shape[0])[:,None]+q['y0'];t=np.clip((y-388)/84.,0,1);k=.46+.54*t*t*(3-2*t);g=m[...,:3].mean(2,keepdims=True);m[...,:3]=(g+(m[...,:3]-g)*(.45+.55*t[...,None]))*k[...,None];D[n]={**q,'im':m if np.asarray(q['im']).dtype.kind=='f' else np.clip(m,0,255).astype(np.asarray(q['im']).dtype)}
def patch(n,P,k=.62):
    """조각 가장자리를 다각형만큼 넓힌다: 이웃한 천 결을 번져 채우고 그늘지게"""
    q=D[n];m=np.asarray(q['im']);d=m.dtype;p=np.array(P,float);o=np.array([q['x0'],q['y0']]);lo=np.minimum(o,np.floor(p.min(0)).astype(int)-2);hi=np.maximum(o+m.shape[1::-1],np.ceil(p.max(0)).astype(int)+3);b=np.zeros((hi[1]-lo[1],hi[0]-lo[0],4),np.float32);y,x=o[1]-lo[1],o[0]-lo[0];b[y:y+m.shape[0],x:x+m.shape[1]]=m
    z=(PCS.poly(p-lo,b.shape[:2])>.5)&(b[...,3]<200);i=PCS.edt(b[...,3]<250,return_distances=False,return_indices=True);c=cv2.GaussianBlur(b[i[0],i[1],:3],(0,0),2.2)*k;b[z,:3]=c[z];b[z,3]=255;g={}
    for w in 'hu':g[w]=np.zeros(b.shape[:2],np.asarray(q[w]).dtype);g[w][y:y+m.shape[0],x:x+m.shape[1]]=q[w]
    g['u'][z]=1;D[n]={**q,**g,'x0':int(lo[0]),'y0':int(lo[1]),'im':b.astype(d) if d.kind=='f' else np.clip(b,0,255).astype(d)}
def under(n,k=.55,w=26.):
    """옆모습 원화에서 의사봉 자루 바로 밑은 자루 그늘로 가라앉힌다(자루를 치우고 남은 밝은 실금이 보이지 않게)"""
    q=D[n];m=np.asarray(q['im']);y,x=np.mgrid[:m.shape[0],:m.shape[1]].astype(np.float32);t=np.clip((y+q['y0']-(516-.2184*(np.maximum(x+q['x0'],188)-338)))/w,0,1);b=m.astype(np.float32);b[...,:3]*=(k+(1-k)*t*t*(3-2*t))[...,None];D[n]={**q,'im':b.astype(m.dtype)}
under('skR_S')
cut('foreR_SP',[(306,376),(330,360),(376,360),(376,414),(350,416),(338,411)])      # 자루를 세워 쥐면 손목 끝이 주먹 밖으로 나온다
q=D['foreR_SP'];m=np.asarray(q['im']);b=m.astype(np.float32);g=b[...,:3].mean(2,keepdims=True);b[...,:3]=g*np.array([.86,.90,1.10],np.float32)*.85;D['foreR_SP']={**q,'im':b.astype(m.dtype)}      # 어깨에 멘 팔의 안쪽: 속살 빛이 번진 메움을 소매 안감 빛으로
def seal(n,e=7):
    """천 조각 안의 실금을 메운다"""
    q=D[n];m=np.asarray(q['im']).copy();k=(m[...,3]>150).astype(np.uint8);c=cv2.morphologyEx(np.pad(k,e),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(e,e)))[e:-e,e:-e];l,j=cv2.connectedComponents(1-c);b=set(np.unique(np.r_[j[0],j[-1],j[:,0],j[:,-1]]))
    for t in range(1,l):
        if t not in b and (j==t).sum()<90:c[j==t]=1
    z=(c>0)&(k<1);i=PCS.edt(k<1,return_distances=False,return_indices=True);m[z,:3]=m[i[0],i[1]][z][:,:3];m[z,3]=255;D[n]={**q,'im':m};return int(z.sum())
print('실금 메움',{n:seal(n) for n in D if n.split('_')[0] in ('robe','rob2','skR','skL','skM','skB','armR','armL','arF','torso','col')})
D['arB_S']=dict(D['armR_S']);cut('arB_S',[(176,499),(216,485),(263,460.5),(291,447),(304,443),(313,452),(317,470),(345,470),(345,520),(176,520)],[(311.5,440),(345,440),(345,520),(311.5,520)]);cut('skR_S',[(170,466),(212,466),(206,500),(200,513),(170,513)]);D['skK_S']=dict(D['skR_S']);cut('skK_S',[(238,650),(259,608),(289,586),(313,573),(349,558),(353,573),(368,571),(370,558),(379,552),(402,516),(402,660)])      # 뒤에서 보는 소매: 손이 빠진 자리를 비우고 밝은 단에서 끝낸다, 자락은 밝은 단 아래 둥근 받침을 뗀다
cut('armR_S',[(320.5,450),(342,450),(342,482),(316,482),(316,470)]);cut('skB_S',[(298,777),(340,783),(377,787),(377,806),(298,806)]);chest();patch('robe_S',[(300,372),(350,372),(350,492),(330,492),(311,484),(300,452)])
SC=dict(S=.92,SP=.96,SA=.96,S7=.94,hF=1.1,hB=1.,bt=.9)
def stout(n,r=3.7,s=.92):
    """후광 바늘을 서기 원화(S)만큼 굵고 곧게 다시 긋는다: 화면에서 두 점보다 가는 끝은 점선처럼 부서진다. r 은 S 의 바늘 반 굵기, s 는 S 의 그림판 배율. 빛깔도 S 의 바늘 단면을 그대로 쓴다"""
    q=D[n];e=6;r=r*s/SC[n.split('_')[1]];ty=np.asarray(q['im']).dtype;m=np.pad(np.asarray(q['im']).astype(np.float32),((e,e),(e,e),(0,0)));a=(m[...,3]>128).astype(np.uint8);op=cv2.morphologyEx(np.pad(a,16),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))[16:-16,16:-16];th=a&(1-op);l,j,st,_=cv2.connectedComponentsWithStats(th,connectivity=8)
    y,x=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32);ring=(a>0)&(th<1);near=PCS.edt(~ring) if ring.any() else np.full(a.shape,99.);k=0
    for t in range(1,l):
        ys,xs=np.nonzero(j==t);z0=j==t
        if np.hypot(st[t,2],st[t,3])<26:continue      # 고리 모서리는 그대로
        X=np.stack([xs,ys],1).astype(float);far=near[ys,xs];ok=far>=np.percentile(far,35)      # 고리에서 먼 쪽부터 곧은 줄을 맞춘다
        for w0 in (9,6,4.5):c=X[ok].mean(0);u=np.linalg.svd(X[ok]-c,full_matrices=False)[2][0];v=np.array([-u[1],u[0]]);d=(X-c)@u;w=(X-c)@v;ok=np.abs(w)<w0
        lo,hi=d[ok].min(),d[ok].max()
        if hi-lo<40:continue
        E=[near[tuple(np.clip(np.round(c+u*b).astype(int),0,[a.shape[1]-1,a.shape[0]-1])[::-1])] for b in (lo,hi)];g=int(E[1]<E[0]);root=(lo,hi)[g]      # 고리에 박힌 쪽
        if E[g]<5:lo,hi=(lo-3*(1-g),hi+3*g)
        L9=np.array([60,73,79,84,74,46,33,29,27.])[::1 if v[1]<0 else -1];L9=L9[::-1]      # S 의 바늘 단면: 위를 보는 쪽이 밝다
        dx=(x-c[0])*u[0]+(y-c[1])*u[1];dy=(x-c[0])*v[0]+(y-c[1])*v[1];al=np.clip(r+.5-np.abs(dy),0,1)*np.clip(dx-lo+.5,0,1)*np.clip(hi-dx+.5,0,1);co=np.interp(np.clip(dy/r,-1,1),np.linspace(-1,1,9),L9)[...,None]*np.array([1.03,.985,.985],np.float32)
        z=(al>0)&~ring;old=z0&~z&(np.abs(dy)<6.5)&(np.abs(dx-root)>14);m[old,3]=0;m[z,:3]=co[z];m[z,3]=al[z]*255;k+=1
    p2=lambda g:np.pad(np.asarray(g),e);D[n]={**q,'x0':q['x0']-e,'y0':q['y0']-e,'im':np.clip(m,0,255).astype(ty),**{g:p2(q[g]) for g in 'hu'}};return k
cut('haR_SA',[(543.5,295),(560,295),(560,313),(533.,313)])
print('바늘 굵기',{n:stout(n) for n in ('haL_SP','haR_SP','haL_SA','haR_SA','haL_S7','haR_S7')})
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in {**JV,**TW}.items()}
for v,g in (('hF',(210,806)),('hB',(210,806)),('bt',(60,104)),('gF',(95,400))):VW[v]=View(330.,*g)      # 지은 조각의 자
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SLOT={v:i+1 for i,v in enumerate(('S','SP','SA','S7','F','B','Ba','Bt','gS','gFA','gB','gBA','gBW','gH','gBn'))}
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'],halo=j['halo'],haL=j['halo'],haR=j['halo'])
    for s in 'RL':
        o['arm'+s]=o['ti'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',halo='chest',haL='halo',haR='halo',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',tiR='chest',tiL='chest',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
CHN=dict(c0=2,c1=3,c2=2,c3=2,c4=2)
for n,k in CHN.items():C.chain(n,J[n],'sk',seg=k)
C.chain('cp',J['cp'],'chest',seg=2)
B('gnd',(706,792),(706,742),'root')      # 의사봉이 떨어지는 바닥(종이칼이 튀는 자리)
def pose(v):
    j=JV.get(v) or TW[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/330))
    for n in (*CHN,'cp'):o[n]=j[n]
    C.paint(v,**o)
for v in (*JV,*TW):
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
for v,h in (('hF',((210,292),(210,219))),('hB',((210,300),(210,222)))):C.paint(v,head=h)
C.paint('gF',wpn=((95,92),(186,300)));C.paint('bt',ftL=((60,46),(60,100)),ftR=((60,46),(60,100)))
# ================= 그림 =================
def scale(n):
    p,v=n.rsplit('_',1);return .5 if p=='skB' else (1.12 if p in('head','handR','handL') else .8 if p[:5]=='thigh' else 1.)*SC.get(v,.9)
def lift(im,g=.84,top=1.6):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.04)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def chip(v,P,z=2.4):
    """원화 겹옷의 뾰족한 단 하나를 그대로 떠낸 종이칼(먹선을 새로 두르고, 어두운 바닥 위에서 보이게 밝힌다)"""
    a=PCS.pic(v);m=PCS.poly(P,a.shape[:2]);x0,y0=np.floor(np.min(P,0)).astype(int)-4;x1,y1=np.ceil(np.max(P,0)).astype(int)+5;m=m[y0:y1,x0:x1];c=np.clip(a[y0:y1,x0:x1,:3].astype(np.float32)*1.75,0,255);i=PCS.edt(m<.6,return_distances=False,return_indices=True);c=c[i[0],i[1]];c,m=(cv2.resize(q,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC) for q in (c,m));d=PCS.edt(m<.5);k=np.clip(1-d/1.,0,1)[...,None];return np.clip(c*k+PCS.INK*(1-k),0,255),np.clip(2.6*z/2.4-d,0,1)
FE={k:(*chip(v,P),h) for k,(v,P,h) in PCS.CHIP.items()}
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}';tv=slot or v;sv=src or v
    if q in D and sv!=tv and isinstance(W,dict) and len(W)==1:
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if q in D:C.plate(q,src or v,SLOT[slot or v],z,W,**{**dict(gs=24*VW[src or v].PX/330+2),**k})
Z0=dict(haL=-.225,haR=-.22,skB=-.20,thighL=-.15,shinL=-.14,footL=-.125,thighR=-.10,shinR=-.09,footR=-.075,skM=-.03,skR=.012,skL=.01,robe=.05,foreL=.095,armL=.10,handL=.135,cape=.12,foreR=.14,armR=.152,torso=.19,head=.235,wpn=.30,handR=.355)
def suit(v,Z,skip=(),src={},far=()):
    def Q(n,W,**k):
        if n not in skip:P(n,v,Z[n],W,slot=v,src=src.get(n) or ('S7' if n=='wpn' else None),**({'tint':.86} if n in far else {'tint':.78} if (n,v)==('shinR','S') else {}),**k)
    pc=C.pc;Q('skB',['sk']+pc['c4'],rel=4,p=3,eps=14,fz=.02);P('robe',v,-.055,['chest','spine','hips','sk']+pc['c1'],slot=v,src='SP',rel=6,p=3,eps=12,fz=.02,tint=.62,name='core_'+v);Q('skM',['sk']+pc['c3'],rel=3,p=3,eps=12,fz=.02);Q('skR',['sk']+pc['c0'],rel=3,p=3,eps=12,fz=.02);Q('skL',['sk']+pc['c2'],rel=3,p=3,eps=12,fz=.02)
    Q('robe',['chest','spine','hips','sk']+pc['c1'],rel=6,p=3,eps=12,fz=.02);Q('cape',['chest']+pc['cp'],rel=3,p=3,eps=10,fz=.02)
    Q('torso',{'chest':1.},fz=.02);Q('head',{'head':1.});Q('haL',{'haL':1.});Q('haR',{'haR':1.});Q('wpn',{'wpn':1.})
    for s in 'RL':
        Q('arm'+s,{'arm'+s:1.},fz=.02);Q('fore'+s,{'fore'+s:1.},fz=.02);Q('hand'+s,{'hand'+s:1.},fz=.01);Q('thigh'+s,{'th'+s:1.},fz=.02);Q('shin'+s,{'sh'+s:1.},fz=.02);Q('foot'+s,{'ft'+s:1.})
FARL=('thighL','shinL','footL')
suit('S',Z0,far=FARL,skip=('footR',));suit('SP',Z0);suit('SA',Z0,src=dict(thighR='SP'));suit('S7',Z0,src=dict(thighR='SP',thighL='SP',handR='SA'))
# ---- 앞: 어깨에 멘 원화의 몸(가장 앞을 본 원화) + 가로로 든 의사봉 팔 + 앞 두건
suit('F',Z0,src={**{n:'S' for n in ('haL','haR')},**{n:'SP' for n in ('skB','skM','skR','skL','robe','torso','thighL','shinL','footL','thighR','shinR','armL','foreL','handL')},'head':'hF','foreR':'S7','handR':'SA'},skip=('footR','cape','wpn','torso','armR'))      # 주먹은 손가락까지 다 그려진 내려찍기 원화의 것
def bor(n,sv,m,slot,z,W,off=(0,0),into=None,**k):
    """다른 원화의 조각을 slot 에 단다. m: '' 그대로, 'x' 좌우 이름만 바꿈(뒷모습 왼쪽), 'm' 좌우로 뒤집음"""
    q=D[f'{n}_{sv}'];key=sv+m;w=VW[key];o=list(off)
    if m in('m','w'):o[0]+=2*w.cx-2*q['x0']-q['im'].shape[1]
    if isinstance(W,dict) and len(W)==1:b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(key,b)[0]-C.mat(slot,b)[0])@L-L;o[0]+=d[0]*w.PX;o[1]-=d[1]*w.PY
    C.plate(f'{n}_{sv}',key,SLOT[into or slot],z,W,flip=m in('m','w'),off=tuple(o),name=f'{n}_{into or slot}{m}',**{**dict(gs=24*w.PX/330+2,fz=.02),**k})
bor('arF','S7','','F',Z0['armR'],{'armR':1.},kh=.35)
for m in 'xm':bor('col','S',m,'F',.212+(m=='m')*.004,{'chest':1.},off=(12 if m=='x' else -12,4),kh=.25)      # 앞에서도 크게 접힌 옷깃이 보인다
bor('footL','SP','w','F',Z0['footR'],{'ftR':1.});bor('footL','S','x','S',Z0['footR'],{'ftR':1.})      # 디딘 발은 또렷한 앞발 그림 하나로
# ---- 뒤: 비스듬한 원화의 겹옷 단을 좌우로 펼치고, 등에 붙은 후광을 온전히 보인다
BZ=dict(wpn=-.30,foot=-.085,skB=-.05,skM=-.012,low=.01,sk=.04,robe=.055,near=.085,arm=.118,head=.075,halo=.135,col=.17)      # 몸을 안으로 숙일 때 겹이 벌어지지 않게 얕게 겹친다
def back(v='B'):
    pc=C.pc;cl=dict(rel=3,p=3,eps=12,kh=.45)
    bor('skB','S','x',v,BZ['skB'],['sk']+pc['c4'],rel=4,p=3,eps=14,kh=.45);bor('skM','S','x',v,BZ['skM'],['sk']+pc['c3'],**cl)
    for m,c in (('x','c2'),('m','c0')):
        bor('skR','SP',m,v,BZ['low']+(m=='m')*.004,['sk']+pc[c],**{**cl,'kh':.3});bor('skK','S',m,v,BZ['sk']+(m=='m')*.004,['sk']+pc[c],off=(14 if m=='x' else -14,-70),**cl)
        bor('arB','S',m,v,BZ['arm']+(m=='m')*.004,{'ti'+('L' if m=='x' else 'R'):1.},into='B' if m=='x' else 'Bt',kh=.5);bor('col','S',m,v,BZ['col']+(m=='m')*.004,{'chest':1.},off=(10 if m=='x' else -10,0),kh=.5)
    for m in 'xm':bor('rob2','SP',m,v,BZ['robe']-(m=='x')*.012,['chest','spine','hips','sk']+pc['c1' if m=='m' else 'c3'],rel=6,p=3,eps=12,kh=.45,off=(0,-26))
    bor('robe','S','x',v,-.062,['chest','spine','hips','sk']+pc['c1'],rel=6,p=3,eps=14,kh=.45,tint=.6)      # 등판과 소매 사이로 뒤가 비치지 않게 받치는 폭
    P('head',v,BZ['head'],{'head':1.},slot=v,src='hB');bor('haL','S','',v,BZ['halo'],{'haL':1.});bor('haR','S','',v,BZ['halo'],{'haR':1.})
    for s in 'RL':P('foot',v,BZ['foot'],{'ft'+s:1.},slot=v,src='bt')
back();bor('armL','SP','x','B2',.22,{'armR':1.},into='Ba');bor('foreL','SP','x','B2',.21,{'foreR':1.},into='Ba');bor('handR','SA','m','B2',.355,{'handR':1.},into='gH')      # 치켜든 오른팔: 옆으로 뻗은 소매 그림
# ---- 의사봉은 몸과 따로 켠다: 앞에서 가로로, 보는 쪽으로 내려친 것, 뒤에서 몸 너머 왼쪽·오른쪽, 뒤에서 몸 이쪽
bor('wpn','S7','','F',Z0['wpn'],{'wpn':1.},into='gS');bor('gav','gF','','FA',.46,{'wpn':1.},into='gFA');bor('wpn','S7','m','B',BZ['wpn'],{'wpn':1.},into='gB');bor('wpn','S7','','BA',BZ['wpn'],{'wpn':1.},into='gBA');bor('wpn','S7','','B2',.31,{'wpn':1.},into='gBW');bor('wpn','S7','','BW',BZ['near'],{'wpn':1.},into='gBn',kh=.3)      # 뒤에서 끌 때: 쥔 손은 소매 단 밑에 있다
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,[]);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];pap=dict(w=13.,c=6.4,g=0,wind=.45,gm=.22,max=13,up=.7,taper=.93,fl=.012)      # 빳빳한 종이 자락
    for n,q in [('c0',pap),('c1',{**pap,'max':9,'wind':.3}),('c2',pap),('c3',{**pap,'max':11}),('c4',{**pap,'w':10.,'max':15,'wind':.6}),('cp',{**pap,'max':9})]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.35,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('halo',.30,12,.20),('armR',.20,11,.26),('armL',.26,10,.26),('foreR',.12,10,.24),('foreL',.18,9,.24),('wpn',.12,10,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    ALL=[0,1,2,3];X['shed']=dict(atk1=[[.87,6,['gnd'],1,1.1,ALL]],atk1F=[[.87,6,['wpn'],1,1.1,ALL]],atk1B=[[.87,6,['wpn'],1,1.1,ALL]],atk2=[[.87,5,['wpn','handR'],1,1.2,ALL]],cast=[[.50,3,['sk'],0,.8,ALL],[.99,16,['gnd','hips','chest','sk'],0,1.7,ALL]],hit=[[.03,3,['chest','armR','armL'],-1,.8,ALL]],death=[[.05,3,['chest','armR','armL'],-1,.8,ALL],[.80,4,['chest','hips'],0,.8,ALL],[1.86,8,['chest','hips','sk'],0,1.,ALL]])
    X['reach']={n:r4((R.T[n]-R.J[n])*(1+(.22/np.linalg.norm(R.T[n]-R.J[n]) if n=='wpn' else 0))) for n in ['wpn','handR','handL']}      # 의사봉은 머리 두께까지
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')

"""초천사의 웃는 가면 — 원화 조각 인형(카드). 묶음: 1 S, 2 SA 내지르기, 3 F, 4 FA 여섯 팔, 5 FW 날개로 감싸기, 6 B, 7 BA, 8 K 우는 가면"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time
from joints import V as JV
from card import *
from paths98 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
for n,p in D.items():      # 원화에서 딸려 온 먹 부스러기: 몸에서 떨어진 백 칸 안쪽 점은 지운다
    m=(p['im'][...,3]>100).astype(np.uint8);c,l,q,_=cv2.connectedComponentsWithStats(m,connectivity=4)
    if c>2:
        k=1+int(np.argmax(q[1:,4]));bad=np.isin(l,[i for i in range(1,c) if i!=k and q[i,4]<100]);keep=cv2.dilate(((l>0)&~bad).astype(np.uint8),np.ones((3,3),np.uint8))>0;p['im'][...,3]*=~((cv2.dilate(bad.astype(np.uint8),np.ones((5,5),np.uint8))>0)&~keep)
FS=.75      # 비스듬히 볼 때 먼 쪽 날개는 이만큼 짧게 보인다
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];VW['Fs']=View(JV['F']['PX']/FS,JV['F']['cx'],JV['F']['gy']);VW['Bc']=VW['B']
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R
SLOT=dict(S=1,SA=2,F=3,FA=4,FW=5,B=6,BA=7,K=8);WINGS=['uN','uF','dN','dF'];CEN=['ce1','ce2','ce3'];HEM=['c0','c1','c2'];CLO=['cape','stL','stC','stR']
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',halo='chest',armR='chest',handR='armR',wpn='handR',armL='chest',handL='armL',lowL='chest',handLL='lowL',lowR='chest',handLR='lowR',uHL='chest',uHR='chest')
def body(j):
    o=dict(hips=(j['hip'],j['waist']),chest=(j['waist'],j['neck']),head=(j['neck'],j['top']),halo=(j['halo'],j['ht']))
    for n in PAR:
        if n not in o and n in j:o[n]=j[n]
    for w in WINGS:
        for i,x in enumerate('abc'):o[w+x]=(j[w][i],j[w][i+1])
    a=np.array(j['hip'],float);d=a-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(a),tuple(a+d*50*j['PX']/400));return o
b0=body(J);off=lambda q:tuple(q)
b0['uHL']=((470,440),(370,400));b0['uHR']=((690,440),(790,400))      # 앞 원화의 여섯 팔에만 그려진 위쪽 두 손: 다른 원화에서는 자리만 둔다
for n,p in PAR.items():B(n,*b0[n],p)
for w in WINGS:
    for i,x in enumerate('abc'):B(w+x,*b0[w+x],w+'ab'[i-1] if i else 'chest')
B('sk',*b0['sk'],'hips');HOLD=dict(ce1='handLL',ce2='handL',ce3='handLR')
for n in CEN:C.chain(n,J[n],HOLD[n],seg=2)
for n in CLO:C.chain(n,J[n],'chest' if n=='cape' else 'sk',seg=3)
for n in HEM:C.chain(n,J[n],'sk',seg=3)
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j)
    for n in CEN+CLO+HEM:o[n]=j[n]
    C.paint(v,**o)
C.pt['Bc']=dict(C.pt['B'])
C.paint('Bc',**{n:JV['B']['ce3'] for n in CEN})
C.paint('Fs',**{w+x:(JV['F'][w][i],JV['F'][w][i+1]) for w in('uF','dF') for i,x in enumerate('abc')})
# ================= 그림 =================
SC=dict(S=.80,SA=.72,F=.72,FA=.70,FW=.60,B=.70,BA=.68,K=.70)
def scale(n):
    p,v=n.rsplit('_',1);return .90*SC[v]*(1.18 if p=='head' else .84 if p in('skB','cape') else .92 if p[:2] in('uN','uF','dN','dF') else 1.)
def lift(im,g=.93,top=1.3):
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    g=c[...,1];m=np.maximum(c.max(-1),1e-3);ol=np.clip((g-.90*c[...,0])/(.07*m),0,1)*np.clip((np.minimum(c[...,0],g)-c[...,2])/m/.10-.4,0,1);y=(c@np.array([.30,.59,.11],np.float32))[...,None]*np.array([1.04,.985,.93],np.float32);c=c+(y-c)*(ol*.9)[...,None];c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*1.0)      # 배경을 지우며 남은 풀빛 테를 잿빛으로
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def feather(n,a,b,w,L=150):
    """원화 a(깃뿌리)→b(깃끝) 를 세로로 편 깃 한 장"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,[0,.06,.22,.55,.82,1.],[.12,.34,.80,.94,.62,.02]);m=np.clip((r-u)*W_*.5+.5,0,1)*np.clip(c[...,3]/255*1.6-.3,0,1);k=1-.62*np.clip(1-(r-u)*W_*.5/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
FE=dict(fe0=(*feather('uN_BA',(300,205),(155,108),13),.42),fe1=(*feather('uN_BA',(330,300),(205,300),11),.34),fe2=(*feather('uN_K',(400,265),(292,180),11),.40))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,src=None,slot=None,**k):
    sv=src or v;q=f'{n}_{sv}'
    if q not in D:return
    if sv!=v and isinstance(W,dict) and len(W)==1:   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(v,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    C.plate(q,sv,slot or SLOT[v],z,W,**{**dict(gs=22*JV[sv]['PX']/400+2,name=f'{n}_{v}'),**k})
def mirror(v,n,to,z,W,src,pose,slot=None,**k):
    """원화 src 의 왼쪽 조각 n 을 몸 가운데로 뒤집어 오른쪽 to 로 쓴다"""
    q=D[f'{n}_{src}'];cx=JV[src]['cx'];C.plate(f'{n}_{src}',pose,slot or SLOT[v],z,W,**{**dict(gs=22*JV[src]['PX']/400+2,flip=True,off=(2*cx-2*q['x0']-q['im'].shape[1],0),name=f'{to}_{v}'),**k})
# 깊이 순서(보는 쪽이 +)
Z0=dict(uF=-.17,dF=-.16,halo=.0,uN=-.10,dN=-.09,lowR=-.055,handLR=-.045,cape=-.07,skB=-.05,stR=-.03,lowL=-.035,handLL=-.015,ce1=.0,stC=.0,stL=.02,torso=.04,ce2=.06,armL=.085,handL=.095,armR=.02,wpn=.10,handR=.115,head=.14)
FZ=dict(Z0,uHL=-.02,uHR=-.02,armR=.085,lowR=-.03,handLR=-.02,ce3=.0,uF=-.10,dF=-.09,handR=.12)
AZ=dict(Z0,armR=.10,handR=.12,wpn=.135,ce3=-.03)
BZ=dict(handL=-.08,wpn=-.12,armR=-.09,handR=-.08,lowR=-.07,handLR=-.05,ce3=-.04,ce1=-.10,lowL=-.08,handLL=-.06,armL=-.09,skR=-.05,skB=-.03,halo=.06,torso=.03,cape=.05,stL=.05,stR=.05,dN=.08,dF=.08,uN=.10,uF=.10,head=.13)
WC=dict(uN='uN',uF='uF',dN='dN',dF='dF')
def suit(v,Z,wpn=None):
    Z={**Z0,**Z};F_=v[0]=='F';sk=lambda *c:['sk']+[n for i in c for n in C.pc[i]]
    for w in WINGS:
        W=[w+x for x in 'abc'];o=dict(rel=3,p=4,eps=9,fz=.04)
        if v=='K':      # 쓰러질 때 날개는 한순간에 검어지지 않는다: 흰 날개(어둑하게 → 더 어둡게)를 잠깐 거쳐 원화의 검은 날개로
            P(w,v,Z[w],W,slot=11,**o)
            for sl,tn in((9,.60),(10,.34)):
                if w[1]=='F':mirror('K',w[0]+'N',w,Z[w],W,'F','Fs',slot=sl,**{**o,'tint':tn*.85,'name':f'{w}_K{sl}'})
                else:P(w,'K',Z[w],W,src='S',slot=sl,**{**o,'tint':tn,'name':f'{w}_K{sl}'})
        elif v in('S','SA') and w in('uF','dF'):mirror(v,w[0]+'N',w,Z[w],W,'F','Fs',tint=.80,**o)
        elif (v=='F' and w in('uF','dF')) or (v in('FA','FW','B') and w=='uF'):mirror(v,w[0]+'N',w,Z[w] if v!='FW' else .19,W,v,v,**o)
        else:P(w,v,Z[w] if v!='FW' or w[0]=='d' else .18,W,**o)
    P('halo',v,Z['halo'],{'halo':1.},src='B',gs=16);P('head',v,Z['head'],{'head':1.},gs=18);P('torso',v,Z['torso'],['hips','chest'],rel=5,p=3,fz=.06)
    P('skB',v,Z['skB'],sk('c0','c1','c2'),rel=5,p=3,eps=14,fz=.05)
    P('cape',v,Z['cape'],['chest']+C.pc['cape']+(C.pc['stR'] if v=='FW' else []),rel=4,p=3,eps=11,fz=.04)
    if v=='B':P('stL',v,Z['stL'],['chest']+C.pc['cape'],rel=4,p=3,eps=11);P('stR',v,Z['stR'],['chest']+C.pc['stC'],rel=4,p=3,eps=11);P('skR',v,Z['skR'],sk('stR'),rel=3,p=3,eps=10)
    else:
        P('stL',v,Z['stL'],sk('stL'),rel=3,p=3,eps=10,fz=.02);P('stC',v,Z['stC'],sk('stC'),rel=3,p=3,eps=10,fz=.02);P('stR',v,Z['stR'],sk('stR'),rel=3,p=3,eps=10,fz=.02)
        if v=='BA':P('skR',v,Z['skR'],sk('stR'),rel=3,p=3,eps=10)
    for a,h in(('armR','handR'),('armL','handL'),('lowL','handLL'),('lowR','handLR')):
        P(a,v,Z[a],{a:1.},fz=.03);P(h,v,Z[h],{h:1.},gs=13,fz=.03)
    if v=='FA':P('uHL',v,Z['uHL'],{'uHL':1.},gs=13);mirror(v,'uHL','uHR',Z['uHR'],{'uHR':1.},'FA','FA',gs=13)
    if v!='FW':P('wpn',v,Z['wpn'],{'wpn':1.},src=wpn,gs=20)
def cen(v,n,z):P('cen2',v,z,C.pc[n],src='B',gs=15,rel=1,p=5,eps=5,name=f'{n}_{v}') if False else C.plate('cen2_B','Bc',SLOT[v],z,C.pc[n],gs=15,rel=2,p=4,eps=7,name=f'{n}_{v}')
suit('S',Z0);suit('SA',AZ);suit('F',FZ,'S');suit('FA',FZ,'BA');suit('FW',FZ);suit('B',BZ,'S');suit('BA',{**BZ,'armR':.04,'handR':.06,'wpn':.05,'cape':.04,'ce1':-.07},None);suit('K',{**Z0,'armR':.05,'lowL':-.01,'handLL':.01,'stC':.01})
for v,n,z in (('S','ce1',.075),('S','ce2',Z0['ce2']),('SA','ce3',AZ['ce3']),('F','ce1',.075),('F','ce2',FZ['ce2']),('FA','ce1',.02),('FA','ce3',.02),('B','ce1',BZ['ce1']),('B','ce3',BZ['ce3']),('BA','ce1',-.05)):cen(v,n,z)
P('cen1','K',.03,{'sk':1.},gs=16);P('cen2','K',.03,{'sk':1.},gs=16)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import mask_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,WINGS,painted=True);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    sk=dict(w=8.6,c=4.4,g=0,wind=.9,gm=.25,max=18,up=.7,taper=.93,fl=.015);st=dict(w=8.,c=3.8,g=0,wind=.8,gm=.25,max=22,up=.7,taper=.93,fl=.015);cp=dict(w=7.4,c=3.4,g=0,wind=1.1,gm=.3,max=26,up=.75,taper=.93,fl=.015);ce=dict(w=6.4,c=1.7,g=0,wind=.25,gm=.2,max=46,up=1.,taper=1.)
    CH=[dict(b=C.pc[n],**q) for n,q in [*[(n,sk) for n in HEM],('cape',cp),('stL',st),('stC',{**st,'max':10,'wind':.4}),('stR',st),*[(n,ce) for n in CEN]]]
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.22,14,.34),('head',-.34,16,.26),('halo',.42,10,.18),('armR',.22,11,.26),('armL',.26,10,.26),('lowL',.24,9,.24),('lowR',.24,9,.24),('uNa',-.14,9,.22),('uFa',-.14,9,.22),('dNa',-.12,8,.22),('dFa',-.12,8,.22),('wpn',.12,10,.24))},
        card=dict(rest=RS,keep='^(u[NF]|d[NF]|halo|hips)',aim=.42,wind=dict(idle=.6,walk=1.2,death=.1,burst=2.)),paint=dict(puppet=1,card=1),hover=dict(r=.42,a=.34,y=1.62),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    A_=[0,1];K_=[2];tip=['uNb','uFb','uNc','uFc'];X['shed']=dict(atk1=[[.86,4,['uNb','dNb'],-1,.8,A_]],atk2=[[.87,6,['uNb','uFb','dNb'],1,1.,A_]],cast=[[1.0,10,tip,0,1.4,A_]],hit=[[.03,3,['uNb','chest'],-1,.8,A_]],death=[[.05,4,tip,-1,.8,A_],[.74,8,tip,0,1.,K_],[1.5,5,tip,0,.6,K_]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','uNc','uFc','dNc','dFc','halo']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')

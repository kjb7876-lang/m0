# 대수문장 02 뼈대: 그림 없이도 세울 수 있어 동작을 빨리 시험한다(root.py 와 mtest.py 가 함께 쓴다)
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S'];ROOT=(np.zeros(2),np.array([0,.2]))
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=ROOT
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
b0=body(J)
for n,p in PAR.items():B(n,*b0[n],p)
B('halo',J['halo'],(J['halo'][0],J['halo'][1]-30),'head',z=ZH)
# 약통은 가슴에 매달려 살짝 늦게 흔들린다(뿌리는 아래, 끝은 위)
TK=dict(S=[(450,440),(428,300)],W=[(452,444),(430,304)],SR=[(485,475),(492,372)],SA=[(402,500),(418,372)],F=[(530,430),(530,300)],FR=[(565,450),(565,330)],FA=[(556,430),(556,305)],B=[(583,440),(583,300)],BR=[(600,480),(620,350)],BA=[(580,455),(566,325)])
CP=dict(S=[(470,425),(436,475),(408,522)],W=[(472,430),(440,480),(412,528)],SR=[(440,540),(370,585),(290,632)],SA=[(420,570),(350,612),(280,648)],F=[(458,425),(430,462),(405,498)],FR=[(470,470),(430,495),(395,512)],FA=[(470,430),(435,450),(400,470)],B=[(505,425),(470,462),(445,500)],BR=[(530,480),(480,520),(440,560)],BA=[(520,450),(480,490),(440,520)])
CHN=dict(c0=('sk',3),c1=('sk',3),c2=('sk',3),c3=('sk',3),md=('hips',1),hz=('chest',3),sl=('foreR',2),cp=('chest',2))
for v in JV:
    if v!='K':JV[v]['cp']=CP[v]
B('tk',*TK['S'],'chest');B('sp',J['neck'],J['top'],'head')
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
for n,(p,k) in CHN.items():C.chain(n,J[n],p,seg=k)
def pose(v,j,vw=None):
    o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50));hd=np.array(j['top'],float)-np.array(j['neck'],float);hd/=np.linalg.norm(hd);s0=np.array(J['top'],float)-np.array(J['neck'],float);dh=math.atan2(-hd[1],hd[0])-math.atan2(-s0[1],s0[0]);o['sp']=(j['neck'],j['top']);o['halo']=(j['halo'],(j['halo'][0]-30*math.sin(dh),j['halo'][1]-30*math.cos(dh)))
    for n in CHN:
        if n in j:o[n]=j[n]
    C.pt[v]={'root':ROOT};C.paint(v,**o)
for v in JV:
    if v!='S':pose(v,JV[v])
from core import CORE,axis
for v in JV:
    if v in TK and v!='S':C.paint(v,tk=TK[v])
def carry(n,a,b,pa):      # 원화 a 의 자리를 원화 b 로, 뼈 pa 가 돈 만큼 옮긴다
    aa,oa=C.mat(a,pa);ab,ob=C.mat(b,pa);r=R2(ab-aa);C.pt[b][n]=tuple(ob+r@(np.asarray(q)-oa) for q in C.pt[a][n])
B('gA',*axis('S','A'),'tk',z=-.14);B('gB',*axis('S','B'),'tk',z=-.14)
for v in JV:
    if v in CORE and v!='S':C.paint(v,**{'g'+s:axis(v,s) for s in CORE[v]})
for n in('tk','cp0','cp1','gA','gB'):carry(n,'SR','K','chest')
# 다른 원화의 조각을 빌려 매는 자리: 그 조각이 그려진 자리의 뼈
def also(n,base,view,**k):C.V[n]=view;C.pt[n]=dict(C.pt[base]);C.paint(n,**k)
w=JV['W'];also('Wl','W',C.V['W'],shL=(w['knR'],w['anR']),ftL=(w['anR'],w['toR']))
for a,v in(('Fr','F'),('Br','B')):w=JV[v];also(a,v,View(340*1.14,w['cx'],w['gy']),shR=(w['knL'],w['anL']),ftR=(w['anL'],w['toL']))
w=JV['B'];also('Bh','B',View(340*1.2,w['cx'],w['gy']),head=(w['neck'],w['top']))
C.pt['C']={'root':ROOT};C.paint('C',wpn=CV['wpn'])
for v in('S','SR','SA','F','FR'):also('Cm'+v,v,C.V['C'],md=CV['md'])
GX,GY,PT=.150,1.60,352.      # 뒤에서 본 약통: 유리통 가운데의 자리(m)와 크기
def tkview(xg,sx):return View(PT,xg-sx*GX*PT,262+GY*PT*math.cos(EL))
C.V['Ct']=tkview(377,-1);C.pt['Ct']=dict(C.pt['B']);q9=D['tka_C'] if 'D' in globals() and 'tka_C' in D else None;xf=2*q9['x0']+q9['im'].shape[1]-377 if q9 is not None else 400
C.V['Cu']=tkview(xf,1);C.pt['Cu']=dict(C.pt['B'])
q=[C.V['Ct'](p) for p in axis('C','A')];mx=lambda p:(2*(377+xf)/2-p[0],p[1]);q2=[C.V['Cu'](mx(p)) for p in axis('C','A')]      # 뒤에서 본 두 통의 약물
R.add('gC',np.r_[q[0],.165],np.r_[q[1],.165],'tk');R.add('gD',np.r_[q2[0],.165],np.r_[q2[1],.165],'tk')
for v in JV:C.pt[v]['gC']=tuple(q);C.pt[v]['gD']=tuple(q2)
for v in('BR','BA'):
    for n in('gC','gD'):carry(n,'B',v,'chest')
for a in('Ct','Cu'):C.pt[a]['gC']=tuple(q);C.pt[a]['gD']=tuple(q2)
cl=dict(w=9.0,c=4.4,g=0,wind=.65,gm=.3,max=16,up=.75,taper=.93,fl=.015)
CH=[dict(b=C.pc[n],**q) for n,q in [('c0',{**cl,'w':10.,'max':13}),('c1',{**cl,'max':14}),('c2',{**cl,'w':8.2,'c':3.9,'max':20,'wind':.9}),('c3',{**cl,'w':7.8,'c':3.7,'max':22,'wind':1.,'fl':.02}),('md',dict(w=7.4,c=1.5,g=0,wind=.15,gm=.7,max=34,up=1.,taper=1.,fl=0.)),('hz',dict(w=7.6,c=2.6,g=0,wind=.4,gm=.4,max=20,up=.8,taper=.97,fl=0.)),('sl',dict(w=8.4,c=3.4,g=0,wind=.7,gm=.35,max=22,up=.8,taper=.95,fl=.015)),('cp',dict(w=9.,c=4.,g=0,wind=.6,gm=.3,max=14,up=.6,taper=.95,fl=.012))]]
CI={n:i for i,n in enumerate(CHN)}

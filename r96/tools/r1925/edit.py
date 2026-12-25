# 어긋난 조각만 고치는 곳(pcs.py 가 읽는다)
for n in ('head','sig','vent','tri','lamp','pk','torso','cA','armR','foreR','handR','armL','foreL','handL','tA','tB','tC','tD','sk','st','fl'):EDIT[('W',n)]=dict(like=('S',n))   # 큰 원화(W)의 빛깔을 시트(S)에 맞춘다
for v in JV:
    for n,d in (('tri',12),('lamp',12),('vent',18)):EDIT.setdefault((v,n),{})['d']=d
EDIT[('W','pk')].update(d=18,under=[[(585,300),(640,352),(700,420),(760,452),(830,452),(872,428),(892,392),(895,350),(884,300),(850,256),(760,242),(660,262)]])
EDIT[('F','pk')].update(d=18,under=[[(560,470),(600,530),(660,575),(712,585),(765,575),(822,530),(850,480),(800,420),(712,395),(625,420)]]) if ('F','pk') in EDIT else EDIT.update({('F','pk'):dict(d=18,under=[[(560,470),(600,530),(660,575),(712,585),(765,575),(822,530),(850,480),(800,420),(712,395),(625,420)]])})
for v in ('S','W','SP','SA'):EDIT.setdefault((v,'armL'),{}).update(over=['head'],d=40)
for v in JV:
    if v[0]!='B':EDIT.setdefault((v,'pk'),{})['over']=['head','torso','cA','cB']
EDIT[('SP','shinR')]=dict(d=58)
for v in ('B','BP'):
    for s in 'RL':EDIT[(v,'shin'+s)]=dict(d=62)
    EDIT[(v,'torso')]=dict(d=60)
EDIT[('BA','torso')]=dict(d=60)
# 옆 원화의 다리: 치마 밑으로 부채처럼 퍼지지 않고 바짓가랑이 모양으로만 이어지게 다각형으로 적는다
EDIT[('S','thighR')]=dict(d=8,under=[[(518,772),(630,772),(612,880),(580,985),(566,1012),(446,1012),(438,985),(458,890)]])
EDIT[('S','shinR')]=dict(d=8,under=[[(446,985),(560,985),(552,1045),(532,1098),(442,1098),(434,1045)]])
EDIT[('S','thighL')]=dict(d=8,under=[[(620,772),(742,772),(752,880),(762,960),(745,1010),(655,1010),(640,960),(628,880)]])
EDIT[('S','shinL')]=dict(d=8,under=[[(640,985),(752,985),(735,1050),(722,1095),(638,1095),(632,1045)]])

for v in ('S','W','SP','SA','F','FP','FA'):EDIT.setdefault((v,'torso'),{})['over']=['head','sig','cA','cB','armR','armL','st']   # 옆·앞에서 등짐 쪽으로 새어 나가지 않게
# 옆 원화의 뒷자락: 팔·몸통 밑으로는 자라지 않게(자라면 팔이 움직일 때 검은 혹이 드러난다). 자락끼리만 겹친다
for v in ('S','W','SP','SA'):
    for n,o in (('tA',['sk']),('tB',['tA','tC','sk']),('tC',['tA','sk']),('tD',['tB','tC','sk'])):EDIT.setdefault((v,n),{})['over']=o
EDIT[('W','pk')]['drop']=[[(960,440),(1000,430),(1000,475),(955,475)]]   # 밧줄 오른쪽 끝의 밝은 티
EDIT[('FP','torso')]['keep']=[[(636,468),(714,468),(714,562),(690,585),(640,590)]]   # 두건 옆으로 내려온 밧줄 멜빵(손에 가려 떨어져 보이는 조각)
CL=['sk','fl','st','tA','tB','tC','tD','torso']
EDIT[('F','hem')]=dict(d=34,over=CL,under=[[(560,900),(800,900),(800,1050),(716,1062),(640,1062),(560,1050)]])   # 다리 뒤로 늘어진 갈색 판이 생기지 않게 치마 밑으로만

for v,o in (('FP',CL),('FA',CL),('B',CL),('BP',CL)):EDIT.setdefault((v,'hem'),{}).update(d=34,over=o)
# 팔: 덮개 밑으로 뿔처럼 휘어 자라지 않게, 어깨·팔꿈치 마디 둘레의 둥근 통 모양으로만 잇는다(팔을 치켜들면 그 안쪽이 드러난다)
def limb(v,n,a,b,ra,rb,ext):
    """a→b 로 가늘어지는 통(b 쪽으로 ext m 더) 가운데 덮은 조각에 가려진 자리"""
    O=ORDER[v];z=np.load(f'/tmp/b72/w/{v}_lab.npz');nm=[str(x) for x in z['n']];l=z['l']
    if n not in nm:return []
    k=PX[v];a,b=np.array(a,float),np.array(b,float);d=(b-a)/max(np.linalg.norm(b-a),1);b=b+d*ext*k;yy,xx=np.mgrid[0:l.shape[0],0:l.shape[1]];L=np.linalg.norm(b-a);t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/L,0,1);r=np.hypot(xx-(a[0]+d[0]*L*t),yy-(a[1]+d[1]*L*t));m=r<=(ra+(rb-ra)*t)*k
    own=l==nm.index(n);up=[nm.index(q) for q in O[:O.index(n)] if q in nm];g=cv2.morphologyEx((m&np.isin(l,up)|own).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))>0;g=g&~own;c=(g|own).astype(np.uint8);_,lb=cv2.connectedComponents(c);keep=np.unique(lb[own]);g=g&np.isin(lb,keep)
    g=g|(own&(edt(own)<=6));g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));g=cv2.GaussianBlur(g.astype(np.float32),(0,0),2.)>.5;c,_=cv2.findContours(g.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k9[::5]] for k9 in c if len(k9)>42]
for v in JV:
    for s in 'RL':
        q=JV[v];EDIT.setdefault((v,'arm'+s),{}).update(d=0,under=limb(v,'arm'+s,q['el'+s],q['sh'+s],.085,.088 if s=='L' and v in('S','W','SP','SA') else .125,.0 if s=='L' and v in('S','W','SP','SA') else .05));EDIT[(v,'arm'+s)].pop('over',None)
        EDIT.setdefault((v,'fore'+s),{}).update(d=0,under=limb(v,'fore'+s,q['wr'+s],q['el'+s],.058,.066,.018))

# 뒤 원화의 등: 짐 모양대로 솟은 판 대신 어깨 줄에 맞춘 등만 짐 밑에 깐다
def under_all(v,n,P):
    """다각형 P 가운데 n 보다 앞 조각에 가려진 자리"""
    O=ORDER[v];z=np.load(f'/tmp/b72/w/{v}_lab.npz');nm=[str(x) for x in z['n']];l=z['l'];own=l==nm.index(n);q9=poly(dense(P),l.shape)>.5;g=q9&np.isin(l,[nm.index(q) for q in O[:O.index(n)] if q in nm]);g=g|(own&(edt(own)<=6)&(edt(~q9)<=(6 if v[0]=='B' else 999)));g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));g=cv2.GaussianBlur(g.astype(np.float32),(0,0),2.)>.5;c,_=cv2.findContours(g.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);return [[tuple(map(float,q[0])) for q in k9[::5]] for k9 in c if len(k9)>42]
for v,P in (('B',[(455,560),(480,505),(530,470),(585,450),(612,432),(655,432),(690,452),(745,475),(795,515),(812,570),(780,640),(700,668),(560,668),(480,640)]),('BP',[(410,570),(440,515),(510,478),(590,458),(640,444),(705,444),(745,470),(815,520),(862,590),(850,640),(770,668),(600,668),(500,650),(430,620)])):EDIT[(v,'torso')]=dict(d=0,under=under_all(v,'torso',P))

# 뒤 원화의 다리: 치마 밑에서 갈퀴처럼 퍼지지 않고 바짓가랑이 통으로만 무릎 위까지 잇는다
for v in ('B','BP','BA'):
    for s in 'RL':q=JV[v];EDIT[(v,'shin'+s)]=dict(d=0,under=limb(v,'shin'+s,q['an'+s],q['kn'+s],.10,.125,.26 if v=='B' else .12))
EDIT[('B','tD')]=dict(d=0,under=limb('B','tD',(452,950),(518,868),.105,.07,.0))   # 치마 밑에서 버섯처럼 퍼지지 않게(옆으로 쓰러질 때 드러난다)
# 옆 원화의 몸통 속: 두건 뒤로 귀처럼, 팔 뒤로 원반처럼 부풀지 않게 가슴 줄을 따라 그린 자리만
for v,P in (('S',[(520,520),(560,474),(604,444),(640,444),(690,450),(735,470),(762,505),(776,560),(778,615),(766,655),(745,676),(690,650),(560,700),(520,650),(505,585)]),('SA',[(560,600),(600,562),(660,540),(720,540),(785,565),(828,620),(845,680),(832,740),(800,785),(720,800),(640,760),(590,700)]),('SP',[(545,640),(600,602),(660,580),(720,578),(780,602),(822,655),(836,715),(824,770),(790,808),(700,820),(620,770),(560,710)])):EDIT[(v,'torso')]=dict(d=0,under=under_all(v,'torso',P))
for v in ('S','W','SP','SA'):q=JV[v];EDIT[(v,'armR')].update(under=limb(v,'armR',q['elR'],q['shR'],.085,.092,.0))
EDIT[('F','hem')]=dict(d=0,under=limb('F','hem',(686,1035),(692,930),.065,.15,.0))   # 다리 사이로 갈색 판이 보이지 않게 가운데 자락만
EDIT[('FA','tD')]=dict(d=0,under=limb('FA','tD',(425,955),(488,868),.095,.09,.0))   # 왼쪽으로 새까맣게 번지던 속
EDIT[('FP','torso')].update(d=0,under=under_all('FP','torso',[(600,600),(640,560),(700,548),(850,548),(900,580),(912,660),(890,730),(850,765),(760,775),(650,765),(600,690)]))   # 두건 뒤로 솟던 속 조각 없이 가슴만
for s in 'RL':q=JV['B'];EDIT[('B','arm'+s)].update(under=limb('B','arm'+s,q['el'+s],q['sh'+s],.085,.095,.0))   # 뒤에서 본 어깨: 두 손을 앞으로 모을 때 어깨 끝이 원반처럼 나오지 않게
# 옆 원화의 망토 뒷자락: 가까운 팔 뒤로 어깨까지 이어지는 줄을 따라서만 잇는다(팔이 움직일 때 자락이 지느러미처럼 따로 서지 않게)
BACK=dict(S=dict(tA=[(426,697),(470,634),(505,585),(545,590),(565,640),(585,700),(560,745),(500,745),(466,742)],tB=[(496,738),(545,700),(590,712),(610,760),(590,812),(530,818),(508,792)]),
 W=dict(tA=[(435,618),(500,586),(560,556),(620,560),(640,620),(610,668),(540,672),(487,666),(455,668)],tB=[(485,664),(560,660),(610,650),(655,690),(662,745),(600,775),(560,748),(540,692)]),
 SP=dict(tA=[(452,760),(520,727),(590,694),(650,700),(665,760),(640,818),(560,814),(520,802),(472,815)],tB=[(525,800),(580,800),(640,790),(692,820),(692,872),(640,892),(600,868),(576,848)]),
 SA=dict(tA=[(420,632),(500,618),(560,612),(620,625),(650,680),(620,727),(540,730),(482,722),(440,690)],tB=[(482,724),(545,722),(600,720),(652,740),(652,788),(600,794),(548,790),(530,762)]))
for v,q in BACK.items():
    for n,P in q.items():EDIT.setdefault((v,n),{})['under']=under_all(v,n,P)

# 뒤 원화의 등: 밧줄 고리 사이로 보이는 진짜 천 조각들을 그대로 살린다(메운 천으로 덮지 않는다)
for v,P in (('B',[(600,405),(805,405),(805,655),(525,655),(525,505),(600,505)]),('BP',[(545,470),(745,470),(745,625),(500,625),(500,550),(545,500)]),('BA',[(575,318),(845,318),(845,440),(640,515),(575,515)])):EDIT[(v,'torso')]['keep']=[P]
EDIT.setdefault(('B','pk'),{})['add']=[[(551,434),(566,436),(584,452),(584,498),(570,500),(551,492)]]   # 신호등 옆면과 밧줄 사이의 그늘: 등이 아니라 짐에 붙은 자리
# 앞·옆 원화의 가슴에서 신호·팔에 가려 떨어져 보이는 진짜 천 조각들도 그대로 살린다
for v,P in (('S',[(715,495),(785,495),(785,585),(715,585)]),('W',[(830,405),(950,405),(950,540),(830,540)]),('SP',[(778,668),(840,668),(840,778),(778,778)]),('SA',[(783,644),(836,644),(836,738),(783,738)]),('FP',[(540,642),(782,642),(782,782),(540,782)]),('FA',[(650,620),(768,620),(768,728),(650,728)])):EDIT[(v,'torso')].setdefault('keep',[]).append(P)
EDIT.setdefault(('FP','cA'),{})['keep']=[[(465,668),(515,668),(515,748),(465,748)]]
# 앞 원화의 치마폭: 손에 가려진 자리는 외투 허리선을 따라 그린 만큼만(두 팔을 벌리면 손 모양대로 불룩한 검은 주머니가 드러난다)
for n,P in dict(fl=[(690,700),(735,655),(800,655),(824,700),(838,760),(850,800),(857,830),(858,850),(840,868),(780,880),(690,960),(610,930),(640,830),(690,740)],
 sk=[(590,690),(640,680),(760,690),(770,720),(745,800),(700,900),(690,965),(630,960),(600,880),(562,870),(545,840),(532,805),(538,770),(560,738)],
 tA=[(500,798),(528,772),(556,748),(600,760),(600,830),(575,868),(540,880),(500,882)],
 tC=[(500,872),(530,846),(570,822),(612,830),(622,880),(602,940),(560,962),(510,955)],
 tB=[(812,775),(850,778),(867,812),(880,853),(862,900),(850,960),(835,1015),(790,1000),(768,940),(778,860)]).items():EDIT.setdefault(('F',n),{}).update(d=0,under=under_all('F',n,P));EDIT[('F',n)].pop('over',None)
# 등짐의 표지들: 밧줄에 가린 모서리는 판 모양(볼록 껍질·타원)대로만 잇는다(판이 따로 까딱일 때 둘레에 잿빛 부스러기가 드러나지 않게)
def hull(v,n,el=0,out=0.):
    z=np.load(f'/tmp/b72/w/{v}_lab.npz');nm=[str(x) for x in z['n']];m=(z['l']==nm.index(n)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);h=cv2.convexHull(max(c,key=cv2.contourArea))
    if el:
        (cx,cy),(a,b),t=cv2.fitEllipse(h);h=cv2.ellipse2Poly((int(cx*8),int(cy*8)),(int(a*4+out*8),int(b*4+out*8)),int(t),0,360,8).reshape(-1,1,2)/8.
    return [tuple(map(float,q[0])) for q in h]
for v in ('W','F','B'):
    for n in ('tri','lamp','vent'):EDIT[(v,n)].update(d=0,under=under_all(v,n,hull(v,n,n=='vent')));EDIT[(v,n)].pop('over',None)
EDIT[('FA','thighL')]=dict(d=0,under=limb('FA','thighL',JV['FA']['knL'],JV['FA']['hpL'],.13,.13,.0))   # 내디딘 허벅지: 오른쪽 자락 밖으로 바지 속이 비어져 나오지 않게 가랑이 통으로만
# 앞·뒤·찌르기 원화의 허벅지: 버섯처럼 퍼진 속(치마가 들리면 소매 끝 같은 부스러기로 드러난다) 대신 엉덩이까지 이어지는 가랑이 통으로만
for v,ss_ in (('F','RL'),('FP','RL'),('FA','R'),('BA','RL'),('SA','R')):
    for s in ss_:q=JV[v];EDIT[(v,'thigh'+s)]=dict(d=0,under=limb(v,'thigh'+s,q['kn'+s],q['hp'+s],.135,.15,.0))

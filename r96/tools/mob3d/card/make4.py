"""수문장 밖의 몹(순서표 119, 150~252). 번호 → 원화 폴더는 순서표에서 읽는다"""
import sys;sys.path.insert(0,'/tmp/w/kit/card')
from mo3 import *;import csv
R={int(r[0]):r for r in list(csv.reader(open('/mnt/project-files/r1590/순서표/몹-순서표.csv',encoding='utf-8-sig')))[1:]}
LG=dict(kind='legs',walk=.96,reach=.34,flat=.42,swap=(.44,.76));QD=dict(kind='quad',walk=.9,reach=.40,flat=.60);RB=dict(kind='robe',walk=1.,reach=.42,flat=.40);HP=dict(kind='heap',walk=.96,reach=.40,flat=.46,bend=16.);HG=dict(kind='hang',walk=1.04,reach=.40,flat=.40);RK=dict(kind='rock',walk=1.,reach=.40,flat=.42,bend=14.)
O={14:{**LG,'reach':.34},15:LG,16:LG,18:LG,19:LG,20:LG,21:LG,23:{**RB,'flat':.48},25:LG,26:LG,27:LG,28:LG,31:RB,32:RB,33:LG,52:RB,100:{**RB,'reach':.34},180:RB,181:HP,182:RK,183:RB,184:RK,185:HP,186:{**QD,'leg':.36},187:RK,201:LG,331:LG,56:QD,57:RK,58:RK,59:{**QD,'flat':.42},60:RK,61:QD,321:{**QD,'leg':.36,'pull':.08},62:LG,65:LG,69:LG,70:{**QD,'flat':.42},71:LG,85:LG,91:HP,92:QD,93:HP,94:LG,95:LG,99:RB,119:{**LG,'home':1,'reach':.46},150:HG,152:LG,153:RB,154:RK,155:HG,156:{**RB,'down':.30},158:RB,159:RB,161:{**RK,'over':1.,'home':1,'reach':.54},162:{**RB,'flat':.48},163:{**LG,'stride':.20,'down':.32},164:HG,165:{**HG,'flat':.52},166:RB,167:RB,171:HG,175:{**LG,'stride':.34,'flat':.58},190:HP,193:{**LG,'flat':.58},199:QD,200:{**LG,'down':.32},203:{**LG,'down':.40,'stride':.14},205:{**LG,'lift':-.01,'stride':.18},207:RB,208:LG,220:{**LG,'flat':.50},227:{**QD,'stride':.20,'leg':.34},231:RB,233:{**HG,'up':.44},235:{**QD,'stride':.20},238:RB,239:{**LG,'stride':.44},240:QD,241:{**LG,'reach':.46,'tip':.99},246:RB,249:{**QD,'stride':.26,'tip':1.07},252:LG}
# 이름이 같은데 원화가 다른 몹(시간핵의 명령 파동 1·3): 번호는 순서표 번호×10+순서
for n,a in((1501,'r1395/105-kair03-timecore-order-wave-1'),(1502,'r1395/106-kair03-timecore-order-wave-3')):R[n]=['']*7+[a];O[n]=RB
# 순서표가 게임이 쓰지 않는 원화를 가리킨 몹(zc/artchk.cjs 로 찾음)
R[158][7]='r1390/03-shadow-without-white'
exec(open('/tmp/w/kit/card/extra.py').read())
NEW={180,181,182,183,184,185,186,187,201,331,321}
TONE={};COOL={}
IDLE={321,15,18,19,21,23,25,26,27,28,331,193,199,200,203,205,207,208,220,227,233,235,238,239,241,246,252}# 걷는 그림 첫 칸이 큰 걸음이라 선 그림을 따로 쓰는 몹(zc/idiou.py 로 겹침 .80 아래)
VS={119:dict(S=1.13,F=1.13,B=1.13)};DY={159:.10}# VS 보기마다 크기, DY 원화를 내리는 높이(m)
START={28:'5',200:'0',331:'1'}# 걷기 시작 칸을 손으로 고를 몹(글자 하나)
for n,q in {14:dict(tip=.94),186:dict(tip=1.08),20:dict(stride={'F':.20,'B':.24}),65:dict(stride={'F':.20}),69:dict(stride={'B':.20}),95:dict(stride={'B':.42}),56:dict(pull=.24,stride={'F':.24,'B':.12}),33:dict(tip=1.15,swap=(.44,.58)),93:dict(pull=.2,tip=1.27,swap=(.44,.84)),171:dict(down=.44),61:dict(pull=.14,leg=.34),59:dict(pull=.16),70:dict(tip=1.21,pull=.26),91:dict(pull=.36),181:dict(pull=.2),185:dict(pull=.14),28:dict(stride={'F':.24}),119:dict(pull=.03),199:dict(pull=.05),205:dict(pull=.03),227:dict(pull=.08),241:dict(pull=.03),246:dict(pull=.03),252:dict(pull=.03),235:dict(pull=.10),240:dict(pull=.09),249:dict(pull=.09),184:dict(topple=1),85:dict(stride={'F':.20},pull=.03),187:dict(topple=1),182:dict(topple=0),158:dict(down=.34)}.items():O[n]={**O[n],**q}
# 심사 권고(12-25): 겨눔을 몸 구조마다 다르게. 이미 통과한 몹은 빼고
PASS={150,1501,1502,152,153,154,155,156,158,161,162,163,165,166,167,171,175}
PR=dict(legs=('coil','twist','rise'),quad=('pounce',),robe=('billow','gather'),rock=('squash',),hang=('swing',))
for n in O:
    l=PR.get(O[n].get('kind'));
    if l and n not in PASS:O[n]={'prep':l[n%len(l)],**O[n]}
# 판자처럼 기울지 않게(R2320): 몹마다의 겨눔. 웅크림 = 무릎을 앞으로 굽히고 윗몸을 앞으로 숙임, 젖힘 = 엉덩이는 그 자리, 허리만 뒤로
CR,HV,AR=(.28,.12,.10,-10.,.31,-.02),(.26,.06,.09,-8.,.31,-.02),(.16,.12,.02,17.,.21,.02)# 뒤로 한 걸음 물러 딛고 웅크린다(발도 함께 물러남)
FD={14:CR,15:HV,16:CR,18:HV,19:CR,20:AR,21:HV,25:AR,26:AR,27:HV,28:CR,33:HV,62:CR,65:HV,69:CR,71:AR,85:AR,331:HV}
for n,q in FD.items():O[n]={**O[n],'fold':q}
FB={205:dict(F=1,B=1),23:dict(F=1,B=1)}
def dense(k,a):
    """233: 신발을 잇는 가는 끈을 또렷하게 하고 가까운 빈틈을 어두운 색으로 메워 한 덩어리로 보이게"""
    al=a[...,3];al=np.clip(al.astype(np.float32)*1.9,0,255).astype(np.uint8);m=(al>70).astype(np.uint8);c=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)))
    f=(c>0)&(m==0);a=a.copy();a[...,3]=al;a[f]=(30,26,30,255);return a
FIX={233:dense}
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        o=O[n];w=o['kind'] in('legs','quad');c=Card(R[n][7],tone=TONE.get(n,(.76,1.,.89)),cool=COOL.get(n,.72),rima=.05,walk=w,step=16 if n in(249,33) else 13 if w else 9,keep={207:900,208:2600}.get(n,60),flip=n in(171,175),lk=looks(n),vs=VS.get(n,{}),fix=(lambda k,a:cv2.warpAffine(a,np.float32([[1,0,0],[0,1,DY[n]*KG]]),(512,512))) if n in DY else FIX.get(n),fb=FB.get(n),idle=START.get(n,True) if n in IDLE else False);m=Mob(c,**{'headup':.8,**o});CL,sw=m.clips();m.report(CL);c.save(f'/tmp/w/g3/'+(f'gate{n}' if n>=119 and n not in NEW else f'm{n}')+'.glb',CL,sw)

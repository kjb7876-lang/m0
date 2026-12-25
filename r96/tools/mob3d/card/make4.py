"""수문장 밖의 몹(순서표 119, 150~252). 번호 → 원화 폴더는 순서표에서 읽는다"""
import sys;sys.path.insert(0,'/tmp/w/kit/card')
from mo3 import *;import csv
R={int(r[0]):r for r in list(csv.reader(open('/mnt/project-files/r1590/순서표/몹-순서표.csv',encoding='utf-8-sig')))[1:]}
LG=dict(kind='legs',walk=.96,reach=.34,flat=.42,swap=(.44,.76));QD=dict(kind='quad',walk=.9,reach=.40,flat=.60);RB=dict(kind='robe',walk=1.,reach=.42,flat=.40);HP=dict(kind='heap',walk=.96,reach=.40,flat=.46,bend=16.);HG=dict(kind='hang',walk=1.04,reach=.40,flat=.40);RK=dict(kind='rock',walk=1.,reach=.40,flat=.42,bend=14.)
O={119:{**LG,'home':1,'reach':.46},150:HG,152:LG,153:RB,154:RK,155:HG,156:{**RB,'down':.30},158:RB,159:RB,161:{**RK,'over':1.,'home':1,'reach':.54},162:{**RB,'flat':.48},163:{**LG,'stride':.20,'down':.32},164:HG,165:{**HG,'flat':.52},166:RB,167:RB,171:HG,175:{**LG,'stride':.34,'flat':.58},190:HP,193:{**LG,'flat':.58},199:QD,200:{**LG,'down':.32},203:{**LG,'down':.40,'stride':.14},205:{**LG,'lift':-.01,'stride':.18},207:RB,208:LG,220:{**LG,'flat':.50},227:{**QD,'stride':.20},231:RB,233:{**HG,'up':.44},235:{**QD,'stride':.20},238:RB,239:{**LG,'stride':.44},240:QD,241:{**LG,'reach':.46,'tip':.99},246:RB,249:{**QD,'stride':.26,'tip':1.07},252:LG}
# 이름이 같은데 원화가 다른 몹(시간핵의 명령 파동 1·3): 번호는 순서표 번호×10+순서
for n,a in((1501,'r1395/105-kair03-timecore-order-wave-1'),(1502,'r1395/106-kair03-timecore-order-wave-3')):R[n]=['']*7+[a];O[n]=RB
TONE={};COOL={}
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        o=O[n];w=o['kind'] in('legs','quad');c=Card(R[n][7],tone=TONE.get(n,(.76,1.,.89)),cool=COOL.get(n,.72),rima=.05,walk=w,step=16 if n==249 else 13 if w else 9,keep={207:900,208:2600}.get(n,60),flip=n in(171,175),lk=looks(n),vs={});m=Mob(c,**{'headup':.8,**o});CL,sw=m.clips();m.report(CL);c.save(f'/tmp/w/g3/gate{n}.glb',CL,sw)

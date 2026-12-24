"""수문장 밖의 몹(순서표 119, 150~252). 번호 → 원화 폴더는 순서표에서 읽는다"""
import sys;sys.path.insert(0,'/tmp/w/kit/card')
from mo3 import *;import csv
R={int(r[0]):r for r in list(csv.reader(open('/mnt/project-files/r1590/순서표/몹-순서표.csv',encoding='utf-8-sig')))[1:]}
LG=dict(kind='legs',walk=.96,reach=.34,flat=.42,swap=(.44,.76));QD=dict(kind='quad',walk=.9,reach=.40,flat=.60);RB=dict(kind='robe',walk=1.,reach=.42,flat=.40);HP=dict(kind='heap',walk=.96,reach=.40,flat=.46,bend=16.);HG=dict(kind='hang',walk=1.04,reach=.40,flat=.40);RK=dict(kind='rock',walk=1.,reach=.40,flat=.42,bend=14.)
O={119:{**LG,'home':1,'reach':.46},150:HG,152:LG,153:RB,154:RK,155:HG,156:{**RB,'down':.30},158:RB,159:RB,161:{**RK,'over':1.,'home':1,'reach':.54},162:{**RB,'flat':.48},163:{**LG,'stride':.20,'down':.32},164:HG,165:{**HG,'flat':.52},166:RB,167:RB,171:HG,175:{**LG,'stride':.34,'flat':.58},190:HP,193:{**LG,'flat':.58},199:QD,200:{**LG,'down':.32},203:{**LG,'down':.40,'stride':.14},205:{**LG,'lift':-.01,'stride':.18},207:RB,208:LG,220:{**LG,'flat':.50},227:{**QD,'stride':.20},231:RB,233:{**HG,'up':.44},235:{**QD,'stride':.20},238:RB,239:{**LG,'stride':.44},240:QD,241:{**LG,'reach':.46},246:RB,249:{**QD,'stride':.26},252:LG}
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        o=O[n];w=o['kind'] in('legs','quad');c=Card(R[n][7],tone=(.9,1.,.97),rima=.34,walk=w,step=16 if n==249 else 13 if w else 9,keep={207:900,208:2600}.get(n,60),flip=n==175);m=Mob(c,**o);CL,sw=m.clips();m.report(CL);c.save(f'/tmp/w/g3/gate{n}.glb',CL,sw)

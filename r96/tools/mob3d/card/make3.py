import sys;sys.path.insert(0,'/tmp/w/kit/card')
from mo3 import *;from prev import dirof
SN=dict(kind='snake',walk=.96,reach=.30,flat=.46,bend=58.,fall=1);HP=dict(kind='heap',walk=.96,reach=.40,flat=.52,bend=16.);RB=dict(kind='robe',walk=1.,reach=.42,flat=.40);AR=dict(kind='armor',walk=.96,reach=.40,flat=.40);HG=dict(kind='hang',walk=1.04,reach=.40,flat=.36)
O={19:HP,20:{**HG,'tip':1.06},21:{**RB,'kind':'wing','tip':.95},22:{**RB,'trail':.20},23:RB,24:dict(kind='rock',walk=1.,reach=.40,flat=.42,bend=14.),25:{**SN,'bend':22.,'tip':1.10},26:SN,27:HG,28:{**SN,'bend':34.,'tip':1.08},29:HG,30:{**SN,'bend':20.,'flat':.48,'down':.28},31:{**HP,'flat':.46,'down':.30},32:RB,33:HG,34:{**HP,'flat':.46},35:RB,36:{**SN,'bend':24.,'flat':.42},37:{**AR,'flat':.52},38:{**AR,'up':.36},39:{**HP,'flat':.42},40:HG,41:RB,42:{**HG,'reach':.62,'flat':.50},43:AR,44:RB,45:AR,46:RB,47:RB,48:RB}
TONE={21:(.70,1.,np.float32([1.00,.90,.80]))};COOL={21:.60};VS={25:{'S':.88}}
PASS={19,21,23,24,26,27,29,30}# 심사를 통과한 모델: 다시 짓지 않는다(2026-12-24 판 mo3·card3 로 지음, 해시는 README)
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        if n in PASS:print(n,'통과한 모델이라 그대로 둠');continue
        c=Card(dirof(n),tone=TONE.get(n,(.76,1.,.89)),cool=COOL.get(n,.72),rima=.05,lk=looks(n),vs=VS.get(n,{}));m=Mob(c,**{'headup':.8,**O[n]});CL,sw=m.clips();m.report(CL);os.makedirs('/tmp/w/g3',exist_ok=True);c.save(f'/tmp/w/g3/gate{n}.glb',CL,sw)

"""동작을 다시 굽지 않고 정보(불·불티·부스러기)만 바꿔 끼운다: python3 xpatch.py (보기용. 마지막에는 root.py 로 다시 짓는다)"""
from paths28 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
import struct,json,pickle,re
sys.argv=['x'];b=open(OUT9+'/out/root.glb','rb').read();L,=struct.unpack('<I',b[12:16]);J=json.loads(b[20:20+L]);rest=b[20+L:]
import boss_mo as MO,fx as FXA;R=pickle.load(open(OUT9+'/rig.pkl','rb'));FP=FXA.pieces()
class At:      # 이미 있는 그림판 자리를 그대로 쓴다
    def __init__(s,F):s.F=F
    def uv(s,n,u,v):
        r=s.F[n[2:]];return (r[0]+(r[2]-r[0])*u,r[3]+(r[1]-r[3])*v)
def walk(o):
    if isinstance(o,dict):
        if 'flames' in o:MO.extra(o,At(dict(o['fire'])),R,FP)
        for v in list(o.values()):walk(v)
    elif isinstance(o,list):
        for v in o:walk(v)
walk(J);j=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(OUT9+'/out/root.glb','wb').write(b[:8]+struct.pack('<I',20+len(j)+len(rest))+struct.pack('<I',len(j))+b[16:20]+j+rest);print('정보만 바꿈')

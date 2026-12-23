# 자료 만들기: python3 build.py → samong-set-r1620-data.js + 묶음 그림(쓰는 조형물만 담는다)
import sys,json,os,glob,re
sys.path.insert(0,'/tmp/w/sets');sys.path.insert(0,'/tmp/w/bl')
from setkit import *;from pack import pack,cordfade
import z_s01,z_rg
FIN='/tmp/w/bl/fin';OUT='/tmp/w/bl/atlas';URL='assets/r1620/atlas'
def tab(name):
    r=[]
    for f in sorted(glob.glob(f'{FIN}/{name}_[0-9]*.json'),key=lambda p:int(re.findall(r'_(\d+)\.json',p)[0])):
        m=json.load(open(f));r.append((m['name'],*m['at']))
    return r
#  조형물 이름 → 묶음 그림. 여러 구역이 함께 쓰는 문·뿌리·가구는 따로 묶는다
PACK=[(r'g_(door|opendoor|rootdoor|root)','gdoor'),(r'g_','gset'),(r'([a-z]+\d*)_',None)]
def packof(k):
    for r,n in PACK:
        m=re.match(r,k)
        if m:return n or m.group(1)
#  천장에서 내려온 것은 줄이 어둠 속으로 옅어진다 / 벽·천장에 달린 것은 발밑 그늘이 없다
HANG={r's01_clock':.6};NOFOOT=r's01_clock|g_frame'
zones=[z_s01.z3(tab('s01_table')),z_rg.z11()]
lk=lambda f,fl=0xffffff,w=0xffffff,**k:{'file':f,'dir':'assets/r1620/tiles/','floor':fl,'wall':w,**k}
LOOK={'sz115-S01-3':lk('roseparlor'),'sz115-RG-11':lk('clinic')}
if __name__=='__main__':
    used=sorted({q[0] for z in zones for q in z.d['props']});groups={}
    for k in used: groups.setdefault(packof(k),[]).append(k)
    for f in glob.glob(OUT+'/*'): os.remove(f)
    packs=[pack(n,ks,2,OUT,URL,post={k:cordfade(v) for k in ks for r,v in HANG.items() if re.match(r,k)},foot={k:[] for k in ks if re.match(NOFOOT,k)}) for n,ks in sorted(groups.items())]
    dump(zones,packs,LOOK,'/tmp/w/dev/samong-set-r1620-data.js',shade={'a':.55,'soft':.26},filt='saturate(.86) brightness(.92)')

"""담아 둔 그물(cache/mesh.pkl)에 동작을 구워 out/root.glb 로. ONLY=atk1,hitS 처럼 적으면 그 동작만 다시 굽고 나머지는 지난번 것을 쓴다"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from hcard import *
import pickle,os,io,time,json
import boss_mo as MO
t0=time.time()
def load_():
    C=pickle.load(open(OUT9+'/cache/mesh.pkl','rb'));return C,MO.HKin(C,[],painted=True)
def one(q):return q,MO.clip(KK,*q)
def main():
    global KK
    C,KK=load_();R=C.R;at=C.at;KP_,SK,STR=(C.CFG[k] for k in('KP_','SK','STR'))
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.74,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    kc=dict(w=6.6,c=2.6,g=0,wind=1.3,gm=.3,max=26,up=.55,taper=.93,fl=.02);sc=dict(w=7.6,c=3.2,g=0,wind=1.0,gm=.3,max=22,up=.6,taper=.93,fl=.015);dc=dict(w=7.,c=2.4,g=0,wind=.7,gm=.3,max=40,up=.9,taper=.95);tc=dict(w=6.4,c=1.7,g=0,wind=.4,gm=.3,max=50,up=1.,taper=1.)
    CH=[dict(b=C.pc[n],ph=round(.9*i,2),**kc) for i,n in enumerate(KP_+['k4'])]+[dict(b=C.pc[n],ph=round(4+.7*i,2),**sc) for i,n in enumerate(SK)]+[dict(b=C.pc['drN'],**dc),dict(b=C.pc['drF'],**dc)]+[dict(b=C.pc[n],**tc) for n in STR];MO.CI={n:i for i,n in enumerate(KP_+['k4']+SK+['drN','drF']+STR)}
    f=OUT9+'/cache/clips.pkl';old=pickle.load(open(f,'rb')) if os.path.exists(f) else {};on=[x for x in os.environ.get('ONLY','').split(',') if x];Q=[q for q in MO.LIST if not on or q[0]+q[1] not in old or any((q[0]+q[1]).startswith(x) for x in on)]
    from multiprocessing import Pool
    with Pool(int(os.environ.get('NP','3'))) as p:
        for q,r in p.imap_unordered(one,Q,chunksize=1):old[q[0]+q[1]]=r
    pickle.dump(old,open(f,'wb'));clips={a+b:old[a+b][0] for a,b in MO.LIST};meta={a+b:old[a+b][1] for a,b in MO.LIST};print('동작',len(clips),'다시',len(Q),round(time.time()-t0,1),'초',flush=True)
    RS={v:C.rests(v,CH) for v in MO.VIS};q=RS['SG'][MO.CI['k0']]['a'];q[:]=[round(a+b,4) for a,b in zip(q,(.18,.82,.46))]      # 숙인 몸 위로 머리털처럼 서는 맨 위 가닥은 등 뒤로 눕힌다
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[MO.CI[n] for n in SK],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.20,12,.30),('head',-.40,14,.24),('armN',.24,10,.24),('armF',.28,9,.24),('handN',.3,9,.2),('wpn',.2,9,.22))},
        card=dict(rest=RS,keep='^(hips|chest)',aim=.42,wind=dict(idle=.55,walk=1.25,death=.15,burst=2.2),grow=['chest','foreN','head']),paint=dict(puppet=1,card=1),hover=dict(r=.40,a=.36,y=1.15))
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handN','f3b','head','pp5']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
if __name__=='__main__':main()

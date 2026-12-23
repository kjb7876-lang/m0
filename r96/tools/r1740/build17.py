# 자료 만들기: emit(묶음 이름, [(그림 묶음 이름, [Zone…])…], looks, devices) → r96/client-source/story-set-r1740-<이름>.js + runtime-text/assets/r1740/{atlas,tiles,decal}
import sys,json,os,shutil,hashlib,re
sys.path.insert(0,'/tmp/w/r17')
from dress import *
from pack import pack,cordfade
R='/home/user/m0/r96';AD=f'{R}/runtime-text/assets/r1740';URL='assets/r1740'
CAPT={'m':'미카엘라 엔딩(M-1~M-4)'}
def edge(at,row,n):
    # 그림의 맨 앞 모서리: 모든 픽셀이 바닥 위에 있게 되는 가장 작은 (x,y). +y 면과 +x 면이 여기서 만난다.
    import numpy as np
    from PIL import Image
    a=np.array(Image.open(at[0]).convert('RGBA').crop((row[1],row[2],row[1]+row[3],row[2]+row[4])))[...,3]
    n=n or 1;w=row[3]//n;k=at[3];X=Y=-9
    for i in range(n):
        v,u=np.nonzero(a[:,i*w:(i+1)*w]>70)
        if not len(u):continue
        sx=(u+.5-row[5])/k;sy=(v+.5-row[6])/k;Y=max(Y,float(((sy-sx/2)/34).max()));X=max(X,float(((sy+sx/2)/34).max()))
    return[round(X,2),round(Y,2)]
def emit(name,groups,looks,devices=None,post=None,q=88,note=''):
    for d in('atlas','tiles','decal','device'):os.makedirs(f'{AD}/{d}',exist_ok=True)
    D={'atlas':{},'art':{},'look':{},'zone':{},'device':devices or {}};tot=0
    for an,zones in groups:
        keys=sorted({k for z in zones for k in z.used()}|{k for z in zones for k in z.d.get('skin',[]) if k}|{z.d['mark'] for z in zones if z.d.get('mark')}|{v[0] for z in zones for v in (z.d.get('swap') or {}).values()})
        r=pack(an,keys,2,f'{AD}/atlas',f'{URL}/atlas',foot={k:footof(k) for k in keys},post={k:v for k,v in (post or {}).items() if k in keys},q=q);D['atlas'].update(r['atlas'])
        for k in keys:
            a=r['art'][k];m=meta(k);P=meta(k.rsplit('_',1)[0]) if 'at' in m else m;ax='at' in m and abs(m['lo'][1]+.95)>1e-6   # 앞 두 면 = 물건 상자의 +x·+y 면(좌판처럼 발보다 넓은 것이 벽에 잘리지 않게)
            bb=[m['hi'][0] if not ax else P['hi'][0],-P['lo'][1] if not ax else m['hi'][1]];x=m['x'];n=m.get('anim');foot=[[*map(float,f[:4]),*([f[4]] if len(f)>4 else [])] for f in a[7]];row=a[:7]+[foot,1 if solidof(k) and foot else 0]
            if n:row[3]=a[3]//n
            row+=[[n,x['anim'][1]] if n else 0,x.get('lamp') or 0,[round(max(u,v),2) for u,v in zip(edge([f'{AD}/atlas/'+os.path.basename(r['atlas'][a[0]][0]),0,0,r['atlas'][a[0]][3]],a,n),bb)]]
            D['art'][f'{an}/{k}']=row
        for z in zones:
            o=z.out();o['props']=[[f'{an}/{q_[0]}',*q_[1:]] for q_ in o.get('props',[])]
            if o.get('skin'):o['skin']=[f'{an}/{k}' if k else None for k in o['skin']]
            if o.get('mark'):o['mark']=f"{an}/{o['mark']}"
            if o.get('swap'):o['swap']={k:[f'{an}/{v[0]}',*v[1:]] for k,v in o['swap'].items()}
            dp=f'/tmp/w/bl/doors/{z.id}.webp'
            if os.path.exists(dp):os.makedirs(f'{AD}/doors',exist_ok=True);shutil.copyfile(dp,f'{AD}/doors/{z.id}.webp');o['door']=f'{URL}/doors/{z.id}.webp'
            D['zone'][z.id]=o
            if z.look:D['look'][z.id]={'file':z.look,'dir':f'{URL}/tiles/','floor':0xffffff,'wall':0xffffff,**looks.get(z.look,{})}
            for t in {z.look} if z.look else ():
                shutil.copyfile(f'{TILES}/{t}.webp',f'{AD}/tiles/{t}.webp');tot+=os.path.getsize(f'{AD}/tiles/{t}.webp')
            for d in {d[0] for k_ in('decal','flow','walls') for d in z.d.get(k_,[])}:
                b=os.path.basename(d);src=f'{DEC}/{b}'
                if os.path.exists(src):shutil.copyfile(src,f'{AD}/decal/{b}')
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    L=[f'// R1740 이야기 맵 꾸밈 자료 — {note or CAPT.get(name,name)} (자동 생성: scripts/r1740). atlas=[경로,가로,세로,게임 1px 당 그림 px], art=[묶음,x,y,폭,높이,원점x,원점y,발밑 네모들,막힘,움직임,등불], zone=구역마다 놓는 것.','(window.__STORYWORLD_STORY_SET_PACKS_R1740__||(window.__STORYWORLD_STORY_SET_PACKS_R1740__=[])).push({']
    for k in('atlas','art','look','zone','device'):
        if D[k]:L+=[f'{k}:{{']+[J(a)+':'+J(b)+',' for a,b in D[k].items()]+['},']
    L+=['});','']
    p=f'{R}/client-source/story-set-r1740-{name}.js';open(p,'w').write('\n'.join(L));print('js',os.path.getsize(p)//1024,'KB zones',len(D['zone']),'art',len(D['art']),'tiles',tot//1024,'KB');return D

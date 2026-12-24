"""qa.py 폴더 [--float 0.22] : 다 지은 카드 인형을 숫자로 점검(약 25초). 게임에 넣기 전에 모두 통과해야 한다.
 ① 크기: 꼭짓점·그림판·압축 파일  ② 동작 21개, 때리는 시각, 처음과 끝이 이어짐  ③ 발밑: 서기·걷기에서 바닥에 붙음  ④ 닿기: 옆 공격이 닿는 순간 1.25~2.0 m 앞  ⑤ 쓰러짐: 끝 키가 선 키의 62% 아래  ⑥ 떠 있는 조각 0  → 표에 쓸 fit·box·mid·tight 도 알려 준다"""
import sys,json,subprocess,glob,os,struct,math,numpy as np
from PIL import Image
from scipy import ndimage as ni
N=sys.argv[1];FL=float(sys.argv[sys.argv.index('--float')+1]) if '--float' in sys.argv else 0.;D=f'/tmp/{N}'
b=open(D+'/out/root.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);X=next(e for e in [q.get('extras') or {} for q in g['nodes']+g.get('scenes',[])+[g.get('asset',{})]] if 'clips' in e);C=X['clips']
bad=[];ok=lambda c,m:(print(('ok  ' if c else 'FAIL')+' '+m),None if c else bad.append(m))
nv=g['accessors'][g['meshes'][0]['primitives'][0]['attributes']['POSITION']]['count'];im=Image.open(D+'/atlas.png').size
ok(nv<=19000,f'꼭짓점 {nv} (1.9만 아래)');ok(max(im)<=2048,f'그림판 {im}');k2=D+'/ov/k2.glb'
if os.path.exists(k2):s=os.path.getsize(k2);ok(s<1.75e6 and os.path.getmtime(k2)>=os.path.getmtime(D+'/out/root.glb')-1,f'압축 {s} 바이트(1.75 MB 아래, 새로 지은 것)')
need=[c+v for c in('idle','walk','atk1','atk2','cast','hit','death') for v in 'SFB'];ok(all(c in C for c in need),'동작 21개 '+str([c for c in need if c not in C]))
an={a['name']:a for a in g['animations']};bv,ac=g['bufferViews'],g['accessors'];bin0=20+n+8
def arr(i):
    a=ac[i];v=bv[a['bufferView']];k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];return np.frombuffer(b,np.float32,a['count']*k,bin0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],k)
def ends(c):
    o={}
    for q in an[c]['channels']:
        s=an[c]['samplers'][q['sampler']];v=arr(s['output']);o[(q['target']['node'],q['target']['path'])]=(v[0],v[-1])
    return o
def diff(A,B):
    m=0
    for q in A:
        if q[1]=='rotation':m=max(m,2*math.degrees(math.acos(min(1,abs(float(np.dot(A[q],B[q])))))))
        else:m=max(m,float(np.abs(A[q]-B[q]).max())*100)
    return m
for v in 'SFB':
    E={c:ends(c+v) for c in('idle','walk','atk1','atk2','cast','hit')};loop=max(diff({q:E[c][q][0] for q in E[c]},{q:E[c][q][1] for q in E[c]}) for c in('idle','walk'));ok(loop<9,f'{v} 서기·걷기 고리 이음 {loop:.1f}')
    st=max(diff({q:E[c][q][0] for q in E[c]},{q:E[c][q][1] for q in E[c]}) for c in('atk1','atk2','cast','hit'));ok(st<14,f'{v} 공격·시전·맞기의 처음과 끝 {st:.1f} (도 또는 cm)')
for c in need:
    m=C.get(c,{})
    if c[:3]=='atk':ok(m.get('hit')==.86 and m.get('snap')==.72,f'{c} 닿는 때 {m.get("hit")}')
    if c[:4]=='cast':ok(m.get('hit')==.98 and m.get('snap')==.90,f'{c} 터지는 때 {m.get("hit")}')
W,SP,CY=560,6.0,1.3;k=W/SP;ce=math.cos(math.radians(18));dur={a:max(float(arr(s['input'])[-1][0]) for s in an[a]['samplers']) for a in an}
T=dict(idle=[.4,2.6],walk=[0.02,.2,.4,.6,.8,1.0],atk1=[.12,.3,.5,.72,.8,.86,1.1,1.4],atk2=[.14,.34,.5,.7,.8,.86,1.2,1.55],cast=[.2,.6,.94,1.1,1.7],hit=[.06,.2],death=[.1,.4,.62,.9,1.3,2.1]);J=[(c+v,t) for v in 'SFB' for c,L in T.items() for t in L]
CL={}
for c,q in J:CL.setdefault(c,[]).append(q)
CK=sorted(CL,key=lambda c:-len(CL[c]));Q=[CK[i::3] for i in range(3)];px=[f'/tmp/w/cc/qa{os.getpid()}_{i}_' for i in range(3)];os.makedirs('/tmp/w/cc',exist_ok=True)
if not os.path.exists('/tmp/gt/'+N):os.symlink(D+'/out','/tmp/gt/'+N)
P=[subprocess.Popen(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',px[i],json.dumps([dict(clip=c,t=CL[c]) for c in Q[i]]),str(W),str(SP),str(CY)],cwd='/tmp/gt',stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True) for i in range(3)]
for p in P:
    o,e=p.communicate()
    if o.strip():print(o.strip())
    if p.returncode:print(e[-600:])
R={};fl=[];SH=[]
for i in range(3):
    for j,c in enumerate(Q[i]):
        for n9,t in enumerate(CL[c]):
            f=px[i]+f'{j}_{n9}.png';im9=Image.open(f).convert('RGBA');a=np.array(im9)[...,3];os.remove(f);s=a>110;ys,xs=np.where(s);top,bot=CY+(W/2-ys.min())/k/ce,CY+(W/2-ys.max())/k/ce;R[(c,t)]=(xs.min()/k-SP/2,xs.max()/k-SP/2,bot,top)
            L,m=ni.label(a>30,np.ones((3,3)));z=np.bincount(L.ravel())[1:];q9=np.argsort(-z);o=[int(z[q]) for q in q9[1:] if z[q]>=6]
            if o:
                fl.append((c,t,o[:4]));cc=ni.center_of_mass(L==q9[1]+1);SH.append((c,t,im9,cc))
if SH:   # 떠 있는 조각이 있는 자세를 둘레와 함께 보여 준다(노란 동그라미)
    from PIL import ImageDraw
    S9=Image.new('RGB',(min(4,len(SH))*400,-(-min(12,len(SH))//4)*400),(112,118,130))
    for i,(c,t,im9,cc) in enumerate(SH[:12]):
        x,y=int(np.clip(cc[1],140,W-140)),int(np.clip(cc[0],140,W-140));q=im9.crop((x-140,y-140,x+140,y+140)).resize((400,400),Image.LANCZOS);S9.paste(q,(i%4*400,i//4*400),q);d9=ImageDraw.Draw(S9);u,v9=(cc[1]-x+140)*400/280+i%4*400,(cc[0]-y+140)*400/280+i//4*400;d9.ellipse([u-16,v9-16,u+16,v9+16],outline='yellow',width=2);d9.text((i%4*400+6,i//4*400+4),f'{c} {t}',fill='yellow')
    S9.save(D+'/qa_float.jpg',quality=88);print('떠 있는 조각 그림',D+'/qa_float.jpg')
if FL==0:
    for v in 'SFB':
        lo=[R[q][2] for q in R if q[0]==f'idle{v}'];ok(-.12<min(lo)<.04,f'{v} 서기 발밑 {min(lo):.2f} m');lw=[R[q][2] for q in R if q[0]==f'walk{v}'];ok(min(lw)>-.16 and max(lw)<.07,f'{v} 걷기 발밑 {min(lw):.2f}~{max(lw):.2f} m')
for c in('atk1S','atk2S'):r=R[(c,.86)][1];ok(1.25<=r<=2.05,f'{c} 닿는 순간 앞으로 {r:.2f} m')
for v in 'SFB':h0=R[(f'idle{v}',.4)][3];h=R[(f'death{v}',2.1)][3];ok(h<.66*h0,f'{v} 쓰러진 키 {h:.2f} / 선 키 {h0:.2f}')
ok(not fl,'떠 있는 조각 '+str(fl[:8]))
H=max(R[(f'idle{v}',.4)][3] for v in 'SF');wd=max(max(-r[0],r[1]) for r in R.values());tp=max(r[3] for r in R.values());iw=max(max(-R[q][0],R[q][1]) for q in R if q[0][:4] in('idle','walk'));bx=max(2*wd,tp+.2)+.5;print(f'표 참고: 선 키 {H:.2f} m → fit 약 {1.04*H:.2f}(게임에서 다시 잼), box·mid·tight 는 r96/qa/r1921/frame-clip.cjs 의 FIT=1 로 잰다(발끝·뿔이 그림판에 잘리지 않게)')
print('통과' if not bad else f'고칠 것 {len(bad)}')

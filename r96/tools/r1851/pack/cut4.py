# 세 칸 비교 영상: python3 cut.py out.mp4  (보통 속도 한 번 + 느린 구간 4배 느리게)
import sys,subprocess,json,os
from PIL import Image
S=[('film-2d','지금 2D'),('film-old3d','예전 자동 생성 3D'),('film-new3d','새 3D')];S=json.loads(os.environ.get('SRC','null')) or S;OFF=[(q[2:4] if len(q)>3 else (0,0)) for q in S];S=[q[:2] for q in S]
A=[(0,'대기'),(.8,'걷기'),(3.3,'공격 1'),(5.7,'공격 2'),(8.0,'피격'),(9.4,'기술 시전'),(11.7,'돌아서기'),(13.4,'쓰러짐')];SL=[(3.55,5.15,2),(8.0,8.7,4),(9.7,11.0,5),(13.4,15.2,7)];END=16.4
A=[tuple(q) for q in json.loads(os.environ.get('CAP','null')) or A]
SL=[tuple(q) for q in json.loads(os.environ.get('SL','null')) or SL];END=float(os.environ.get('END',END))
caps=[[n,'']for _,n in A]+[[A[k][1],'4배 느리게'] for _,_,k in SL]
subprocess.run(['node','lab.mjs',json.dumps([n for _,n in S]),json.dumps(caps)],check=True)
top=Image.open('top.png').convert('RGB');cp=[Image.open(f'cap{i}.png').convert('RGB') for i in range(len(caps))]
W,H=(640,534) if len(S)==3 else (960,720);seq=[]
# 창: (시각, 왼쪽, 위, 너비) 사이를 부드럽게 잇는다. 싸울 때 가까이, 처음과 돌아설 때는 둘 다 보이게
K=json.loads(os.environ.get('WIN','null')) or [(0,88,84,524),(1.5,88,84,524),(3.0,128,124,432),(11.45,128,124,432),(11.95,176,124,432),(13.0,160,124,432)]
def win(t):
    for (a,*p),(b,*q) in zip(K,K[1:]+[(1e9,*K[-1][1:])]):
        if t<b:
            u=min(1,max(0,(t-a)/(b-a)));u=u*u*(3-2*u);x,y,w=[m+(n-m)*u for m,n in zip(p,q)];return (x,y,x+w,y+w*H/W)
def shift(b,o):return (b[0]+o[0],b[1]+o[1],b[2]+o[0],b[3]+o[1])
for i in range(0,int(END*120)+1,4):seq.append((i,max(k for k,(t,_) in enumerate(A) if i/120>=t-1e-6)))
for j,(a,b,k) in enumerate(SL):seq+=[(i,len(A)+j) for i in range(round(a*120)+1,round(b*120)+1)]
out=sys.argv[1];h=72+H+60;ST=json.loads(os.environ.get('STILL','null'))   # STILL=[장 번호…]: 인코딩 없이 그 장만 본다
X=json.loads(os.environ.get('EXTRA','null'))   # {"src":[[폴더,이름]…],"win":[x,y,w],"seg":[[시작,끝,느리게?,제목]…]}
if X:
    base=len(caps);subprocess.run(['node','lab.mjs',json.dumps([n for _,n in X['src']]),json.dumps([[q[3],'4배 느리게' if q[2] else ''] for q in X['seg']])],check=True)
    top2=Image.open('top.png').convert('RGB');cp2=[Image.open(f'cap{i}.png').convert('RGB') for i in range(len(X['seg']))]
f=None if ST else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'1920x{h}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf',os.environ.get('CRF','22'),'-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
im=Image.new('RGB',(1920,h),(27,26,30));im.paste(top,(0,0));lc=None;miss=0
for n9,(i,c) in enumerate(seq):
    if ST and n9 not in ST:continue
    for k,(d,_) in enumerate(S):
        p=next((q for q in(f'/tmp/w/{d}/{i-z:05d}.jpg' for z in range(4)) if os.path.exists(q)),'')
        if os.path.exists(p):im.paste(Image.open(p).resize((W,H),Image.BICUBIC,box=shift(win(i/120),OFF[k])),(k*W,72))
        else:miss+=1
    if c!=lc:im.paste(cp[c],(0,72+H));lc=c
    if ST:im.save(f'{out}_{n9}.jpg',quality=90);continue
    f.stdin.write(im.tobytes())
if X:
    n0=len(seq);x,y,w=X['win'];N=len(X['src']);cw=1920//N;q=0
    im=Image.new('RGB',(1920,h),(27,26,30));im.paste(top2,(0,0))
    for j,(a,b,sl,_) in enumerate(X['seg']):
        im.paste(cp2[j],(0,72+H))
        for i in range(-(-round(a*120)//(1 if sl else 4))*(1 if sl else 4),round(b*120)+1,1 if sl else 4):
            n9=n0+q;q+=1
            if ST and n9 not in ST:continue
            for k,(d,_) in enumerate(X['src']):
                p=next((q for q in(f'/tmp/w/{d}/{i-z:05d}.jpg' for z in range(4)) if os.path.exists(q)),'')
                if os.path.exists(p):im.paste(Image.open(p).resize((cw,H),Image.BICUBIC,box=(x,y,x+w,y+w*H/cw)),(k*cw,72))
                else:miss+=1
            if ST:im.save(f'{out}_{n9}.jpg',quality=90);continue
            f.stdin.write(im.tobytes())
    seq+=[0]*q
if ST:print(len(seq));sys.exit()
f.stdin.close();f.wait();print('장',len(seq),'초',round(len(seq)/30,1),'빠진 그림',miss,os.path.getsize(out))

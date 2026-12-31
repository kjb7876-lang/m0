# R4365 그림 검사(Pillow 만 씀, CI 에 numpy 없음): 칸이 비지 않고, 잘리지 않고, 납작한 두세 색 그림이 아니며, 한 바퀴가 튀지 않고 이어지는가.
import sys,os;from collections import deque;from PIL import Image
F=os.path.join(os.path.dirname(__file__),'..','..','runtime-text','assets','r4365','notes.webp');bad=0
def ok(n,p,d=''):
    global bad;bad+=not p;print(('PASS ' if p else 'FAIL ')+n,'' if p else d)
if not os.path.exists(F):ok('그림이 있다',False);sys.exit(1)
im=Image.open(F).convert('RGBA');C=112;ok('크기 1344x784',im.size==(1344,784),im.size)
cell=lambda r,i:list(im.crop((i*C,r*C,i*C+C,r*C+C)).getdata())  # 줄 먼저, (r,g,b,a)
for r,k in enumerate(['note','chart','shard','report','clue','memo']):
    c=[cell(r,i) for i in range(12)];cov=[sum(v[3]>128 for v in q)/len(q) for q in c]
    ok(k+' 칸마다 찼다(12~55%)',all(.12<v<.55 for v in cov),[round(v,2) for v in cov])
    ok(k+' 칸 가장자리가 비었다',all(max(v[3] for e in(q[:C],q[-C:],q[::C],q[C-1::C]) for v in e)<8 for q in c))
    q=c[0];col=len({(v[0]//8,v[1]//8,v[2]//8) for v in q if v[3]>200});ok(k+' 결과 빛이 있는 그림(8단계 색 60 넘음)',col>60,col)
    def lumps(a):
        a=list(a);L=[]
        for n in range(C*C):
            if not a[n]:continue
            Q=deque([divmod(n,C)]);a[n]=0;s=0
            while Q:
                v,u=Q.popleft();s+=1
                for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                    if 0<=v+dy<C and 0<=u+dx<C and a[(v+dy)*C+u+dx]:a[(v+dy)*C+u+dx]=0;Q.append((v+dy,u+dx))
            L.append(s)
        return L
    L=lumps([v[3]>40 for v in q]);ok(k+' 떠 있는 찌꺼기가 없다',len(L)==1,L)
    P=[[v[j]*v[3]/255 for v in q for j in(0,1,2)] for q in c];d=[sum(abs(a-b) for a,b in zip(P[i],P[(i+1)%12]))/len(P[i]) for i in range(12)];ok(k+' 움직이고, 끝에서 처음으로 튀지 않는다',min(d)>.2 and d[11]<=max(d[:11])*1.25,[round(v,2) for v in d])
s=cell(6,0);m=max(v[3] for v in s);ok('바닥 그림자: 부드럽고 옅다',20<m<=200 and max(max(v[:3]) for v in s if v[3]>10)<40,m)
print('all passed' if not bad else f'{bad} failed');sys.exit(bool(bad))

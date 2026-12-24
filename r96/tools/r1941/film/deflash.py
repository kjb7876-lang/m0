# deflash.py [상자 x0,y0,x1,y1(0~1)] 폴더… : 촬영 도구가 다른 몹을 치우기 전 한두 장 비친 칸을 바로 앞 장으로 바꾼다(원래 장은 <폴더>.orig/ 에 남긴다)
# 상자 안(보스와 영웅 자리)은 보지 않는다. 바깥 묶음이 "앞 장·뒷 장과 다른데 앞뒤 장끼리는 같으면" 비친 칸이다. 보스의 붉은 깜빡임 같은 진짜 변화는 건드리지 않는다
import sys,os,shutil
from PIL import Image,ImageChops
A=sys.argv[1:];bx=(.0,.0,.0,.0)
if ',' in A[0]:bx=tuple(float(q) for q in A.pop(0).split(','))
W,H=36,22;KEEP=[i for i in range(W*H) if not (bx[0]*W<=i%W<bx[2]*W and bx[1]*H<=i//W<bx[3]*H)]
for d in A:
    L=sorted(int(f[:-4]) for f in os.listdir(d) if f.endswith('.jpg'));o=d.rstrip('/')+'.orig';os.makedirs(o,exist_ok=True)
    S=[Image.open(f'{d}/{i:05d}.jpg').convert('L').resize((143,87),Image.BOX) for i in L]
    B=lambda a,b:ImageChops.difference(a,b).resize((W,H),Image.BOX).tobytes()
    done=[];k=1
    while k<len(L)-1:
        for n in (1,2,3,4):
            if k+n>=len(L):n=0;break
            a=B(S[k-1],S[k]);b=B(S[k+n-1],S[k+n]);c=B(S[k-1],S[k+n]);x=sum(1 for i in KEEP if a[i]>7 and c[i]<4);y=sum(1 for i in KEEP if b[i]>7 and c[i]<4)
            if x>=7 and y>=7 and max(a[i] for i in KEEP)>22 and max(b[i] for i in KEEP)>22:   # 붉은 깜빡임은 20 아래, 비친 몹은 24 위
                for q in range(k,k+n):
                    i=L[q]
                    if not os.path.exists(f'{o}/{i:05d}.jpg'):shutil.copy(f'{d}/{i:05d}.jpg',f'{o}/{i:05d}.jpg')
                    shutil.copy(f'{d}/{L[k-1]:05d}.jpg',f'{d}/{i:05d}.jpg');S[q]=S[k-1];done.append((i,x,y))
                break
        k+=max(1,n) if done and done[-1][0]==L[min(len(L)-1,k+max(n,1)-1)] else 1
    print(d,len(L),'바꾼 장',done,flush=True)

"""R2412 언 땅의 쇠 톱니 시트(그림만, 화면 검증 아님). python3 r2412-sheet-check.py [파일]"""
import os,sys
from PIL import Image
P=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../runtime-text/assets/r2406/seoha-gears.webp'); good=all_=0
def ok(n,c,d=''):
    global good,all_; all_+=1; good+=bool(c); print(('ok   ' if c else 'FAIL ')+n+('' if c else f'  {d}'))
im=Image.open(P).convert('RGBA'); ok('2048×152(여덟 칸), 120KB 아래',im.size==(2048,152) and os.path.getsize(P)<120e3,(im.size,os.path.getsize(P)))
C=[im.crop((i*256,0,i*256+256,152)) for i in range(8)]
def px(c): b=c.tobytes(); return [(j//4%256,j//4//256,*b[j:j+4]) for j in range(0,len(b),4) if b[j+3]>40]
T=[px(c) for c in C]; ok('칸 가장자리 2px 이 비어 있다',all(2<=q[0]<254 and 2<=q[1]<150 for t in T for q in t))
w=[sum(min(q[2:5])>225 for q in t)/len(t) for t in T]; ok('하얗게 탄 점이 스물에 하나 아래',max(w)<.05,[round(v,3) for v in w])
d=[sum(max(q[2:5])<60 for q in t)/len(t) for t in T]; ok('어두운 바탕이 넷에 하나 넘게 받친다(밝은 땅에서 읽힌다)',min(d)>.25,[round(v,2) for v in d])
m=[sum(q[5]>200 and 90<max(q[2:5])<=255 for q in t)/len(t) for t in T]; ok('쇠 몸이 다섯에 하나 넘게 밝다(어두운 땅에서 읽힌다)',min(m)>.2,[round(v,2) for v in m])
bl=[sum(q[4]>=q[2] for q in t)/len(t) for t in T]; ok('푸른 쪽 색만 쓴다(서하의 색)',min(bl)>.95,[round(v,2) for v in bl])
df=[sum(abs(a-b) for a,b in zip(C[i].resize((64,38)).tobytes(),C[(i+1)%8].resize((64,38)).tobytes())) for i in range(8)]; ok('여덟 칸이 튀지 않고 되풀이된다(끝→처음 차이가 가장 큰 차이의 1.25배 아래)',min(df)>0 and df[7]<=1.25*max(df[:7]),df)
print(f'R2412 시트 {good}/{all_}'); sys.exit(good!=all_)

"""R2410 폭격 조준·불씨 자국 시트(그림만, 화면 검증 아님). python3 r2410-sheet-check.py [폴더]"""
import os,sys,math
from PIL import Image
D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../runtime-text/assets/r2406'); good=all_=0
def ok(n,c,d=''):
    global good,all_; all_+=1; good+=bool(c); print(('ok   ' if c else 'FAIL ')+n+('' if c else f'  {d}'))
def cells(f): im=Image.open(os.path.join(D,f)).convert('RGBA'); return im.size,[im.crop((i%8*256,i//8*152,i%8*256+256,i//8*152+152)) for i in range(16)]
def pts(c): b=c.tobytes(); return [(j//4%256,j//4//256,*b[j:j+4]) for j in range(0,len(b),4) if b[j+3]>40]
def turn(P,lum): return len({int((math.atan2((y-76)*2,x-128)+math.pi)/math.tau*72)%72 for x,y,r,g,b,a in P if a>90 and max(r,g,b)>lum and .7<math.hypot(x-128,(y-76)*2)/117<1.02})/72
for f in ('gunner','hunter'):
    p=os.path.join(D,f+'.webp'); size,C=cells(f+'.webp'); ok(f'{f}: 2048×304(열여섯 칸), 300KB 아래',size==(2048,304) and os.path.getsize(p)<300e3,(size,os.path.getsize(p)))
    T=[pts(c) for c in C]; ok(f'{f}: 칸 가장자리 2px 이 비어 있다',all(x>=2 and x<254 and y>=2 and y<150 for t in T for x,y,*_ in t)); ok(f'{f}: 빈 칸이 없다',min(map(len,T))>900,[len(t) for t in T])
    w=[sum(min(q[2:5])>225 for q in t)/len(t) for t in T]; ok(f'{f}: 하얗게 탄 점이 다섯에 하나 아래',max(w)<.2,[round(v,3) for v in w])
    if f=='gunner':
        ok('조준: 둘레가 닫힌 고리가 아니다(4분의 1 넘게 비어 있다)',max(turn(t,110) for t in T)<=.75,[round(turn(t,110),2) for t in T])
        ok('조준: 둘레 획이 맞는 범위를 알려 준다(서로 다른 쪽 셋 넘게)',min(turn(t,110) for t in T)>=.2,[round(turn(t,110),2) for t in T])
        near=[sum(max(q[2:5])>150 and math.hypot(q[0]-128,(q[1]-76)*2)/117<.4 for q in t) for t in T]; ok('조준: 푸른 빛이 갈수록 한가운데로 모인다',near[0]<60 and near[15]>near[8]>near[2] and near[15]>=300,near)
        def joined(c):  # 진한 점 가운데 가장 큰 한 덩어리가 차지하는 몫
            A=[v>70 for v in c.split()[3].tobytes()]; seen=[False]*len(A); best=0
            for k in range(len(A)):
                if not A[k] or seen[k]: continue
                st=[k]; seen[k]=True; m=0
                while st:
                    j=st.pop(); m+=1; X,Y=j%256,j//256
                    for a,b in ((X-1,Y),(X+1,Y),(X,Y-1),(X,Y+1),(X-1,Y-1),(X+1,Y+1),(X-1,Y+1),(X+1,Y-1)):
                        if 0<=a<256 and 0<=b<152 and A[b*256+a] and not seen[b*256+a]: seen[b*256+a]=True; st.append(b*256+a)
                best=max(best,m)
            return best/max(1,sum(A))
        jo=[round(joined(c),2) for c in C]; ok('조준: 금이 끊긴 덩어리가 아니라 하나로 이어져 한 점을 향한다',min(jo)>=.85,jo)
        soft=[round(sum(12<v<100 for v in c.split()[3].tobytes())/max(1,sum(v>=100 for v in c.split()[3].tobytes())),2) for c in C]; ok('조준: 바깥 번짐이 없다(옅은 점이 진한 점보다 적다)',max(soft)<1,soft)
        def thick(c):  # 푸른 획의 가로·세로 가운데 두께(작은 쪽)
            A=[(b>120 and a>120) for r,g,b,a in (c.tobytes()[k:k+4] for k in range(0,256*152*4,4))]; R=[]
            for hz in (1,0):
                L=[]
                for o in range(152 if hz else 256):
                    n=0
                    for q in range(256 if hz else 152):
                        if A[o*256+q if hz else q*256+o]: n+=1
                        elif n: L.append(n); n=0
                    if n: L.append(n)
                L.sort(); R.append(L[len(L)//2] if L else 0)
            return min(R)
        th=[thick(c) for c in C]; ok('조준: 금이 가늘다(가운데 두께 1~3px, 예전 4px 넘음)',1<=min(th) and max(th)<=3,th)
    else:
        E=T[:8]; S=T[8:]; cov=[len({q[0]//8 for q in t})/32 for t in E]; ok('불씨 금: 칸의 왼쪽 끝부터 오른쪽 끝까지 이어진다(마디 사이가 비지 않는다)',min(cov)>=.9,cov)
        ok('발밑 그을음: 붉은 고리가 아니다(밝은 띠가 둘레의 절반 아래)',max(turn(t,140) for t in S)<=.5,[round(turn(t,140),2) for t in S])
        for n,G in (('불씨 금',C[:8]),('그을음',C[8:])):
            df=[sum(abs(a-b) for a,b in zip(G[i].resize((64,38)).tobytes(),G[(i+1)%8].resize((64,38)).tobytes())) for i in range(8)]; ok(f'{n}: 여덟 칸이 튀지 않고 되풀이된다(끝→처음 차이가 가장 큰 차이의 1.4배 아래)',min(df)>0 and df[7]<=1.4*max(df[:7]),df)
print(f'R2410 시트 {good}/{all_}'); sys.exit(good!=all_)

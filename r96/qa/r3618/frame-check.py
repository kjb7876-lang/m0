# R3618 칸 재기(R3617 것에 묶음 이름만 넘겨받게 함)(PIL 만): 채움·칸 밖으로 샌 화소·흰 테·찌꺼기·칸 사이 다른 화소 수
import sys,json
from PIL import Image,ImageChops,ImageFilter
q=json.load(sys.stdin);I=Image.open(q['file']).convert('RGBA');W,H=I.size;AL=I.getchannel('A').load();R={'size':[W,H],'sizeOk':[W,H]==q['size'],'art':{},'diff':{}};C={}
for k,a in q['art'].items():
    x,y,w,h=a[1:5];c=I.crop((x,y,x+w,y+h));C[k]=c;A=c.getchannel('A');m=A.load();left={(i,j) for j in range(h) for i in range(w) if m[i,j]>40};fill=len(left)/(w*h);S=[]
    while left:
        st=[left.pop()];n=0
        while st:
            i,j=st.pop();n+=1
            for d in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                p=(i+d[0],j+d[1])
                if p in left:left.remove(p);st.append(p)
        S.append(n)
    S.sort(reverse=True);out=0
    for gx in(x-1,x+w):
        if 0<=gx<W:out+=sum(AL[gx,j]>40 for j in range(y,min(H,y+h)))
    for gy in(y-1,y+h):
        if 0<=gy<H:out+=sum(AL[i,gy]>40 for i in range(x,min(W,x+w)))
    # 흰 테: 윤곽 한 줄이 그 안쪽(3~6px)보다 60 넘게 밝은 몫
    s=Image.new('L',(w+2,h+2));s.paste(A.point(lambda v:255 if v>200 else 0),(1,1));er=lambda im,n:im if n==0 else er(im.filter(ImageFilter.MinFilter(3)),n-1);rim=ImageChops.subtract(s,er(s,1));inn=ImageChops.subtract(er(s,3),er(s,6))
    L=Image.new('L',(w+2,h+2));L.paste(c.convert('RGB').convert('L'),(1,1));num=ImageChops.multiply(L,inn).filter(ImageFilter.BoxBlur(4)).load();den=inn.filter(ImageFilter.BoxBlur(4)).load();r=rim.load();l=L.load();t=b=0
    for j in range(h+2):
        for i in range(w+2):
            if r[i,j] and den[i,j]>12:t+=1;b+=l[i,j]>num[i,j]*255/den[i,j]+60
    R['art'][k]={'fill':round(fill,3),'edge':out,'bits':sum(1 for v in S[1:] if v>=4),'halo':round(b/max(1,t),3)}
def flat(c):b=Image.new('RGBA',c.size,(0,0,0,255));b.alpha_composite(c);return b.convert('RGB')
def dif(a,b):v=ImageChops.difference(flat(a),flat(b)).tobytes();return sum(v[i]+v[i+1]+v[i+2]>60 for i in range(0,len(v),3))
for c,K in q['cells'].items():   # 이웃한 칸끼리, 끝으로 첫 칸과 끝 칸
    F=[C.get(f'sc_{c}_{k}') for k in K]
    if all(F):R['diff'][c]=[dif(x,y) for x,y in zip(F,F[1:])]+[dif(F[0],F[-1])]
print(json.dumps(R))

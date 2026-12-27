"""R3270 시트 검사(PIL 만): 칸마다 그림은 이어진 덩어리 하나(스러지며 갈라져도 둘까지), 흰 조각 없음, 붉고 어두운 색만, 칸 가장자리에 안 닿음."""
import os,sys,warnings;warnings.simplefilter("ignore")
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','runtime-text','assets');bad=[]
def blobs(a,w,h,least):
    seen=bytearray(w*h);n=0;tiny=0
    for s in range(w*h):
        if seen[s] or a[s]<70: continue
        st=[s];seen[s]=1;k=0
        while st:
            p=st.pop();k+=1;x,y=p%w,p//w
            for q,c in ((p-1,x>0),(p+1,x<w-1),(p-w,y>0),(p+w,y<h-1),(p-w-1,x>0<y),(p-w+1,x<w-1 and y>0),(p+w-1,x>0 and y<h-1),(p+w+1,x<w-1 and y<h-1)):
                if c and not seen[q] and a[q]>=70: seen[q]=1;st.append(q)
        if k>=least: n+=1
        else: tiny+=1
    return n,tiny
for f,W,cols,N in (('r2400/hit-persona.webp',192,6,12),('r3270/swing-persona.webp',256,5,10)):
    p=os.path.join(R,f)
    if not os.path.exists(p): bad.append(f+' 없음');continue
    if os.path.getsize(p)>90*1024: bad.append(f+' 90KB 초과')
    S=Image.open(p).convert('RGBA')
    if S.size!=(W*cols,W*-(-N//cols)): bad.append(f'{f} 크기 {S.size}');continue
    area=[]
    for i in range(N):
        c=S.crop((i%cols*W,i//cols*W,i%cols*W+W,i//cols*W+W));px=list(c.getdata());a=[q[3] for q in px];n,t=blobs(a,W,W,14);area.append(sum(v>=70 for v in a))
        if n>2: bad.append(f'{f} {i}칸 덩어리 {n}')
        if t>3: bad.append(f'{f} {i}칸 부스러기 {t}')
        white=sum(q[3]>=120 and min(q[:3])>150 and max(q[:3])-min(q[:3])<40 for q in px);cold=sum(q[3]>=120 and q[2]>q[0]+18 for q in px)
        if white>12: bad.append(f'{f} {i}칸 흰 조각 {white}')
        if cold>12: bad.append(f'{f} {i}칸 붉지 않은 색 {cold}')
        if any(a[k]>40 or a[W*(W-1)+k]>40 or a[k*W]>40 or a[k*W+W-1]>40 for k in range(W)): bad.append(f'{f} {i}칸 가장자리에 잘림')
    lo,hi=(.05,.12) if W==256 else (.015,.05)  # 휘두름은 굵게, 적중은 가늘게
    if not W*W*lo<max(area)<W*W*hi or area[-1]>max(area)*.05: bad.append(f'{f} 넓이 {area}')
print('\n'.join(bad) or 'ok');sys.exit(bool(bad))

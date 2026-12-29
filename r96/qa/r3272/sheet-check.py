"""R3272 제미나이 시트 열 장 검사(PIL 만): 칸 가장자리에서 잘리지 않았나, 빈 칸·꽉 찬 칸이 없나, 열쇠 색(초록·자홍·파랑 바탕)이 남지 않았나, 고유색인가, 떠 있는 부스러기·별표가 없나"""
import sys,colorsys,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[2]/'runtime-text/assets/r3272'
# 이름: 옛 칸 너비, 높이, 가로 칸, 칸 수, 바탕색(색상각), 위가 열린 그림인가, 고유색(색상각, 폭) — None 은 재해라 정해진 색이 없다
T={'rose-pillar':(256,256,4,16,137,1,(345,35)),'lauren-q':(320,224,6,24,137,0,(265,35)),'seoha-r':(448,256,4,20,300,0,(205,35)),'neon-w':(320,208,6,24,300,0,(150,60)),
 'nuke':(384,448,4,24,240,0,None),'wave':(320,256,6,16,300,0,None),
 'hunter-r':(288,224,6,16,240,0,(20,30)),'gunner-r':(320,288,6,18,137,1,(222,30)),'tornado':(256,384,6,12,137,0,None),'vertigo':(256,320,6,16,137,0,None)}
bad=n=0
def ok(name,p,x=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(x)[:300]))
def specks(a):
    """줄인 알파에서 가장 큰 덩어리와 떨어져 홀로 뜬 작은 또렷한 점의 수"""
    w,h=a.size;d=a.tobytes();seen=bytearray(w*h);S=[]
    for i in range(w*h):
        if d[i]<150 or seen[i]:continue
        q=[i];seen[i]=1;m=0;ring=0
        while q:
            j=q.pop();m+=1;x,y=j%w,j//w
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    X,Y=x+dx,y+dy
                    if 0<=X<w and 0<=Y<h:
                        k=Y*w+X
                        if d[k]>=150:
                            if not seen[k]:seen[k]=1;q.append(k)
                        elif d[k]>24:ring+=1
        S.append((m,ring))
    return sum(m<=3 and ring<=m*2 for m,ring in S)
for k,(w,h,c,N,key,up,hue) in T.items():
    S=Image.open(R/f'{k}.webp').convert('RGBA');z=S.size[0]/(w*c);W,H=round(w*z),round(h*z);ok(k+' 크기',S.size==(W*c,H*-(-N//c)) and 1<=z<=1.5,S.size)
    C=[S.crop((i%c*W,i//c*H,i%c*W+W,i//c*H+H)) for i in range(N)];A=[m.getchannel('A') for m in C]
    e=[max(a.crop(b).getextrema()[1] for b in ((0,H-2,W,H),(0,0,2,H),(W-2,0,W,H))+(() if up else ((0,0,W,2),))) for a in A];ok(k+' 가장자리에서 잘리지 않는다',max(e)<=48,e)
    cov=[sum(a.point(lambda v:255 if v>60 else 0).histogram()[255:])/W/H for a in A];ok(k+' 빈 칸도, 꽉 찬 칸도 없다',min(cov[1:-2])>.004 and max(cov)<.75,[round(v,3) for v in cov])
    P=[p for m in C for p in m.resize((96,72)).getdata() if p[3]>60];H3=[colorsys.rgb_to_hsv(*(v/255 for v in p[:3])) for p in P]
    left=sum(min(abs(x[0]*360-key),360-abs(x[0]*360-key))<14 and x[1]>.6 and x[2]>.35 for x in H3)/max(1,len(H3));ok(k+' 바탕색이 남지 않았다',left<.004,round(left,4))
    if hue:
        q=[x for x in H3 if x[1]>.35 and x[2]>.3];near=sum(min(abs(x[0]*360-hue[0]),360-abs(x[0]*360-hue[0]))<hue[1] for x in q)/max(1,len(q));ok(k+' 고유색이 85% 이상',near>=.85,round(near,3))
    wh=sum(min(p[:3])>225 for p in P)/max(1,len(P));ok(k+' 흰빛이 30% 아래',wh<.3,round(wh,2))
    sp=[specks(a.resize((W//3,H//3),Image.BOX)) for a in A];ok(k+' 홀로 뜬 부스러기가 칸마다 셋을 넘지 않는다',max(sp)<=3,sp)
print(f'R3272 시트 {n-bad}/{n}');sys.exit(bad>0)

"""R2409 작은 크기로 봐도 읽히는 심장(그림만, 화면 검증 아님): 게임에서 나는 하트는 칸이 약 71px 너비로 줄어든다"""
import os,sys,colorsys
from PIL import Image
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../runtime-text/assets/r2406/michaela.webp'); good=all_=0
def ok(n,c,d=''):
    global good,all_; all_+=1; good+=bool(c); print(('ok   ' if c else 'FAIL ')+n+('' if c else f'  {d}'))
im=Image.open(P).convert('RGBA')
for w in (71,48):
    h=round(w*152/256); T=[]
    for i in range(8):
        c=im.crop((i*256,304,i*256+256,456)).resize((w,h),Image.LANCZOS); px=c.load(); red=set(); pale=body=0
        for y in range(h):
            for x in range(w):
                r,g,b,a=px[x,y]
                if a<150: continue
                hh,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); body+=1; pale+=s<.4 and v>.55
                if s>.45 and v>.3 and (hh>.9 or hh<.05): red.add((x,y))
        big=0; left=set(red)
        while left:
            q=[left.pop()]; n=1
            while q:
                x,y=q.pop()
                for d in ((1,0),(-1,0),(0,1),(0,-1)):
                    k=(x+d[0],y+d[1])
                    if k in left: left.discard(k); q.append(k); n+=1
            big=max(big,n)
        T.append((round(pale/max(1,body),3),round(big/max(1,len(red)),3),round(len(red)/max(1,body),3)))
    ok(f'{w}px: 하얀 점이 몸의 12% 아래(철사가 밝은 얼룩으로 뭉개지지 않는다)',max(t[0] for t in T)<=.12,[t[0] for t in T])
    ok(f'{w}px: 붉은 몸이 한 덩어리(둘로 갈라지지 않는다)',min(t[1] for t in T)>=.93,[t[1] for t in T])
    ok(f'{w}px: 붉은 몸이 하트의 절반 넘게 보인다',min(t[2] for t in T)>=.5,[t[2] for t in T])
L=Image.open(P.replace('r2406/michaela','r2401/lauren-w')).convert('RGBA')
for i in (11,12,13):
    c=L.crop((i%6*160,i//6*224,i%6*160+160,i//6*224+224)); b=c.tobytes(); g=sum(14<b[j+3]<150 and max(b[j:j+3])-min(b[j:j+3])<70 for j in range(0,len(b),4))/(160*224)
    ok(f'라우렌 W 균열 {i+1}번째 칸: 사라지며 회색 고리 잔상을 남기지 않는다(옅고 색 없는 점 칸의 8% 아래)',g<.08,round(g,3))
L=Image.open(P.replace('r2406/michaela','r2400/hit-lauren')).convert('RGBA')
for i in (4,5,6):
    c=L.crop((i%6*192,i//6*192,i%6*192+192,i//6*192+192)); b=c.tobytes(); px=[b[j:j+4] for j in range(0,len(b),4) if b[j+3]>40]; g=sum(max(q[:3])-min(q[:3])<90 and max(q[:3])>120 for q in px)/max(1,len(px))
    ok(f'라우렌 평타 맞는 그림 {i+1}번째 칸: 몸 자리에 회색으로 뜬 고리가 없다(옅은 회보라 점 15% 아래)',g<.15,round(g,3))
import math
for i in (6,7,8):
    A=L.crop((i%6*192,i//6*192,i%6*192+192,i//6*192+192)).getchannel('A').load(); on=[max(A[min(191,max(0,int(96+math.cos(t*math.pi/36)*r*96))),min(191,max(0,int(96+math.sin(t*math.pi/36)*r*96)))] for r in (.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9,.95))>110 for t in range(72)]; gap=on.count(False)/72
    ok(f'라우렌 평타 맞는 그림 {i+1}번째 칸: 고른 원이 아니라 끊긴 초승달 조각(둘레의 넷에 하나 넘게 비어 있다)',gap>=.25,round(gap,2))
print(f'R2409 시트 {good}/{all_}'); sys.exit(good!=all_)

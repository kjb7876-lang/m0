"""R2407 첫 심사(8.34)에서 짚인 재해 시트 다시 그리기 검사(PIL 만). 심사 글의 문제를 재는 값으로 옮겼다"""
import re,sys,colorsys,pathlib
from PIL import Image,ImageFilter,ImageChops,ImageStat
R=pathlib.Path(__file__).resolve().parents[2];D=R/'runtime-text/assets/r2403';J=(R/'client-source/disaster-art-r2403.js').read_text('utf8');bad=n=0
def ok(name,p,d=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(d)))
T={m[1]:([float(v) for v in m[2].split(',')],float((re.search(r'size:([\d.]+)',m[3] or '') or [0,1])[1])) for m in re.finditer(r'(\w+):D\(([\d.,]+?)(?:,(\{[^}]*\}))?\)',J)}
def cells(k):
    (w,h,ax,ay,c),_=T[k];w,h,c=int(w),int(h),int(c);S=Image.open(D/f'{k}.webp').convert('RGBA');cols=6 if w<384 else 4;return [S.crop((i%cols*w,i//cols*h,i%cols*w+w,i//cols*h+h)) for i in range(c)]
lum=lambda p:(p[0]*3+p[1]*6+p[2])/10
A=lambda q:q.getchannel('A')
def rows(q,t=90): # 줄마다 짙은 점의 폭
    a=A(q);w,h=a.size;d=a.load();return [sum(d[x,y]>t for x in range(w)) for y in range(h)]
# 1 과전류
C=cells('arc');v=[]
for q in C:
    w,h=q.size;p=q.load();core=sum(any(lum(p[x,y])>205 and p[x,y][3]>200 for y in range(h)) for x in range(4,w-4))/(w-8);ink=sum(p[x,y][3]>60 for x in range(w) for y in range(h));wh=sum(lum(p[x,y])>205 and p[x,y][3]>200 for x in range(w) for y in range(h));v.append((round(core,2),round(ink/max(1,wh),1)))
ok('과전류: 희고 가는 심이 끝에서 끝까지 이어진다',min(a for a,_ in v)>=.97,v);ok('과전류: 번짐이 심의 여섯 배를 넘지 않는다(예전 솜털)',max(b for _,b in v)<=6.,v)
ok('과전류: 줄이지 않고 거의 제 크기로 그린다(칸 너비 260 아래)',T['arc'][0][0]<=260,T['arc']);ok('과전류: 칸마다 다른 가지(이웃 칸이 뚜렷이 다르다)',min(sum(ImageStat.Stat(ImageChops.difference(A(a),A(b))).mean) for a,b in zip(C,C[1:]+C[:1]))>14)
# 2 도깨비불이 맞는 순간
C=cells('wisphit');top=[min((y for y,r in enumerate(rows(q)) if r>3),default=999) for q in C];H=C[0].size[1]
flat=[]
for q in C[:6]:
    p=[lum(c) for c in q.getdata() if c[3]>170];flat.append(round(sum(v>222 for v in p)/max(1,len(p)),2))
ok('도깨비불: 희멀건 덩어리가 아니다(가장 밝은 점이 셋에 하나 아래)',max(flat)<.34,flat);ok('도깨비불: 불꽃이 위로 솟는다(첫 칸보다 칸 높이의 4분의 1 넘게)',top[0]-min(top[2:8])>H*.25,top)
def peaks(q):
    a=A(q);w,h=a.size;d=a.load();t=[next((y for y in range(h) if d[x,y]>90),h) for x in range(w)];c=0;lo=t[0];up=True;hi=h
    for y in t: # 위쪽 윤곽에서 14점 넘게 솟은 갈래 수
        if up:
            lo=min(lo,y)
            if y>lo+14:c+=lo<h-14;up=False;hi=y
        else:
            hi=max(hi,y)
            if y<hi-14:up=True;lo=y
    return c
pk=[peaks(q) for q in C[2:8]];ok('도깨비불: 여러 갈래로 갈라진다(위쪽 혀 셋 이상)',sorted(pk)[-3]>=3,pk)
# 3 눈보라
C=cells('snowcloud');p=[c for q in C[::3] for c in q.crop((0,0,q.width,q.height*4//10)).getdata() if c[3]>90];m=sum(map(lum,p))/len(p);al=sum(c[3] for c in p)/len(p)
ok('눈보라: 구름이 검은 연기로 읽히지 않는다(밝기 105 위)',m>105,round(m));w,h=C[0].size;low=[sum(c[3]>90 for c in q.crop((0,h*6//10,w,h)).getdata()) for q in C];ok('눈보라: 땅 가까이 비껴 날리는 눈발이 있다',min(low)>w*h*.012,low)
m=re.search(r"snowcloud:\(f,el,q,w,t,h\)=>cell\([^\n]*?q\.y-h\*([\d.]+)",J);ok('눈보라: 구름이 몹 머리 위로 올라간다(키의 3배 이상)',bool(m) and float(m[1])>=3,m and m[1]);m=re.search(r'snowcloud:\[[\d.]+,[\d.]+,([\d.]+)\]',J);top=sorted(c[3] for q in C for c in q.crop((q.width//4,q.height//10,q.width*3//4,q.height//4)).getdata());ca=top[len(top)*9//10]/255;ok('눈보라: 구름의 짙기를 30% 낮춘다(시트 알파 × 그리는 알파 ≤ .36, 예전 .47)',bool(m) and float(m[1])*ca<=.36,(m and m[1],round(ca,2)))
for k,i in (('icicle',5),('frost',2)):
    p=[c for c in cells(k)[i].getdata() if c[3]>200 and lum(c)>90];b=sum(c[2]-c[0] for c in p)/len(p);ok(k+': 회색이 아니라 옅은 청색(파랑이 빨강보다 38 넘게 큼)',b>38,round(b))
# 4 전염병
ok('전염병: 고름집을 1.4배로',T['pustule'][1]>=1.65,T['pustule'][1]);C=cells('pustule');q=C[7];p=[c for c in q.getdata() if c[3]>200];g=sum(c[0]>200 and c[1]>170 and c[2]<150 for c in p)/len(p);ok('전염병: 부푼 막에 누런 윤기가 돈다',g>.02,round(g,3))
yl=[sum(c[3]>150 and c[0]>150 and c[1]>120 and c[2]<130 for c in q.getdata()) for q in C];ok('전염병: 터지는 칸(8·9)에서 누런 고름이 확 퍼진다',max(yl[8:10])>yl[7]*1.6,yl)
# 5 핵폭발
C=cells('nuke');v=[]
for q in C[11:18]:
    r=rows(q);t=next(i for i,x in enumerate(r) if x>20);b=max(i for i,x in enumerate(r) if x>20);cap=max(r[t:t+(b-t)//2]);stem=min(r[t+(b-t)*45//100:t+(b-t)*85//100]);v.append(round(stem/cap,2))
ok('핵폭발: 갓과 땅을 잇는 기둥이 보인다(기둥 폭이 갓의 .55배 아래)',max(v)<=.55,v)
def under(q): # 갓 아래쪽 절반이 위쪽보다 붉은가
    r=rows(q);t=next(i for i,x in enumerate(r) if x>20);k=max(range(t,len(r)),key=lambda i:r[i]);w=q.width;f=lambda a,b:[c[0]-c[2] for c in q.crop((0,a,w,b)).getdata() if c[3]>150];u,d=f(t,t+(k-t)//2),f(k,min(len(r),k+(k-t)//2));return sum(d)/max(1,len(d))-sum(u)/max(1,len(u))
v=[round(under(q)) for q in C[11:17]];ok('핵폭발: 갓 아래쪽이 불빛을 받는다',min(v)>=18,v)
v=[]
for q in C[11:18]:
    p=[lum(c) for c in q.getdata() if c[3]>200];m=sum(p)/len(p);v.append(round((sum((x-m)**2 for x in p)/len(p))**.5))
ok('핵폭발: 뭉게구름의 밝고 어두운 덩어리가 산다(밝기 흩어짐 38 위)',min(v)>=38,v)
# 6 회오리
C=cells('tornado');v=[]
for q in C:
    g=Image.merge('RGB',q.split()[:3]).convert('L');d=ImageChops.difference(g,g.filter(ImageFilter.GaussianBlur(3)));a=A(q).point(lambda v:255 if v>200 else 0);v.append(round(ImageStat.Stat(d,a).mean[0],1))
ok('회오리: 모든 칸에 가는 바람 결이 남는다(잔 무늬 9 위)',min(v)>=9,v)
# 7 작은 것
ok('독안개를 1.2배로',T['fog'][1]>=1.3,T['fog'][1]);q=cells('stasis')[0];a=A(q);w,h=a.size;d=a.load();e=[max((x for x in range(w) if d[x,y]>140),default=0) for y in range(int(h*.72),int(h*.9))];j=sum(abs(e[i-1]-2*e[i]+e[i+1]) for i in range(1,len(e)-1))/len(e);ok('시간역류: 땅 원판 오른쪽 아래가 매끈하게 잘리지 않고 깨져 있다',j>2.2,round(j,2))
print(f'R2407 시트 {n-bad}/{n}');sys.exit(bad>0)

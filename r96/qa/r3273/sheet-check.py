"""R3273 심사에서 짚은 시트 흠(PIL 만): 미카엘라 7~8칸 깃털이 글자 '7'처럼 읽힘, 서하 금이 얼음 밖으로 삐져나옴, 라우렌 끝이 뚝 사라짐"""
import sys,pathlib
from PIL import Image,ImageDraw,ImageFilter
R=pathlib.Path(__file__).resolve().parents[2]/'runtime-text/assets/r3272';bad=n=0
def ok(name,p,x=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(x)[:300]))
def cells(k,c,N):
    S=Image.open(R/f'{k}.webp').convert('RGBA');W=S.size[0]//c;H=S.size[1]//-(-N//c);return [S.crop((i%c*W,i//c*H,i%c*W+W,i//c*H+H)) for i in range(N)],W,H
def white(m):return sum(min(p[:3])>205 and p[3]>150 for p in m.getdata())
C,W,H=cells('rose-pillar',4,16)
for i in (6,7):
    q=C[i];s=white(q.crop((round(W*.3),round(H*.3),round(W*.435),round(H*.52))));ok(f'미카엘라 {i+1}칸: 기둥 왼쪽에 엉킨 깃털이 없다',s<=60,s)
q=C[11];s=white(q.crop((round(W*.46),round(H*.24),round(W*.6),round(H*.5))));ok("미카엘라 꽃 위에 '7' 모양 깃털이 없다",s<=60,s)
ok('미카엘라: 다른 칸의 흩날리는 깃털은 남아 있다',min(white(C[i]) for i in (2,3,4,5,8,9,11,12))>150,[white(m) for m in C])
ok('미카엘라: 빛 기둥은 끊기지 않는다(7칸 가운데 세로줄이 비지 않음)',all(max(C[6].getchannel('A').crop((round(W*.46),y,round(W*.54),y+4)).getextrema())>200 for y in range(round(H*.06),round(H*.7),4)))
C,W,H=cells('seoha-r',4,20)
def stick(m):
    """얼음(밝은 곳을 메운 덩어리)에서 떨어진 어두운 금의 점 수(절반 크기로 잼)"""
    m=m.resize((W//2,H//2),Image.BOX);A=m.getchannel('A');L=m.convert('RGB').convert('L');ice=Image.new('L',m.size);ice.putdata([255 if a>120 and l>105 else 0 for a,l in zip(A.getdata(),L.getdata())])
    f=ice.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(5));ImageDraw.floodfill(f,(0,0),128) # 둘러싸인 구멍(금이 모이는 가운데)은 얼음 안이다
    return sum(a>120 and l<70 and v==128 for a,l,v in zip(A.getdata(),L.getdata(),f.getdata()))
v=[stick(m) for m in C[1:18]];ok('서하: 얼음 밖으로 삐져나온 금이 없다',max(v)<=12,v)
def ink(m):return sum(a>150 and max(p)<90 for a,p in zip(m.getchannel('A').getdata(),m.convert('RGB').getdata()))
v=[ink(m) for m in C[3:15]];ok('서하: 얼음 안의 금은 그대로 굵게 남아 있다',min(v)>W*H*.02,v)
C,W,H=cells('lauren-q',6,24)
v=[sum(a>60 for a in m.getchannel('A').getdata())/W/H for m in C];r=[round(v[i]/max(1e-6,v[i-1]),2) for i in range(18,24)]
ok('라우렌: 끝 여섯 칸이 고르게 줄며 말려든다(한 칸에 사 분의 일 아래로 뚝 떨어지지 않음)',all(.25<=x<1 for x in r),(r,[round(x,4) for x in v[16:]]))
ok('라우렌: 마지막 칸은 거의 다 사라져 있다',0<v[23]<.012,v[23])
print(f'R3273 시트 {n-bad}/{n}');sys.exit(bad>0)

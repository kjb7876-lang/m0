"""R2403·R2404 보스 재해 시트 검사(PIL 만): 표와 크기가 같은가, 칸 가장자리에서 잘리지 않는가, 빈 칸이 없는가, 적답게 탁한가, 되풀이 시트의 끝과 처음이 이어지는가"""
import re,sys,colorsys,pathlib
from PIL import Image,ImageChops,ImageStat
R=pathlib.Path(__file__).resolve().parents[2];D=R/'runtime-text/assets/r2403';J=(R/'client-source/disaster-art-r2403.js').read_text('utf8');bad=n=0
def ok(name,p,d=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(d)))
T={m[1]:tuple(float(v) for v in m[2].split(',')) for m in re.finditer(r'(\w+):D\(([\d.,]+?)(?:,\{[^}]*\})?\)',J)}
LOOP={'puddle','tornado','fog','blaze','wisp','rad','sludge','plague','heart','stasis','cable'};BAR={'vein','chain','cable','arc'}
ok('표에 서른네 장, 폴더에도 같은 서른네 장',len(T)==34 and set(T)=={f.stem for f in D.glob('*.webp')},set(T)^{f.stem for f in D.glob('*.webp')})
for k,(w,h,ax,ay,c) in T.items():
    w,h,c=int(w),int(h),int(c);cols=6 if w<384 else 4;S=Image.open(D/f'{k}.webp').convert('RGBA');ok(k+' 크기가 표와 같다',S.size==(w*cols,h*-(-c//cols)),(S.size,w,h,c));C=[S.crop((i%cols*w,i//cols*h,i%cols*w+w,i//cols*h+h)) for i in range(c)];A=[q.getchannel('A') for q in C]
    side=[(0,0,w,2),(0,h-2,w,h)]+([] if k in BAR else [(0,0,2,h),(w-2,0,w,h)]);cut=max(sum(a.crop(b).point(lambda v:255 if v>90 else 0).histogram()[255] for b in side) for a in A);ok(k+' 칸 가장자리에서 진하게 잘린 데가 없다',cut<=12,cut)
    m=[a.getextrema()[1] for a in A];ok(k+' 빈 칸이 없다(마지막 칸만 거의 사라져도 된다)',min(m[:-1])>40,m)
    px=[p for q in C[c//4:c//4*3+1] for p in q.resize((40,40)).getdata() if p[3]>120];sat=sum(colorsys.rgb_to_hsv(*(v/255 for v in p[:3]))[2]>.95 for p in px)/max(1,len(px));ok(k+' 하얗게 날아간 점이 다섯에 하나 아래',sat<.2,round(sat,2))
    if k in LOOP and c>3:
        d=lambda a,b:sum(ImageStat.Stat(ImageChops.difference(a,b)).mean);st=[d(C[i],C[i+1]) for i in range(c-1)];ok(k+' 끝 칸에서 첫 칸으로 이어진다',d(C[-1],C[0])<=max(st)*1.8+.5,(round(d(C[-1],C[0]),1),round(max(st),1)))
print(f'R2403·R2404 시트 {n-bad}/{n}');sys.exit(bad>0)

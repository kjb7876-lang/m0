"""식객 원화 시트(Dots SW-2D-R2276, 512칸·발 488)를 webp 로 옮기고 표 mob-2d-r3452-data.js 를 쓴다: python sheets.py <원본 폴더>"""
import sys,os,json
from PIL import Image
src=sys.argv[1];R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));D='assets/r3452/apron-guest/';C=512;sh={}
for k,n in dict(idle_side=4,walk_side=6,walk_down=4,walk_up=4,atk_side=6,atk_down=6,atk_up=6,hit_side=3,death_side=6).items():
    im=Image.open('%s/%s%d.png'%(src,k,n)).convert('RGBA');assert im.size==(C*n,C),(k,im.size)
    if k=='walk_down':   # 원화 네 칸 가운데 셋이 같은 발이 앞 → 두 발이 번갈아 나가게 칸 차례만 바꾼다
        q=im.copy();[q.paste(im.crop((j*C,0,j*C+C,C)),(i*C,0)) for i,j in enumerate((0,2,1,2))];im=q
    im.save('%s/runtime-text/%s%s%d.webp'%(R,D,k,n),quality=88,method=6);sh[k]=im
box=lambda k,i:sh[k].crop((i*C,0,i*C+C,C)).split()[3].point(lambda v:255 if v>40 else 0).getbbox()
T={k:{'path':D+k+str(im.width//C)+'.webp','n':im.width//C,'feet':[min(488,box(k,i)[3]) for i in range(im.width//C)]} for k,im in sh.items()}
vis=round(sum(b[3]-b[1] for b in (box('idle_side',i) for i in range(4)))/4)
row={'name':'화형식당 앞치마 식객','anyRef':1,'full':1,'own':1,'r3452':1,'idle':[],'block':[],'cell':C,'foot':488,'cx':256,'sheets':T,'vis':vis}
js="""// R3452 화형식당 앞치마 식객 전용 2D(Dots SW-2D-R2276): 종이 봉투를 쓰고 큰 접시를 두 손으로 든 군복 손님. 대기·걷기 세 방향·공격 세 방향·피격·재가 되는 죽음.
// 옆모습 작은 그림 한 장(r200/shades/diner-ghoul)뿐이던 몹이라 '@samong:' 표에 덧붙인다. tools/r3452/sheets.py 가 만든다.
(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;T.enemies['@samong:화형식당 앞치마 식객']="""+json.dumps(row,ensure_ascii=False,separators=(',',':'))+""";})();
"""
open(R+'/client-source/mob-2d-r3452-data.js','w').write(js);print('vis',vis,{k:v['feet'] for k,v in T.items()})

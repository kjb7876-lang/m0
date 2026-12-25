"""film6 의 큰 화면을 몹마다 잘라 cmp.py 가 읽는 모양으로: python crop6.py film/raw-<...>"""
import sys,json,os
from PIL import Image
for d in sys.argv[1:]:
    J=json.load(open(d+'/meta.json'));K=1280/960;w,h=round(400*K),round(320*K);O=[f"/tmp/m/film/{o}-{J['mode']}" for o in J['out']];M=[[] for _ in O]
    for o in O:os.makedirs(o,exist_ok=True)
    for f,tag,who,at,t,ea in J['meta']:
        a=Image.open(d+'/'+f)
        for i,o in enumerate(O):
            if who not in(-1,i):continue
            x,y=at[i];x0,y0=round(x-200*K),round(y-215*K);nm='%03d.png'%len(M[i]);a.crop((x0,y0,x0+w,y0+h)).save(o+'/'+nm);M[i].append([nm,tag,[t,*ea[i]]])
    for o,m in zip(O,M):
        # 서기 네 장이 앞에 오도록 하는 옛 순서와 상관없이 cmp 는 꼬리표로 고른다
        json.dump(m,open(o+'/meta.json','w'))

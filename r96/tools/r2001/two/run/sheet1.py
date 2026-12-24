import sys,os;from PIL import Image
d,out=sys.argv[1:3];S=int(sys.argv[3]) if len(sys.argv)>3 else 300
fs=[f for f in ('walk_side6','walk_down4','walk_up4','atk_side6','atk_down6','atk_up6','idle_side4','hit_side3') if any(os.path.exists(f'{d}/{f}.{e}') for e in('webp','png'))]
rows=[]
for f in fs:
    p=next(f'{d}/{f}.{e}' for e in('webp','png') if os.path.exists(f'{d}/{f}.{e}'));a=Image.open(p).convert('RGBA');n=a.width//a.height;c=a.height
    r=Image.new('RGB',(S*6,S),(120,120,116))
    for i in range(min(n,6)):
        t=a.crop((i*c,0,i*c+c,c)).resize((S,S),3);r.paste(t,(i*S,0),t)
    rows.append(r)
im=Image.new('RGB',(S*6,S*len(rows)));[im.paste(r,(0,i*S)) for i,r in enumerate(rows)];im.save(out,quality=88);print(fs,im.size)

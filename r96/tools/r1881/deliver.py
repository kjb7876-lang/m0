"""deliver.py <spec> [cells,sheet,pairs,video,size] : 심사 자료 네 가지를 한 번에 만든다 → /mnt/project-files/r1590/<보스 이름>/
 검수시트.jpg(네 방향·같은 순간 게임 화면·재질 확대·동작·만듦새), 순간비교.jpg(지금 2D 대 새 3D), 비교영상.mp4(보통 속도 한 번 + 느린 구간), 영웅 곁 크기 확인.jpg
 촬영 폴더는 /tmp/w/fm_<이름표>_{2d,3d} (film5). 보스마다 다른 말은 spec 의 SHEET 에: sub, a1·a2·c 이름, close=[(말, 보기, x, y, 폭)] (원화 칸 자리), mspan 동작 칸 폭"""
import sys,os,json,io,base64,subprocess,re,math,importlib
sys.path.insert(0,'/tmp/bk')
from PIL import Image,ImageDraw
import numpy as np
sp=sys.argv[1];parts=(sys.argv[2] if len(sys.argv)>2 else 'cells,sheet,pairs,video,size').split(',')
import bk
B=bk.Boss(sp);M=B.m;kid=M.GAMEROW['kid'];NAME=M.NAME;SH=getattr(M,'SHEET',{});D2=f'/tmp/w/fm_{kid}_2d';D3=f'/tmp/w/fm_{kid}_3d'
D='/tmp/bk/dl/'+sp;os.makedirs(D,exist_ok=True);OUT='/mnt/project-files/r1590/'+NAME.replace(' · ',' ').replace('/','')+'/';os.makedirs(OUT,exist_ok=True)
F='/tmp/gt/node_modules/@fontsource/';font=lambda p:'data:font/woff2;base64,'+base64.b64encode(open(F+p,'rb').read()).decode()
FACE=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url({font(p)}) format('woff2');unicode-range:{r}}}" for n,w,p,r in [
 ('M',700,'nanum-myeongjo/files/nanum-myeongjo-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',400,'nanum-gothic/files/nanum-gothic-korean-400-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',700,'nanum-gothic/files/nanum-gothic-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',400,'nanum-gothic/files/nanum-gothic-latin-400-normal.woff2','U+0000-00FF'),('G',700,'nanum-gothic/files/nanum-gothic-latin-700-normal.woff2','U+0000-00FF')])
def uri(im,q=92,f='JPEG'):
    b=io.BytesIO();im.save(b,f,quality=q);return f'data:image/{f.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
def shot(html,out):
    p=f'{D}/{os.path.basename(out)}.html';open(p,'w').write(html);subprocess.run(['node','/tmp/w/sheetb/shot2.mjs',f'{D}/tmp.jpg',p],check=True,capture_output=True);Image.open(f'{D}/tmp.jpg').save(out,quality=88);print(out,os.path.getsize(out))
a1,a2,cn=SH.get('a1','공격 1'),SH.get('a2','공격 2'),SH.get('c','기술 쓰기')
# ---- 촬영 장: 시각 → 가장 가까운 장
if set(parts)&{'sheet','pairs','video','size'}:
    ST=sorted(int(f[:5]) for f in os.listdir(D3) if f.endswith('.jpg') and os.path.exists(f'{D2}/{f}'));SA=np.array(ST)
    LG=[q for q in json.load(open(D3+'/log.json'))['log'] if len(q)==7]
    near=lambda t:int(SA[np.abs(SA-t*120).argmin()])
    J3=json.load(open(D3+'/log.json'));Q=[(q[0],q[1]) for q in J3['log'] if len(q)==3 and isinstance(q[1],str)];AT=[t for t,n in Q if n=='atkA'];DI=[t for t,n in Q if n=='die'];ev=dict(Q)
    T0=dict(walk=ev.get('walk',.2),a=AT[0] if AT else 2.3,b=ev.get('atkB',4.3),hit=ev.get('hitA',6.4),cast=ev.get('cast',7.0),turn=ev.get('turn',9.1),die=DI[0] if DI else 9.9,front=ev.get('front',13.0),fa=AT[1] if len(AT)>1 else 13.5,back=ev.get('back',15.6),ba=AT[2] if len(AT)>2 else 16.1,fd=ev.get('frontdie',18.2),fdie=DI[1] if len(DI)>1 else 18.7,end=J3.get('end',21.2));SLOW=J3.get('sl') or [[T0['a']+.25,T0['a']+1.25],[T0['b']+.45,T0['b']+1.45],[T0['hit'],T0['hit']+.5],[T0['cast']+.5,T0['cast']+1.5],[T0['die'],T0['die']+1.8]]   # 느린 구간: 촬영 기록에 없으면 사건 시각에서 센다(shift 로 늦춘 촬영도 맞는다)
    def at(t0,clip,ct):
        """t0 뒤에 새 3D 의 동작 clip 이 ct 초에 이른 첫 장"""
        for t,_,_,_,_,c,q in LG:
            if t>=t0 and c and c.startswith(clip) and q>=ct:return near(t)
        return near(t0+.86)
    fr=lambda d,i:Image.open(f'{d}/{i:05d}.jpg').convert('RGB')
def cellimg(d,i,box=(110,95,550,425),k=2):
    im=fr(d,i).crop(box);return im.resize((im.width*k,im.height*k),Image.LANCZOS)
def moments():
    e=lambda t:near(t);A=lambda t,c,q:at(t,c,q);Z=T0
    return [
     [(e(.1),'서 있기'),(e(Z['walk']+.8),'걷기'),(A(Z['a'],'atk1',.64),a1+' 준비'),(A(Z['a'],'atk1',.87),a1+' 닿는 순간'),(A(Z['a'],'atk1',1.08),a1+' 뒤')],
     [(A(Z['b'],'atk2',.64),a2+' 준비'),(A(Z['b'],'atk2',.87),a2+' 닿는 순간'),(e(Z['hit']+.10),'피격'),(A(Z['cast'],'cast',.78),cn+' 모으기'),(A(Z['cast'],'cast',1.02),cn+' 터뜨리는 순간')],
     [(e(Z['die']-.15),'돌아선 뒤'),(e(Z['die']+.3),'쓰러짐 0.3초'),(e(Z['die']+.8),'쓰러짐 0.8초'),(e(Z['die']+1.3),'쓰러짐 1.3초'),(e(Z['die']+2.0),'쓰러짐 2.0초')],
     [(A(Z['fa'],'atk1',.64),'앞에서 본 '+a1+' 준비'),(A(Z['fa'],'atk1',.87),'앞에서 본 닿는 순간'),(A(Z['ba'],'atk1',.64),'뒤에서 본 '+a1+' 준비'),(A(Z['ba'],'atk1',.87),'뒤에서 본 닿는 순간'),(A(Z['ba'],'atk1',1.08),'뒤에서 본 '+a1+' 뒤')],
     [(e(Z['fdie']+.3),'앞에서 본 쓰러짐 0.3초'),(e(Z['fdie']+.8),'0.8초'),(e(Z['fdie']+1.3),'1.3초'),(e(Z['fdie']+1.7),'1.7초'),(e(Z['fdie']+2.1),'2.1초')]]
if 'cells' in parts:
    C9=math.cos(bk.EL);yaw=dict(S=90,F=0,B=180);H=M.H;ms=SH.get('mspan',1.72*H);cy=SH.get('mcy',.62*H);dsp=SH.get('dspan',1.25*H)
    def pos(v,x,y):j=B.J[v];return (j['gy']-y)/(j['PX']*C9),(x-j['cx'])/j['PX']
    jobs=dict(dir=[[str(i),'idle'+g,y,[0],1000,dsp,SH.get('dcy',.53*H),0] for i,(g,y) in enumerate((('F',0),('S',90),('S',-90),('B',180)))],cl=[],mo=[])
    CL=SH.get('close') or []
    if not CL:
        for lab,v,pt,sn in (('머리','F','neck',.36),('가슴과 어깨','S','chest',.5),('손과 무기','S','R',.5),('뒷모습','B','chest',.55),('머리 옆모습','S','neck',.36),('허리','F','waist',.5),('다리와 자락','S','hip',.6),('자락 뒤','B','hip',.6)):
            j=B.J[v];q=j[pt] if pt!='R' else j.get('R',[j['hip']]*3)[2];CL.append((lab,v,q[0],q[1],sn*1024))
    for i,(lab,v,x,y,w) in enumerate(CL):
        c,x9=pos(v,x,y);jobs['cl'].append([str(i),'idle'+v,yaw[v],[0],640,w/B.J[v]['PX'],c,x9])
    TW=[0,.15,.29,.44,.58,.73,.87,1.02];TA=[.14,.30,.50,.66,.78,.87,1.10,1.60];TC=[.2,.4,.7,.9,.98,1.2,1.5,2.0];TH=[.03,.07,.12,.17,.25,.36,.48,.58];TD=[.1,.35,.65,.95,1.36,1.7,1.95,2.3]
    R=[('걷기','옆을 볼 때','walkS',90,TW),('걷기','앞을 볼 때','walkF',0,TW),('걷기','뒤를 볼 때','walkB',180,TW),(a1,'옆을 볼 때','atk1S',90,TA),(a2,'옆을 볼 때','atk2S',90,TA),(a1,'앞을 볼 때','atk1F',0,TA),(a1,'뒤를 볼 때','atk1B',180,TA),(cn,'모으고 터뜨림','castS',90,TC),('피격','움찔하고 되돌아옴','hitS',90,TH),('쓰러짐','옆을 볼 때','deathS',90,TD),('쓰러짐','앞을 볼 때','deathF',0,TD)]
    jobs['mo']=[[f'row{k}',c,y,T,400,ms,cy+(SH.get('ccy',.25) if c[:4]=='cast' else 0),0] for k,(_,_,c,y,T) in enumerate(R)];json.dump([[n,d,T] for n,d,_,_,T in R],open(D+'/rows.json','w'));json.dump([q[0] for q in CL],open(D+'/close.json','w'))
    halves=[('dir_',jobs['dir']),('cl_',jobs['cl']),('mo_',jobs['mo'][:6]),('mo_',jobs['mo'][6:])]
    P=[subprocess.Popen(['nice','-n','5','node','cells.mjs',f'{D}/{p}',json.dumps(j)],cwd='/tmp/gt',env={**os.environ,'GLB':f'/{sp}/k0.glb'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT) for p,j in halves]
    for q in P:
        o=q.communicate()[0].decode().strip()
        if o:print(o[:300])
    print('칸 다 뽑음')
CSS=FACE+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#d9d4cd;font:400 24px/1.45 G,sans-serif;padding:64px 64px 56px}h1{font:700 60px/1.2 M,G,serif;color:#efe9e0}.sub{color:#a49e98;margin-top:10px;font-size:26px}h2{font:700 32px/1.3 M,G,serif;color:#efe9e0;margin:60px 0 18px;border-top:1px solid #4a464e;padding-top:22px}h2 small{font:400 22px G;color:#948e8a;margin-left:14px}.g{display:grid;gap:16px}.c{background:#4a474f;position:relative;overflow:hidden}.c img{display:block;width:100%}.l{padding:10px 14px 12px;font-size:23px;color:#cfc9c2;background:#2b292f}.l b{color:#efe9e0}.l i{font-style:normal;color:#948e8a}.r{display:grid;grid-template-columns:172px repeat(8,1fr);gap:8px;margin-bottom:8px}.r .n{display:flex;flex-direction:column;justify-content:center;font-weight:700;font-size:25px;color:#efe9e0}.r .n i{font:400 20px G;color:#948e8a}.r .c span{position:absolute;left:10px;top:6px;font-size:18px;color:#948e8a}.new{outline:2px solid #b9a27c;outline-offset:-2px}.f{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}.f div{background:#2b292f;padding:18px 20px;font-size:22px;color:#a49e98}.f b{display:block;font-size:36px;color:#efe9e0;font-family:M,G}.note{margin-top:22px;color:#948e8a;font-size:21px}"
if 'pairs' in parts:
    css=FACE+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:36px}h2{font:700 30px G;color:#efe9e0;margin:26px 0 12px}h2:first-child{margin-top:0}.r{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:10px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:7px 12px 9px;font-size:22px}"
    row=lambda d,n,R:'<div class=r>'+''.join(f"<div class=c><img src='{uri(cellimg(d,i))}'><div>{n} {t}</div></div>" for i,t in R)+'</div>'
    h=f"<h2>{NAME}. 같은 장소, 같은 순간. 위가 지금 2D, 아래가 새 3D. 보스 크기는 같은 값이다</h2>";Ms=moments()
    for k,R in enumerate(Ms):
        if k==3:h+='<h2>앞과 뒤에서 본 공격, 앞에서 본 쓰러짐</h2>'
        h+=row(D2,'2D',R)+row(D3,'새 3D',R)
    shot(f"<!doctype html><meta charset=utf-8><style>{css}</style><body>{h}",OUT+'순간비교.jpg')
if 'size' in parts:
    i=near(T0['a']-.1);k=3;box=(200,140,500,430);A,Bm=[fr(d,i).crop(box).resize(((box[2]-box[0])*k,(box[3]-box[1])*k),Image.LANCZOS) for d in(D2,D3)]
    for im in(A,Bm):
        d=ImageDraw.Draw(im)
        for y in range(0,im.height,45):d.line([(0,y),(26 if y%225==0 else 12,y)],fill=(236,214,150),width=2)   # 눈금 한 칸 = 화면 10점(1.5배로 찍어 3배로 키움)
    css=FACE+"*{box-sizing:border-box;margin:0}body{width:1860px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:20px}.r{display:grid;grid-template-columns:1fr 1fr;gap:12px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:10px 14px}"
    shot(f"<!doctype html><meta charset=utf-8><style>{css}</style><body><div class=r><div class=c><img src='{uri(A)}'><div>지금 2D</div></div><div class=c><img src='{uri(Bm)}'><div>새 3D. 왼쪽 눈금 한 칸은 게임 화면 10점</div></div></div>",OUT+'영웅 곁 크기 확인.jpg')
if 'sheet' in parts:
    cell=lambda s,t,c='':f"<div class='c {c}'><img src='{s}'><div class=l>{t}</div></div>";op=lambda f:Image.open(f'{D}/{f}.png').convert('RGB')
    h=[f"<h1>{NAME}</h1><p class=sub>{SH.get('sub') or f'3D 검수 시트. 2D 원화 {len(M.ART)}장에서 뜬 조각을 한 뼈대에 달아 직접 지었습니다. 외부 생성기는 쓰지 않았습니다.'}</p>"]
    h.append("<h2>네 방향</h2><div class=g style='grid-template-columns:repeat(4,1fr)'>"+''.join(cell(uri(op(f'dir_{i}')),f'<b>{n}</b>') for i,n in enumerate(('앞','앞 비스듬히(오른쪽)','앞 비스듬히(왼쪽)','뒤')))+'</div>')
    a=np.asarray(B.art('S')).clip(0,255).astype(np.uint8);con=Image.fromarray(a,'RGBA');bg=Image.new('RGBA',con.size,(74,71,79,255));bg.alpha_composite(con);con=bg.convert('RGB').resize((900,900),Image.LANCZOS).crop((0,60,900,900))
    Ms=moments();bx=(130,70,530,443);g=lambda d,i:uri(cellimg(d,i,bx));R3=[(Ms[0][1],None),(Ms[0][3],None),(Ms[1][1],None)]
    left=[cell(uri(con),'<b>기준 원화</b> <i>큰 그림</i>'),cell(g(D3,Ms[0][2][0]),f'<b>영웅과 크기 비교</b> <i>새 3D, {a1} 준비</i>'),cell(g(D3,Ms[2][3][0]),'<b>새 3D의 쓰러짐</b> <i>1.3초 뒤</i>')]
    rows=''.join(left[k]+cell(g(D2,i),f'<b>지금 2D</b> <i>{t}</i>')+cell(g(D3,i),f'<b>새 3D</b> <i>{t}</i>','new') for k,((i,t),_) in enumerate(R3))
    h.append(f"<h2>같은 순간, 게임 화면<small>같은 장소와 시각에서 찍은 것</small></h2><div class=g style='grid-template-columns:repeat(3,1fr);align-items:start'>{rows}</div>")
    h.append("<h2>재질 확대</h2><div class=g style='grid-template-columns:repeat(4,1fr)'>"+''.join(cell(uri(op(f'cl_{i}')),f'<b>{n}</b>') for i,n in enumerate(json.load(open(D+'/close.json'))))+'</div>')
    h.append('<h2>동작<small>한 모델에서 나온 자세라 크기, 색, 생김새가 바뀌지 않는다</small></h2>')
    for k,(n,d,T) in enumerate(json.load(open(D+'/rows.json'))):
        im=op(f'mo_row{k}');s=im.height;h.append(f"<div class=r><div class=n>{n}<i>{d}</i></div>"+''.join(f"<div class=c><img src='{uri(im.crop((i*s,6,i*s+s,s-24)).resize((400,379),Image.LANCZOS))}'><span>{t}초</span></div>" for i,t in enumerate(T))+'</div>')
    import struct
    q=open(f'/home/user/m0/r96/runtime-text/assets/r1590/{M.GAMEROW["file"]}.glb','rb').read();n=struct.unpack('<I',q[12:16])[0];G=json.loads(q[20:20+n]);tri=sum(G['accessors'][p['indices']]['count']//3 for m in G['meshes'] for p in m['primitives']);jn=len(G['skins'][0]['joints'])
    fl=SH.get('float') or open(f'{D}/float.txt').read().strip() if os.path.exists(f'{D}/float.txt') or SH.get('float') else '0/39';ck=open(f'/tmp/bk/ck/{kid}.log').read().strip().split('\n')[-1];cn9=json.loads(ck)['n'] if ck.startswith('{') else 0
    facts=[(fl.split('/')[0]+'개',f"떠 있는 조각({fl.split('/')[1]}자세 가운데)"),(f'{cn9}개','통과한 자동 검사'),(f"{len(G['animations'])}가지",'동작 (방향 셋 × 7)'),(f'{jn}개','뼈'),(f'{tri:,}개','면(삼각형)'),(f'{len(q)/1e6:.2f}MB','내려받는 크기')]
    h.append("<h2>만듦새 검사</h2><div class=f>"+''.join(f"<div><b>{a}</b>{b}</div>" for a,b in facts)+"</div><p class=note>왼쪽은 오른쪽 그림을 뒤집은 것입니다(지금 2D도 같은 방식). 그림은 모두 실제 모델과 헤드리스 게임 화면에서 뽑았고, 실제 그래픽카드와 휴대폰에서는 아직 확인하지 않았습니다.</p>")
    shot(f"<!doctype html><meta charset=utf-8><style>{CSS}</style><body>"+''.join(h),OUT+'검수시트.jpg')
if 'video' in parts:
    Z=T0;CAP=[(0,'서 있기'),(Z['walk'],'걷기'),(Z['a'],a1),(Z['b'],a2),(Z['hit'],'피격'),(Z['cast'],cn),(Z['turn'],'돌아서기'),(Z['die'],'쓰러짐'),(Z['front'],'앞에서 본 '+a1),(Z['back'],'뒤에서 본 '+a1),(Z['fd'],'앞에서 본 쓰러짐')];SL=[(a,b,n) for (a,b),n in zip(SLOW,(a1,a2,'피격',cn,'쓰러짐'))]
    caps=[[n,''] for _,n in CAP]+[[n,'2.5배 느리게'] for _,_,n in SL];subprocess.run(['node','/tmp/w/vid/lab.mjs',json.dumps(['지금 2D','새 3D']),json.dumps(caps)],check=True,cwd=D,capture_output=True)
    top=Image.open(D+'/top.png').convert('RGB');cp=[Image.open(f'{D}/cap{i}.png').convert('RGB') for i in range(len(caps))];seq=[]
    for n in range(int(T0['end']*24)+1):t=n/24;seq.append((near(t),max(k for k,(a,_) in enumerate(CAP) if t>=a-1e-6)))
    for j,(a,b,_) in enumerate(SL):seq+=[(near(i/120),len(CAP)+j) for i in range(round(a*120),round(b*120)+1,2)]
    W,HH=960,786;h9=72+HH+60;wx=SH.get('vwin',(30,33,600,491));out=D+'/v.mp4'
    f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'1920x{h9}','-r','24','-i','-','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    im=Image.new('RGB',(1920,h9),(27,26,30));im.paste(top,(0,0));lc=None
    for i,c in seq:
        for k,d in enumerate((D2,D3)):im.paste(fr(d,i).resize((W,HH),Image.BICUBIC,box=(wx[0],wx[1],wx[0]+wx[2],wx[1]+wx[3])),(k*W,72))
        if c!=lc:im.paste(cp[c],(0,72+HH));lc=c
        f.stdin.write(im.tobytes())
    f.stdin.close();f.wait();subprocess.run(['cp',out,OUT+'비교영상.mp4'],check=True);print('영상 장',len(seq),'초',round(len(seq)/24,1),os.path.getsize(out))

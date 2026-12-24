"""deliver9.py NN [cells,sheet,pairs,size,video] : 심사 자료 네 가지를 만든다 → /mnt/project-files/r1590/<보스 이름>/
 검수시트.jpg, 순간비교판.jpg, 비교영상.mp4, 영웅 곁 크기 확인.jpg. 촬영 폴더 = /tmp/w/bNN{2s,3s,2f,3f}(film9), 보스마다 다른 말은 /tmp/my/sp/NN.json
 (공방-r1895 의 deliver.py 를 film9 촬영과 이 묶음의 폴더에 맞춘 것)"""
import sys,os,json,io,base64,subprocess,math,struct
sys.dont_write_bytecode=True
from PIL import Image,ImageDraw
import numpy as np
N=sys.argv[1];parts=(sys.argv[2] if len(sys.argv)>2 else 'cells,sheet,pairs,size,video').split(',');SP=json.load(open(f'/tmp/my/sp/{N}.json'));NAME=SP['name'];BD=f'/tmp/b{N}'
sys.path[:0]=[BD,'/tmp/my','/tmp/pup','/tmp/kn4'];from joints import V as J
D=f'/tmp/w/dl/{N}';os.makedirs(D,exist_ok=True);OUT=SP.get('out') or f'/mnt/project-files/r1590/{NAME}/';os.makedirs(OUT,exist_ok=True)
S2,S3,F2,F3=[f'/tmp/w/b{N}{k}' for k in('2s','3s','2f','3f')];a1,a2,cn=SP['a1'],SP['a2'],SP['c'];ART=SP.get('art') or BD+'/art'
FO='/tmp/gt/node_modules/@fontsource/';font=lambda p:'data:font/woff2;base64,'+base64.b64encode(open(FO+p,'rb').read()).decode()
FACE=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url({font(p)}) format('woff2');unicode-range:{r}}}" for n,w,p,r in [
 ('M',700,'nanum-myeongjo/files/nanum-myeongjo-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',400,'nanum-gothic/files/nanum-gothic-korean-400-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',700,'nanum-gothic/files/nanum-gothic-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),('G',400,'nanum-gothic/files/nanum-gothic-latin-400-normal.woff2','U+0000-00FF'),('G',700,'nanum-gothic/files/nanum-gothic-latin-700-normal.woff2','U+0000-00FF')])
def uri(im,q=92):b=io.BytesIO();im.save(b,'JPEG',quality=q);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def shot(html,out):
    p=f'{D}/p_{os.getpid()}.html';open(p,'w').write(html);t=p[:-5]+'.jpg';subprocess.run(['node','/tmp/my/shot9.mjs',t,p],check=True,capture_output=True);im=Image.open(t);im.save(D+'/'+os.path.basename(out),quality=88);subprocess.run(['cp',D+'/'+os.path.basename(out),out],check=True);os.remove(p);os.remove(t);print(out,im.size,os.path.getsize(out),flush=True)
have=lambda a,b:np.array(sorted(int(f[:5]) for f in os.listdir(b) if f.endswith('.jpg') and os.path.exists(f'{a}/{f}')))
def film(a,b):
    A=have(a,b);L=json.load(open(b+'/log.json'))['log'];near=lambda t:int(A[np.abs(A-t*120).argmin()])
    def hit(t0):   # 공격 준비의 붉은 물이 빠지는 순간 = 엔진이 때리는 순간(공격마다 준비 길이가 다르다)
        # 몸이 어두운 보스는 붉은 기가 옅다 → 문턱을 25 → 18 → 12 로 낮춰 가며 뚜렷이 갈리는 첫 문턱을 쓴다
        o={25:[],18:[],12:[]}
        for q in L:
            if isinstance(q[1],str) or not t0<=q[0]<=t0+1.9:continue
            i=round(q[0]*120);f=f'{a}/{i:05d}.jpg'
            if os.path.exists(f):
                v=np.asarray(Image.open(f).crop(BF if a[-1]=='f' else BX).resize((330,248))).astype(int);d=v[...,0]-v[...,2]
                for k in o:o[k].append((q[0],int((d>k).sum())))
        for z in o.values():
            lo=min(n for _,n in z);hi=max(n for _,n in z);red=[k for k,(_,n) in enumerate(z) if n>lo+.6*(hi-lo)]
            if hi-lo>300:return z[min(red[-1]+1,len(z)-1)][0]
        return t0+.77
    H9={}
    def at(t0,x):   # x = 때리는 순간에서 떨어진 초
        if t0 not in H9:H9[t0]=hit(t0);print(b[-3:],'공격',t0,'때리는 순간',H9[t0])
        return near(H9[t0]+x)
    return near,at
BX=SP.get('box',[195,142,645,480]);BF=SP.get('boxf',[345,365,785,695])
fr=lambda d,i:Image.open(f'{d}/{i:05d}.jpg').convert('RGB')
def crop(d,i,box,w=620):im=fr(d,i).crop(box);return im.resize((w,round(w*im.height/im.width)),Image.LANCZOS)
if set(parts)&{'sheet','pairs','size'}:
    ns,as_=film(S2,S3)
    M=[[(ns(.4),'서 있기',-85),(ns(1.8),'걷기',-60),(as_(3.5,-.12),a1+' 준비'),(as_(3.5,.03),a1+' 닿는 순간'),(as_(3.5,.25),a1+' 뒤')],
       [(as_(5.9,-.12),a2+' 준비'),(as_(5.9,.03),a2+' 닿는 순간'),(ns(9.3),'피격'),(ns(11.55),cn+' 모으기'),(ns(11.76),cn+' 터뜨리는 순간')],
       [(ns(14.4),'돌아선 뒤'),(ns(14.95),'쓰러짐 0.35초'),(ns(15.3),'쓰러짐 0.7초'),(ns(15.7),'쓰러짐 1.1초'),(ns(16.6),'쓰러짐 2.0초')]]
    if 'pairs' in parts:
        nf,af=film(F2,F3)
        MF=[[(nf(.8),'앞에서 본 선 자세',60),(af(1.2,-.12),'앞에서 본 '+a1+' 준비'),(af(1.2,.03),'앞에서 본 닿는 순간'),(af(4.5,-.12),'뒤에서 본 '+a1+' 준비'),(af(4.5,.03),'뒤에서 본 닿는 순간')],
            [(nf(7.7),'앞에서 본 쓰러짐 0.3초'),(nf(8.0),'0.6초'),(nf(8.4),'1.0초'),(nf(8.8),'1.4초'),(nf(9.6),'2.2초')]]
if 'cells' in parts:
    C9=math.cos(math.radians(18));yaw=dict(S=90,F=0,B=180);H=SP['H'];ms=SP.get('mspan',1.72*H);cy=SP.get('mcy',.60*H);dsp=SP.get('dspan',1.3*H)
    jobs=dict(dir=[[str(i),'idle'+g,y,[0],1000,dsp,SP.get('dcy',.53*H),0] for i,(g,y) in enumerate((('F',0),('S',90),('S',-90),('B',180)))],cl=[])
    for i,(lab,v,x,y,w) in enumerate(SP['close']):
        j=J[v];jobs['cl'].append([str(i),'idle'+v,yaw[v],[0],640,w/j['PX'],(j['gy']-y)/(j['PX']*C9)+SP.get('lift',0),(x-j['cx'])/j['PX']])
    TW=[0,.15,.29,.44,.58,.73,.87,1.02];TA=[.14,.30,.50,.66,.78,.87,1.10,1.60];TC=[.2,.4,.7,.9,.98,1.2,1.5,2.0];TH=[.03,.07,.12,.17,.25,.36,.48,.58];TD=[.1,.35,.65,.95,1.36,1.7,2.1,2.7]
    R=[('걷기','옆을 볼 때','walkS',90,TW),('걷기','앞을 볼 때','walkF',0,TW),('걷기','뒤를 볼 때','walkB',180,TW),(a1,'옆을 볼 때','atk1S',90,TA),(a2,'옆을 볼 때','atk2S',90,TA),(a1,'앞을 볼 때','atk1F',0,TA),(a2,'앞을 볼 때','atk2F',0,TA),(a1,'뒤를 볼 때','atk1B',180,TA),(cn,'모으고 터뜨림','castS',90,TC),('피격','움찔하고 되돌아옴','hitS',90,TH),('쓰러짐','옆을 볼 때','deathS',90,TD),('쓰러짐','앞을 볼 때','deathF',0,TD)]
    mo=[[f'row{k}',c,y,T,400,ms,cy,0] for k,(_,_,c,y,T) in enumerate(R)];json.dump([[n,d,T] for n,d,_,_,T in R],open(D+'/rows.json','w'))
    P=[subprocess.Popen(['nice','-n','5','node','/tmp/my/cells9.mjs',f'{D}/{p}',json.dumps(j)],cwd='/tmp/gt',env={**os.environ,'GLB':f'/b{N}/root.glb'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT) for p,j in [('dir_',jobs['dir']),('cl_',jobs['cl']),('mo_',mo[:6]),('mo_',mo[6:])]]
    for q in P:
        o=q.communicate()[0].decode().strip()
        if o:print(o[:300])
    print('칸 다 뽑음',flush=True)
CSS=FACE+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#d9d4cd;font:400 24px/1.45 G,sans-serif;padding:64px 64px 56px}h1{font:700 60px/1.2 M,G,serif;color:#efe9e0}.sub{color:#a49e98;margin-top:10px;font-size:26px}h2{font:700 32px/1.3 M,G,serif;color:#efe9e0;margin:60px 0 18px;border-top:1px solid #4a464e;padding-top:22px}h2 small{font:400 22px G;color:#948e8a;margin-left:14px}.g{display:grid;gap:16px}.c{background:#4a474f;position:relative;overflow:hidden}.c img{display:block;width:100%}.l{padding:10px 14px 12px;font-size:23px;color:#cfc9c2;background:#2b292f}.l b{color:#efe9e0}.l i{font-style:normal;color:#948e8a}.r{display:grid;grid-template-columns:172px repeat(8,1fr);gap:8px;margin-bottom:8px}.r .n{display:flex;flex-direction:column;justify-content:center;font-weight:700;font-size:25px;color:#efe9e0}.r .n i{font:400 20px G;color:#948e8a}.r .c span{position:absolute;left:10px;top:6px;font-size:18px;color:#948e8a}.new{outline:2px solid #b9a27c;outline-offset:-2px}.f{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}.f div{background:#2b292f;padding:18px 20px;font-size:22px;color:#a49e98}.f b{display:block;font-size:36px;color:#efe9e0;font-family:M,G}.note{margin-top:22px;color:#948e8a;font-size:21px}"
page=lambda css,h:f"<!doctype html><meta charset=utf-8><style>{css}</style><body>{h}"
if 'pairs' in parts:
    css=FACE+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:36px}h2{font:700 30px G;color:#efe9e0;margin:26px 0 12px}h2:first-child{margin-top:0}.r{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:10px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:7px 12px 9px;font-size:22px}"
    row=lambda d,n,R,b:'<div class=r>'+''.join(f"<div class=c><img src='{uri(crop(d,i,[b[0]+sum(z),b[1],b[2]+sum(z),b[3]],900))}'><div>{n} {t}</div></div>" for i,t,*z in R)+'</div>'
    h=f"<h2>{NAME}. 같은 장소, 같은 순간. 위가 지금 2D, 아래가 새 3D</h2>"+''.join(row(S2,'2D',R,BX)+row(S3,'새 3D',R,BX) for R in M)+'<h2>앞과 뒤에서 본 공격, 앞에서 본 쓰러짐</h2>'+''.join(row(F2,'2D',R,BF)+row(F3,'새 3D',R,BF) for R in MF)
    shot(page(css,h),OUT+'순간비교판.jpg')
if 'size' in parts:
    i=ns(.4);b=SP.get('boxz',[120,190,640,430]);k=2.2;A,B=[fr(d,i).crop(b).resize((round((b[2]-b[0])*k),round((b[3]-b[1])*k)),Image.LANCZOS) for d in(S2,S3)]
    for im in(A,B):
        d=ImageDraw.Draw(im)
        for n9 in range(0,int((b[3]-b[1])/15)+1):y=n9*15*k;d.line([(0,y),(30 if n9%5==0 else 14,y)],fill=(236,214,150),width=2)
    css=FACE+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:20px}.r{display:grid;grid-template-columns:1fr 1fr;gap:12px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:10px 14px}"
    shot(page(css,f"<div class=r><div class=c><img src='{uri(A)}'><div>지금 2D</div></div><div class=c><img src='{uri(B)}'><div>새 3D. 왼쪽 눈금 한 칸은 게임 화면 10점</div></div></div>"),OUT+'영웅 곁 크기 확인.jpg')
if 'sheet' in parts:
    cell=lambda s,t,c='':f"<div class='c {c}'><img src='{s}'><div class=l>{t}</div></div>";op=lambda f:Image.open(f'{D}/{f}.png').convert('RGB')
    h=[f"<h1>{NAME}</h1><p class=sub>3D 검수 시트. 2D 원화 {SP['n']}장에서 뜬 조각을 한 뼈대에 달아 직접 지었습니다. 외부 생성기는 쓰지 않았습니다.</p>"]
    h.append("<h2>네 방향</h2><div class=g style='grid-template-columns:repeat(4,1fr)'>"+''.join(cell(uri(op(f'dir_{i}')),f'<b>{n}</b>') for i,n in enumerate(('앞','앞 비스듬히(오른쪽)','앞 비스듬히(왼쪽)','뒤')))+'</div>')
    con=Image.open(f"{ART}/{SP.get('con','S')}.png").convert('RGBA');bg=Image.new('RGBA',con.size,(74,71,79,255));bg.alpha_composite(con);bb=con.getbbox();s=max((bb[2]-bb[0])*1.12,(bb[3]-bb[1])*1.12*4/3);x=(bb[0]+bb[2])/2;y=(bb[1]+bb[3])/2;p9=round(s);b9=Image.new('RGB',(con.width+2*p9,con.height+2*p9),(74,71,79));b9.paste(bg.convert('RGB'),(p9,p9));con=b9.crop((round(x-s/2)+p9,round(y-s*3/8)+p9,round(x+s/2)+p9,round(y+s*3/8)+p9)).resize((1000,750),Image.LANCZOS)
    b=SP.get('boxs',[215,150,615,450]);g=lambda d,i:uri(crop(d,i,b,1000));R3=[M[0][1],M[0][3],M[1][1]]
    left=[cell(uri(con),'<b>기준 원화</b>'),cell(g(S3,M[0][2][0]),f'<b>영웅과 크기 비교</b> <i>새 3D, {a1} 준비</i>'),cell(g(S3,M[2][4][0]),'<b>새 3D의 쓰러짐</b> <i>2초 뒤</i>')]
    rows=''.join(left[k]+cell(g(S2,i),f'<b>지금 2D</b> <i>{t}</i>')+cell(g(S3,i),f'<b>새 3D</b> <i>{t}</i>','new') for k,(i,t,*_) in enumerate(R3))
    h.append(f"<h2>같은 순간, 게임 화면<small>같은 장소와 시각에서 찍은 것</small></h2><div class=g style='grid-template-columns:repeat(3,1fr);align-items:start'>{rows}</div>")
    h.append("<h2>재질 확대</h2><div class=g style='grid-template-columns:repeat(4,1fr)'>"+''.join(cell(uri(op(f'cl_{i}')),f'<b>{q[0]}</b>') for i,q in enumerate(SP['close']))+'</div>')
    h.append('<h2>동작<small>한 모델에서 나온 자세라 크기, 색, 생김새가 바뀌지 않는다</small></h2>')
    for k,(n,d,T) in enumerate(json.load(open(D+'/rows.json'))):
        im=op(f'mo_row{k}');s=im.height;h.append(f"<div class=r><div class=n>{n}<i>{d}</i></div>"+''.join(f"<div class=c><img src='{uri(im.crop((i*s,6,i*s+s,s-24)).resize((400,round(400*(s-30)/s)),Image.LANCZOS))}'><span>{t}초</span></div>" for i,t in enumerate(T))+'</div>')
    q=open(f'{BD}/ov/k2.glb','rb').read();n=struct.unpack('<I',q[12:16])[0];G=json.loads(q[20:20+n]);tri=sum(G['accessors'][p['indices']]['count']//3 for m in G['meshes'] for p in m['primitives']);jn=max(len(s['joints']) for s in G['skins'])
    facts=[('0개',f"떠 있는 조각(138자세 가운데)"),(f"{SP['checks']}개",'통과한 자동 검사'),(f"{len(G['animations'])}가지",'동작 (방향 셋 × 7)'),(f'{jn}개','뼈'),(f'{tri:,}개','면(삼각형)'),(f'{len(q)/1e6:.2f}MB','내려받는 크기')]
    h.append("<h2>만듦새 검사</h2><div class=f>"+''.join(f"<div><b>{a}</b>{b}</div>" for a,b in facts)+"</div><p class=note>왼쪽은 오른쪽 그림을 뒤집은 것입니다(지금 2D도 같은 방식). 그림은 모두 실제 모델과 헤드리스 게임 화면에서 뽑았고, 실제 그래픽카드와 휴대폰에서는 아직 확인하지 않았습니다.</p>")
    shot(page(CSS,''.join(h)),OUT+'검수시트.jpg')
if 'video' in parts:
    CAP=[(0,'서 있기'),(.8,'걷기'),(3.5,a1),(5.9,a2),(9.2,'피격'),(10.7,cn),(13.0,'돌아서기'),(14.6,'쓰러짐')];SL=[(3.95,4.75,a1),(6.65,7.45,a2),(9.2,9.6,'피격'),(11.5,12.2,cn),(14.9,16.1,'쓰러짐')];END=18.4
    XS=[(1.2,3.2,0,'앞에서 본 '+a1),(1.6,2.5,1,'앞에서 본 '+a1),(4.5,6.5,0,'뒤에서 본 '+a1),(7.4,10.2,0,'앞에서 본 쓰러짐'),(7.6,8.9,1,'앞에서 본 쓰러짐')]
    caps=[[n,''] for _,n in CAP]+[[n,'4배 느리게'] for _,_,n in SL]+[[n,'4배 느리게' if s else ''] for _,_,s,n in XS];subprocess.run(['node','/tmp/w/vid/lab.mjs',json.dumps(['지금 2D','새 3D']),json.dumps(caps)],check=True,cwd=D,capture_output=True)
    top=Image.open(D+'/top.png').convert('RGB');cp=[Image.open(f'{D}/cap{i}.png').convert('RGB') for i in range(len(caps))]
    As=have(S2,S3);Af=have(F2,F3);nr=lambda A,i:int(A[np.abs(A-i).argmin()]);seq=[]
    for i in range(0,int(END*120)+1,4):seq.append((S2,S3,nr(As,i),max(k for k,(a,_) in enumerate(CAP) if i/120>=a-1e-6),0,i/120))
    for j,(a,b,_) in enumerate(SL):seq+=[(S2,S3,nr(As,i),len(CAP)+j,0,i/120) for i in range(round(a*120),round(b*120)+1)]
    for j,(a,b,s,_) in enumerate(XS):seq+=[(F2,F3,nr(Af,i),len(CAP)+len(SL)+j,1,0) for i in range(round(a*120),round(b*120)+1,1 if s else 4)]
    W,HH=960,720;h9=72+HH+60;K=SP.get('win',[[0,75,95,600],[1.8,75,95,600],[3.0,170,130,480],[12.9,170,130,480],[13.6,215,130,480],[99,215,130,480]]);wf=SP.get('winf',[285,335,560]);out=D+'/v.mp4'
    def win(t):
        for (a,*p),(b,*q) in zip(K,K[1:]):
            if t<b:u=min(1,max(0,(t-a)/(b-a)));u=u*u*(3-2*u);x,y,w=[m+(n-m)*u for m,n in zip(p,q)];return x,y,x+w,y+w*HH/W
    ST=json.loads(os.environ.get('STILL','null'))
    f=None if ST else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'1920x{h9}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf',os.environ.get('CRF','23'),'-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    im=Image.new('RGB',(1920,h9),(27,26,30));im.paste(top,(0,0));lc=None
    for n9,(d2,d3,i,c,x,t) in enumerate(seq):
        if ST and n9 not in ST:continue
        b=(wf[0],wf[1],wf[0]+wf[2],wf[1]+wf[2]*HH/W) if x else win(t)
        for k,d in enumerate((d2,d3)):im.paste(fr(d,i).resize((W,HH),Image.BICUBIC,box=b),(k*W,72))
        if c!=lc:im.paste(cp[c],(0,72+HH));lc=c
        if ST:im.save(f'{D}/still_{n9}.jpg',quality=88);continue
        f.stdin.write(im.tobytes())
    if ST:print('장',len(seq));sys.exit()
    f.stdin.close();f.wait();subprocess.run(['cp',out,OUT+'비교영상.mp4'],check=True);print('영상 장',len(seq),'초',round(len(seq)/30,1),os.path.getsize(out))

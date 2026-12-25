"""pack.py 번호 moments|sheet|video|all : 촬영(/tmp/w/p번호_{2s,3s,2f,3f})과 모델에서 심사 자료 세 가지를 만든다 → /mnt/project-files/r1590/<보스 이름>/{순간비교.jpg,검수시트.jpg,비교영상.mp4}
 시각은 촬영 기록에서 찾는다(공격이 닿는 때 = 공격을 시킨 때 + 게임의 준비 시간). 다른 것은 cfg.py 한 곳."""
import sys,os,json,io,base64,subprocess,shutil,struct
sys.path[:0]=['/tmp/b2/pack','/tmp/b2/lib']
from PIL import Image
from cfg import C
W='/tmp/w/';F0='/tmp/gt/node_modules/@fontsource/';OUT='/mnt/project-files/r1590/'
font=lambda p:'data:font/woff2;base64,'+base64.b64encode(open(F0+p,'rb').read()).decode()
FACE=lambda:''.join(f"@font-face{{font-family:G;font-weight:{w};src:url({font(p)}) format('woff2');unicode-range:{r}}}" for w,p,r in [(400,'nanum-gothic/files/nanum-gothic-korean-400-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),(700,'nanum-gothic/files/nanum-gothic-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),(400,'nanum-gothic/files/nanum-gothic-latin-400-normal.woff2','U+0000-00FF'),(700,'nanum-gothic/files/nanum-gothic-latin-700-normal.woff2','U+0000-00FF')])
def times(d):
    """촬영 기록 → {사건: 시각}, {사건: 준비 시간}, 그 공격에서 3D 가 쓴 동작"""
    ev={};wu={};ps={};cur=None
    for x in json.load(open(f'{W}{d}/log.json'))['log']:
        if isinstance(x[1],str):
            cur=x[1] if x[1] not in ev else x[1]+'2';ev[cur]=x[0];continue
        if len(x)>8 and x[8] and cur in('atkA','atkB') and cur not in wu:
            wu[cur]=x[8];ps[cur]=x[7]
            if x[6] is not None and x[0]-x[6]>ev[cur]+.05:ev[cur]=round(x[0]-x[6],3)      # 시킨 때보다 늦게 시작한 공격(25번 옆): 정말 시작한 때를 쓴다
    return ev,wu,ps
def near(ds,t):
    """ds 폴더 모두에 있는 그림 중 t 초에 가장 가까운 번호"""
    S=None
    for d in ds:
        q={int(f[:-4]) for f in os.listdir(W+d) if f.endswith('.jpg')};S=q if S is None else S&q
    return min(S,key=lambda i:abs(i-t*120))
def pic(d,i,b):
    im=Image.open(f'{W}{d}/{i:05d}.jpg').convert('RGB').crop(b);im=im.resize((im.width*2,im.height*2),Image.LANCZOS);o=io.BytesIO();im.save(o,'JPEG',quality=92);return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
off=lambda b,x,y=0:(b[0]+x,b[1]+y,b[2]+x,b[3]+y)
def shot(html,out):
    r=subprocess.run(['node','/tmp/w/sheetb/shot2.mjs',out,html],capture_output=True,text=True,cwd='/tmp/w');print(out,r.stdout.strip(),r.stderr[-300:],os.path.getsize(out))
def moments(n,o):
    c=C[n];s,f=c['s'],c['f'];ev,wu,ps=times(f'p{n}_3s');ef,wf,pf=times(f'p{n}_3f');nm=dict(atk1=c['a1'],atk2=c['a2']);A,B=nm[ps['atkA']],nm[ps['atkB']];a,b=ev['atkA'],ev['atkB'];wa,wb=wu['atkA'],wu['atkB'];D=ev['die'];ca=ev['cast']
    X=c.get('sx',{});L=off(s,*X.get('walk',(-25,0)));R=off(s,*X.get('die',(0,0)))
    rows=[[(1.3,c['go'],L),(a+wa*.55,A+' 준비',s),(a+wa+.03,A+', 닿는 순간',s),(a+wa+.32,A+' 뒤',s),(ev['hitB']+.1,'맞음',s)],
     [(b+wb*.62,B+' 준비',s),(b+wb-.09,B+', 닿기 직전',s),(b+wb+.03,B+', 닿는 순간',s),(ca+.62,c['cast']+' 준비',s),(ca+1.05,c['cast'],s)],
     [(D-.45,'돌아선 뒤',R),(D+.2,'쓰러짐 0.2초',R),(D+.7,'쓰러짐 0.7초',R),(D+1.2,'쓰러짐 1.2초',R),(D+2.,'쓰러짐 2.0초',R)]]
    fa,fb,fd=ef['atkA'],ef['atkB'],ef['die'];A2,B2=nm[pf['atkA']],nm[pf['atkB']];G=off(f,*X.get('f0',(20,0)))
    fr=[[(ef['back']-.25,'앞에서 본 선 자세',f),(fa+wf['atkA']*.6,'앞에서 본 '+A2+' 준비',G),(fa+wf['atkA']+.03,'앞에서 본 '+A2+', 닿는 순간',f),(fb+wf['atkB']*.62,'뒤에서 본 '+B2+' 준비',f),(fb+wf['atkB']+.03,'뒤에서 본 '+B2+', 닿는 순간',f)],
     [(fd+.2,'앞에서 본 쓰러짐 0.2초',f),(fd+.7,'0.7초',f),(fd+1.1,'1.1초',f),(fd+1.6,'1.6초',f),(fd+2.2,'2.2초',f)]]
    css=FACE()+"*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:36px}h2{font:700 30px G;color:#efe9e0;margin:26px 0 12px}h2:first-child{margin-top:0}.r{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:10px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:7px 12px 9px;font-size:22px}.n .c{outline:2px solid #6d5b3c}"
    def row(d,L,p,k=''):return f"<div class='r {k}'>"+''.join(f"<div class=c><img src='{pic(d,near([d,d.replace('_3','_2') if '_3' in d else d.replace('_2','_3')],t),b_)}'><div>{p} {x}</div></div>" for t,x,b_ in L)+'</div>'
    h=f"<h2>{c['name']} — 같은 장소, 같은 순간. 위가 지금 2D, 아래가 새 3D (보스 크기 값도 같다)</h2>"
    for q in rows:h+=row(f'p{n}_2s',q,'2D')+row(f'p{n}_3s',q,'새 3D','n')
    h+='<h2>앞과 뒤에서 본 모습</h2>'
    for q in fr:h+=row(f'p{n}_2f',q,'2D')+row(f'p{n}_3f',q,'새 3D','n')
    open(f'{o}/moments.html','w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style><body>{h}');shot(f'{o}/moments.html',f'{o}/순간비교.jpg')
def ginfo(n):
    p=f'/tmp/b2/{n}/out/root.glb';f=open(p,'rb').read();L=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+L]);tri=sum(J['accessors'][p['indices']]['count']//3 for m in J['meshes'] for p in m['primitives']);return tri,len(J['skins'][0]['joints']),len(J['animations'])
def sheet(n,o):
    c=C[n];S=json.load(open(f'/tmp/b2/{n}/show.json'))['close'];SH=f'{o}/sh';shutil.rmtree(SH,ignore_errors=True);os.makedirs(SH);env=dict(os.environ)
    if not os.path.exists(f'{o}/view.json') or os.path.getmtime(f'{o}/out/root.glb')<os.path.getmtime(f'/tmp/b2/{n}/out/root.glb'):print(subprocess.run(['python3','/tmp/b2/pack/rest.py',str(n)],env=dict(env,AUDIT='0'),capture_output=True,text=True).stdout.strip().split('\n')[-1])
    subprocess.run(['ln','-sfn',f'{o}/out',f'/tmp/gt/s{n}']);V=json.load(open(f'{o}/view.json'));sp,cy=c['h']
    cells=lambda glb,pre,J:subprocess.run(['node','cells.mjs',f'{SH}/{pre}',json.dumps(J)],cwd='/tmp/gt',env=dict(env,GLB=glb),capture_output=True,text=True)
    q=cells(f'/b{n}/root.glb','dir_',[['0','idleF',0,[.4],1000,sp,cy],['1','idleS',90,[.4],1000,sp,cy],['3','idleB',180,[.4],1000,sp,cy]]);print(q.stdout[-200:],q.stderr[-200:]);Image.open(f'{SH}/dir_1.png').convert('RGB').transpose(Image.FLIP_LEFT_RIGHT).save(f'{SH}/dir_2.png');Image.open(f'{SH}/dir_3.png').convert('RGB').transpose(Image.FLIP_LEFT_RIGHT).save(f'{SH}/dir_3.png')      # 이 미리보기는 뒤를 볼 때 좌우가 게임과 반대라 되돌린다
    J=[]
    for i,(v,_,bx) in enumerate(S):
        x0,y0,x1,y1=[float(z) for z in bx.split(',')];PX,cx,gy=V[v];J.append([str(i),f'rest_{v}_S',90,[.1],640,round(max(x1-x0,y1-y0)/PX*1.02,4),round((gy-(y0+y1)/2)/PX,4),round(((x0+x1)/2-cx)/PX,4)])
    q=cells(f'/s{n}/root.glb','cl_',J);print(q.stdout[-200:],q.stderr[-200:])
    w=c.get('walk',[0,.19,.37,.56,.75,.94,1.12,1.31]);h1=[.14,.36,.6,.78,.86,1,1.3,1.6];h2=[.14,.4,.66,.78,.88,1.1,1.42,1.75];ca=[.16,.38,.6,.9,1,1.3,1.7,2.1];hi=[.03,.07,.12,.17,.25,.36,.46,.58];de=[.08,.34,.64,.9,1.3,1.85,2.3,2.75]
    R=[(c['go'],c.get('gos','되풀이'),'walkS',w,'k'),(c['go'],'앞을 볼 때','walkF',w,'k'),(c['a1'],'1.80초','atk1S',h1,'a1k'),(c['a1'],'앞을 볼 때','atk1F',h1,'a1k'),(c['a2'],'2.00초','atk2S',h2,'a2k'),(c['a2'],'뒤를 볼 때','atk2B',h2,'a2k'),(c['cast'],'2.30초','castS',ca,'a2k'),('맞음','젖혀졌다 돌아옴','hitS',hi,'k'),('쓰러짐',c['fall'],'deathS',de,'dk'),('쓰러짐','앞을 볼 때','deathF',de,'dk')]
    q=cells(f'/b{n}/root.glb','mo_',[[f'row{i}',cl,dict(S=90,F=0,B=180)[cl[-1]],T,400,*(c[k] if k in c else (c['k'][0],c['k'][1]-.3)),*c.get('kx',{}).get(cl,[])] for i,(_,_,cl,T,k) in enumerate(R)]);print(q.stdout[-200:],q.stderr[-200:])
    for i,(_,_,cl,T,_) in enumerate(R):
        if cl[-1]=='B':
            im=Image.open(f'{SH}/mo_row{i}.png').convert('RGB');z=im.height;q=Image.new('RGB',im.size)
            for j in range(len(T)):q.paste(im.crop((j*z,0,j*z+z,z)).transpose(Image.FLIP_LEFT_RIGHT),(j*z,0))
            q.save(f'{SH}/mo_row{i}.png')
    ev,wu,ps=times(f'p{n}_3s');nm=dict(atk1=c['a1'],atk2=c['a2']);d=[f'p{n}_2s',f'p{n}_3s'];fr=lambda t:f'{near(d,t):05d}';sq=lambda b,dx=0,dy=0:[round((b[0]+b[2])/2-c.get('g',150)+dx),round(b[3]-c.get('g',150)*2.06+dy+15),round((b[0]+b[2])/2+c.get('g',150)+dx),round(b[3]+dy+15)]
    A=Image.open(f'/tmp/b2/{n}/art/'+c.get('con','S')+'.png' if os.path.exists(f'/tmp/b2/{n}/art/'+c.get('con','S')+'.png') else f'/tmp/b2/{n}/art/S0.png').convert('RGBA');bb=A.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();m=30;w_,h_=bb[2]-bb[0]+2*m,bb[3]-bb[1]+2*m;z=max(w_,h_/1.03);cxx,cyy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2;cb=[round(cxx-z/2),round(cyy-z*1.03/2),round(cxx+z/2),round(cyy+z*1.03/2)]
    P=Image.new('RGBA',(z.__ceil__()+4,round(z*1.03)+4),(74,71,79,255));P.alpha_composite(A.crop((max(cb[0],0),max(cb[1],0),min(cb[2],A.width),min(cb[3],A.height))),(max(0,-cb[0]),max(0,-cb[1])));P.convert('RGB').save(f'{SH}/con.png')
    tri,bones,nc=ginfo(n);mb=os.path.getsize(f'/tmp/b2/{n}/out/k2.glb')/1e6;s=c['s'];X=c.get('sx',{});ft=json.load(open(f'{o}/facts.json')) if os.path.exists(f'{o}/facts.json') else []
    G=dict(title=c['name'],sub=f"3D 검수 시트. 2D 원화 {c['arts']}장에서 뜬 조각을 한 뼈대에 달아 직접 지었습니다. 외부 생성기는 쓰지 않았습니다. {c['note']}입니다.",dirs=['앞','앞 비스듬히(오른쪽)','앞 비스듬히(왼쪽)','뒤'],concept=f'{SH}/con.png',cbox=[0,0,P.width,P.height],csize=[740,round(740*P.height/P.width)],dbox=[20,20,980,980],
     game=dict(note='같은 장소와 시각에서 찍은 것',src=[[d[0],'지금 2D'],[d[1],'새 3D']],rows=[dict(cap=c['go'],f=fr(1.3),box=sq(s,*X.get('walk',(-25,0)))),dict(cap=nm[ps['atkA']]+', 닿는 순간',f=fr(ev['atkA']+wu['atkA']+.03),box=sq(s)),dict(cap=nm[ps['atkB']]+', 닿는 순간',f=fr(ev['atkB']+wu['atkB']+.03),box=sq(s))],
      left=[dict(cap='<b>영웅과 크기 비교</b> <i>새 3D, 서 있을 때</i>',f=fr(4.8),box=sq(s)),dict(cap='<b>새 3D의 쓰러짐</b> <i>1.4초</i>',f=fr(ev['die']+1.4),box=sq(s,*X.get('die',(0,0))))]),
     close=[x[1] for x in S],rows=[[a,b_,[f'{t:g}' for t in T]] for a,b_,_,T,_ in R],facts=ft+[['21가지','동작 (방향 셋 × 7)'],[f'{bones}개','뼈'],[f'{tri:,}개','면(삼각형)'],[f'{mb:.2f}MB','내려받는 크기']],
     foot='왼쪽은 오른쪽 그림을 뒤집은 것입니다(지금 2D도 같은 방식). 옆모습은 앞 비스듬히를 씁니다. 그림은 모두 실제 모델과 헤드리스 게임 화면에서 뽑았고, 실제 그래픽카드와 휴대폰에서는 아직 확인하지 않았습니다.')
    json.dump(G,open(f'{o}/sheet.json','w'),ensure_ascii=False);r=subprocess.run(['python3','/tmp/w/sheetg/mk.py',SH,f'{o}/sheet.json',f'{o}/sheet.html'],capture_output=True,text=True);print(r.stderr[-600:]);shot(f'{o}/sheet.html',f'{o}/검수시트.jpg')
def video(n,o,still=None):
    c=C[n];ev,wu,ps=times(f'p{n}_3s');ef,wf,pf=times(f'p{n}_3f');nm=dict(atk1=c['a1'],atk2=c['a2']);a,b=ev['atkA'],ev['atkB'];D=ev['die'];s,f=c['s'],c['f'];ws,wf_=(s[2]-s[0])+40,(f[2]-f[0])+110
    mid=lambda x,w,y1:[round(x-w/2),round(y1-w*.75)];x0,y0=mid((s[0]+s[2])/2,ws,s[3]+8);xw,yw=mid((s[0]+s[2])/2-10,ws+90,s[3]+30);dx=c.get('sx',{}).get('die',(0,0))[0];fx,fy=mid((f[0]+f[2])/2+10,wf_,f[3]+14)
    e=dict(SRC=[[f'p{n}_2s','지금 2D'],[f'p{n}_3s','새 3D']],CAP=[[0,'서 있기'],[ev['walk'],c['go']],[a,nm[ps['atkA']]],[b,nm[ps['atkB']]],[ev['hitB'],'맞음'],[ev['cast'],c['cast']],[ev['turn'],'돌아서기'],[D,'쓰러짐']],WIN=[[0,xw,yw,ws+90],[1.7,xw,yw,ws+90],[2.8,x0,y0,ws],[ev['turn'],x0,y0,ws],[ev['turn']+.7,x0+dx,y0,ws],[22,x0+dx,y0,ws]],
     SL=[[round(a+wa_,2),round(a+wa_+.62,2),2] for wa_ in[wu['atkA']-.12]]+[[round(b+wu['atkB']-.5,2),round(min(b+wu['atkB']+.12,6.25),2),3] if b+wu['atkB']<6.3 else [round(b+wu['atkB']-.35,2),round(b+wu['atkB']+.2,2),3],[ev['hitB'],round(ev['hitB']+.3,2),4],[round(ev['cast']+.85,2),round(ev['cast']+1.45,2),5],[round(D+.2,2),round(D+1.3,2),7]],
     EXTRA=dict(src=[[f'p{n}_2f','지금 2D'],[f'p{n}_3f','새 3D']],win=[fx,fy,wf_],seg=[[.5,2.6,0,'앞에서 본 '+nm[pf['atkA']]],[round(ef['atkA']+wf['atkA']-.14,2),round(ef['atkA']+wf['atkA']+.5,2),1,'앞에서 본 '+nm[pf['atkA']]],[3.4,5.7,0,'뒤에서 본 '+nm[pf['atkB']]],[round(ef['atkB']+wf['atkB']-.5,2),round(min(ef['atkB']+wf['atkB']+.1,4.75),2),1,'뒤에서 본 '+nm[pf['atkB']]],[6.2,9.4,0,'앞에서 본 쓰러짐'],[6.6,7.7,1,'앞에서 본 쓰러짐']]))
    v=f'{o}/vid';os.makedirs(v,exist_ok=True)
    for q in('lab.mjs','cut4.py'):shutil.copy(f'/tmp/b2/pack/{q}',v)
    env=dict(os.environ,END='15.4',CRF='22',**{k:json.dumps(x,ensure_ascii=False) for k,x in e.items()})
    if still:env['STILL']=json.dumps(still)
    r=subprocess.run(['nice','-n','8','python3','cut4.py',f'{o}/비교영상.mp4' if not still else f'{o}/vs'],cwd=v,env=env,capture_output=True,text=True);print(r.stdout[-400:],r.stderr[-600:])
if __name__=='__main__':
    n=int(sys.argv[1]);k=sys.argv[2];o=f'/tmp/b2/pack/out/{n}';os.makedirs(o,exist_ok=True)
    if k in('moments','all'):moments(n,o)
    if k in('sheet','all'):sheet(n,o)
    if k in('video','all'):video(n,o)
    if k=='vstill':video(n,o,[int(x) for x in sys.argv[3].split(',')])
    if k=='ship':
        d=OUT+C[n]['name'].replace(' · ','·');os.makedirs(d,exist_ok=True)
        for q in('순간비교.jpg','검수시트.jpg','비교영상.mp4'):shutil.copyfile(f'{o}/{q}',f'{d}/{q}')
        print(d,[(q,os.path.getsize(f'{d}/{q}')) for q in os.listdir(d)])

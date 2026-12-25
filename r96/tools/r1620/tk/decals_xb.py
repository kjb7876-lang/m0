# 역행 광장·길 깔개: 전차대 · 선로 · 길 따라 비스듬한 선로 · 끊긴 자리와 그려 준 발판 · 대피 화살표 · 글줄 고리 · 피에서 활자로 · 여섯 붓길 · 꺼진 교차로 · 웅덩이와 교정쇄 · 톱니 자국 · 디딤돌 · 별 물감 · 끊긴 실 · 새는 빛 · 빛길
import sys
from decals_s4 import *
from decals_s4 import _uv,_aa,_im,_grid,_sole
from PIL import Image,ImageDraw,ImageFilter
def pn(w,h,c,seed):
    """가로로 이어지는 얼룩(왼쪽 끝과 오른쪽 끝이 맞는다)"""
    n=noise(w*2,h,c,seed);t=np.clip((np.arange(w)/w-.6)/.4,0,1)[None,:];return n[:,:w]*(1-t)+n[:,w-1::-1][:,:w]*0+(n[:,:w]*0) if 0 else n[:,:w]*(1-t)+np.roll(n,w,1)[:,:w]*t
def pw(w,h,c,seed):
    """가로로 정말 이어지는 얼룩: 오른쪽 끝 다음 칸이 왼쪽 첫 칸이다(pn 은 이음매에서 밝기가 한 번 튄다)"""
    n=noise(w*2,h,c,seed);t=np.clip((np.arange(w)/w-.6)/.4,0,1)[None,:];return n[:,w:2*w]*(1-t)+n[:,:w]*t
def diag(rgb,al,L,name,k,am=1.0,ext=0):
    """가로 띠 그림(한 칸 k 픽셀)을 길 방향(오른쪽 아래)으로 45도 돌려 L 칸 네모에 담는다"""
    a=np.dstack([np.clip(rgb,0,255),np.clip(al*am,0,1)*255]).astype('u1')
    if ext:                                                                  # 이음매: 양 끝을 조금 겹치되 두 토막의 짙기를 나눠 갖는다 → 겹친 자리의 짙기가 원래와 똑같아 반투명한 그늘에도 금이 안 뜬다
        e=int(.07*k)+1;a=np.concatenate([a[:,-e:],a,a[:,:e]],1);g=(np.arange(2*e)+.5)/(2*e);q=np.minimum(a[...,3]/255.,.996);q[:,:2*e]=1-(1-q[:,:2*e])**g;q[:,-2*e:]=1-(1-q[:,-2*e:])**(1-g);a[...,3]=(q*255+.5).astype('u1')
    im=Image.fromarray(a,'RGBA');N=int(L*k)
    # 투명한 곳의 색이 가장자리에 검게 배지 않게 미리 곱해 돌린다
    f=np.asarray(im).astype('f4');p=f.copy();p[...,:3]*=f[...,3:]/255;chs=[Image.fromarray(p[...,c]).rotate(-45,Image.BICUBIC,expand=True) for c in range(4)];W,H=chs[0].size;x0,y0=(W-N)//2,(H-N)//2
    q=np.stack([np.asarray(c.crop((x0,y0,x0+N,y0+N))) for c in chs],-1);A=np.clip(q[...,3],0,255);rgb=np.where(A[...,None]>1,q[...,:3]*255/np.maximum(A,1)[...,None],0);save(rgb,A/255,name)
def strip(S,W,k): h,w=int(W*k),int(S*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;return w,h,x,y-W/2
def seamcut(x,S,o=.06): return np.clip((x+o/2)/o,0,1)*np.clip((S+o/2-x)/o,0,1)
Z2=math.sqrt(2)
def turntable(W=16,name='xb_turntable'):
    """전차대: 둥근 구덩이를 덮은 널판 원판, 가운데를 가로지르는 선로, 둘레의 쇠고리와 콘크리트 테"""
    w,h,x,y=_grid(W,W);n=noise(w,h,30,5);n2=noise(w,h,110,6);n3=noise(w,h,12,7);u,v=x-W/2,y-W/2;q=np.hypot(u,v);r=np.random.RandomState(4)
    pl=np.floor(u/.42);tone=r.uniform(.72,1.12,60)[(pl+30).astype(int)%60];wood=np.array((74,60,49),'f4')*tone[...,None]*(.72+.34*n+.22*noise(w,h,6,9))[...,None];wood=np.where((np.abs(((u/.42)%1)-.5)>.455)[...,None],wood*.34,wood);cut=np.abs(((v/3.1+(pl%2)*.5)%1)-.5)>.488;wood=np.where(cut[...,None],wood*.4,wood)
    oil=np.clip((n3-.55)/.2,0,1)*np.exp(-(v/1.9)**2);wood*=(1-.55*oil)[...,None]
    dk=np.zeros_like(wood);out=wood.copy()
    # 선로: 받침 널과 레일 둘
    band=np.abs(v)<1.55;sl=np.abs(((u/.62)%1)-.5)<.30;out=np.where((band&sl)[...,None],np.array((52,43,37),'f4')*(.8+.4*n2)[...,None],out);out=np.where((band&~sl)[...,None],out*.62,out)
    for s in(-1,1):
        d=np.abs(v-s*.86);out=np.where((d<.17)[...,None],np.array((30,28,28),'f4'),out);out=np.where((d<.085)[...,None],np.array((150,140,128),'f4')*(.62+.5*n2)[...,None],out);out=np.where(((v-s*.86<-.035)&(d<.085))[...,None],np.array((206,198,184),'f4')*(.75+.3*n2)[...,None],out)
    a=np.clip((7.05-q)/.05,0,1);out*=(1-.35*np.clip((q-5.6)/1.5,0,1)*np.clip((u+v)/6+.5,0,1))[...,None]
    gap=(q>=7.02)&(q<7.34);out=np.where(gap[...,None],np.array((10,9,11),'f4'),out);ringr=(np.abs(q-7.45)<.10);out=np.where(ringr[...,None],np.array((132,122,110),'f4')*(.55+.6*n2)[...,None],out)
    con=(q>=7.55)&(q<7.92);out=np.where(con[...,None],np.array((112,110,106),'f4')*(.66+.45*n+.16*n2)[...,None],out);seg=np.abs(((np.arctan2(v,u)/(2*math.pi)*28)%1)-.5)>.485;out=np.where((con&seg)[...,None],out*.45,out);li=np.clip(-(u+v)/7.9/1.4,-1,1);out=np.where(con[...,None],out*(1+.22*li)[...,None],out)
    # 원판 둘레 노란 표시(닳았다)
    ye=(np.abs(q-6.72)<.11)&((np.arctan2(v,u)/(2*math.pi)*36)%1<.5)&(n2>.42);out=np.where(ye[...,None],np.array((150,114,40),'f4')*(.8+.3*n2)[...,None],out);save(out,np.clip((7.92-q)/.05,0,1)*.97,name)
def rail(W=10,H=3.2,name='xb_rail'):
    """돌바닥에 묻힌 선로 한 토막(가로로 이어진다): 홈 두 줄, 기름때"""
    w,h,x,y=_grid(W,H);n=pn(w,h,24,8);n2=pn(w,h,70,9);v=y-H/2;rgb=np.zeros((h,w,3),'f4')+np.array((24,23,24),'f4');al=.52*np.clip((1.45-np.abs(v))/.5,0,1)*(.6+.6*n)
    sl=(np.abs(((x/.625)%1)-.5)<.24)&(np.abs(v)<1.22);rgb=np.where(sl[...,None],np.array((58,46,38),'f4')*(.7+.55*n2)[...,None],rgb);al=np.where(sl,.86,al)
    for s in(-1,1):
        d=v-s*.80;g=np.abs(d)<.16;rgb=np.where(g[...,None],np.array((16,15,16),'f4'),rgb);al=np.where(g,.92,al);m=np.abs(d)<.085;rgb=np.where(m[...,None],np.array((146,132,116),'f4')*(.55+.6*n2)[...,None],rgb);al=np.where(m,.98,al);m=np.abs(d+.05)<.028;rgb=np.where(m[...,None],np.array((214,206,192),'f4')*(.7+.3*n2)[...,None],rgb)
    save(rgb,al,name)
def diagrail(d=8.0,name='xb_diagrail',k=46):
    """길을 따라 나란한 선로 둘(이어 붙인다): 가운데는 걷는 길로 비었다"""
    S=d*Z2;W=10.6;w,h,x,q=strip(S,W,k);n=pn(w,h,20,11);n2=pn(w,h,60,12);n3=pn(w,h,140,13);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4')
    for t in(-1,1):
        v=q-t*3.55;bed=np.clip((1.75-np.abs(v)+.35*(n-.5))/.28,0,1);st=np.array((86,80,74),'f4')*(.30+1.15*n3*n2+.25*n2)[...,None];rgb=np.where((bed>0)[...,None],st,rgb);al=np.maximum(al,bed*.90)
        N=round(S/.66);ph=(x/S*N)%1;j=np.floor(x/S*N).astype(int)%N;r=np.random.RandomState(31+t);sk=r.uniform(-.10,.10,N)[j];ln=r.uniform(1.18,1.34,N)[j];sl=(np.abs(ph-.5)<.26)&(np.abs(v-sk)<ln);tn=r.uniform(.72,1.10,N)[j];gr=.8+.35*np.abs(np.sin(v*22+j*3));rgb=np.where(sl[...,None],np.array((78,60,47),'f4')*(tn*gr*(.7+.4*n2))[...,None],rgb);ed=(np.abs(ph-.5)<.26)&(ph>.70)&(np.abs(v-sk)<ln);rgb=np.where(ed[...,None],rgb*.5,rgb);al=np.where(sl,.97,al)
        for s in(-1,1):
            e=v-s*.80;m=np.abs(e-.06)<.14;rgb=np.where(m[...,None],rgb*.42,rgb);m=np.abs(e)<.095;rgb=np.where(m[...,None],np.array((122,78,52),'f4')*(.6+.6*n2)[...,None],rgb);m=np.abs(e+.018)<.046;rgb=np.where(m[...,None],np.array((196,184,168),'f4')*(.66+.36*n2)[...,None],rgb);al=np.where(np.abs(e)<.095,1,al)
    diag(rgb,al,d+W/Z2+.4,name,k,ext=1)
def foot_(d,K2,a,b,s,c,L=.62):
    """맨발 자국 하나: 앞꿈치·발뒤꿈치·바깥 옆날과 발가락 다섯. s = 왼발 -1 / 오른발 1, 발가락은 위쪽(-a)"""
    T=.62;e=lambda u,v,ru,rv:d.ellipse([(a+u*L-ru*L)*K2,(b+(v-rv)*T*L)*K2,(a+u*L+ru*L)*K2,(b+(v+rv)*T*L)*K2],fill=c)      # 화면에서 길 쪽이 눌려 보이니 발도 그만큼 갸름하게
    e(-.17,0,.17,.17);e(.34,.02*s,.15,.115);d.polygon([((a+u*L)*K2,(b+v*T*L*s)*K2) for u,v in((-.17,.165),(.06,.150),(.34,.125),(.34,-.02),(.08,.015),(-.10,-.13))],fill=c)
    for i,(u,v,z) in enumerate(((-.42,-.115,.066),(-.445,-.005,.050),(-.42,.075,.045),(-.375,.140,.040),(-.32,.190,.036))): e(u,v*s,z,z*.9)
def gap(name='xb_gap',k=46):
    """철길이 끊긴 자리: 선로 밑만 내려앉아 레일이 검은 구멍으로 휘었다. 가운데 자갈은 남았고, 구멍마다 흰 물감으로 그려 준 발판 셋과 앞서 건넌 이의 발자국"""
    S=6.4;W=13.2;w,h,x,q=strip(S,W,k);n=noise(w,h,24,21);n2=noise(w,h,70,22);n0=noise(w,h,7,23);r=np.random.RandomState(8);u=x-S/2;e=np.full((h,w),9.,'f4');cc=np.zeros((h,w),'f4')
    for t in(-1,1):
        v=q-t*3.55;c=.16*np.sin(v*1.9+t);wd=(1.42+.22*np.sin(v*2.1+t*1.3)+.50*(n-.5)+.16*(n0-.5))*np.clip((1.58-np.abs(v))/.62,0,1)**.5;z=np.abs(u-c)-wd;f=z<e;e=np.where(f,np.where(np.abs(v)<1.56,z,9),e);cc=np.where(f,u-c+wd,cc)
    m=np.clip(-e/.05,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((7,7,10),'f4');fc=np.clip(cc/.62,0,1);face=(m>0)&(fc<1);rgb=np.where(face[...,None],np.array((92,84,76),'f4')*((1-fc)**1.4*(.55+.6*n2))[...,None]+7,rgb);so=np.clip((.45-e)/.45,0,1)*(1-m);jag=np.clip((.16-e)/.10,0,1)*(1-m)*(n2>.35)
    rgb=np.where((jag>.05)[...,None],np.array((128,118,106),'f4')*(.7+.4*n2)[...,None],np.where((m>.02)[...,None],rgb,np.array((14,13,14),'f4')));al=np.maximum.reduce([m*.99,jag*.95,so*.58]);S2=3;im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(al,0,1)*255]).astype('u1'),'RGBA').resize((w*S2,h*S2));d=ImageDraw.Draw(im);K2=k*S2;P=lambda a,b:((a+S/2)*K2,(b+W/2)*K2)
    for t in(-1,1):                                        # 끊긴 레일 끝이 틈 안으로 휘어 어두워진다
        for s in(-1,1):
            b=t*3.55+s*.80
            for sd in(-1,1):
                for i in range(12): f=i/12;a0=sd*(1.95-1.05*f);a1=sd*(1.95-1.05*(f+1/12));c0=(1-f)**1.2;d.line([P(a0,b+.24*f*f*s*sd),P(a1,b+.24*(f+1/12)**2*s*sd)],fill=(int(132*c0+8),int(92*c0+8),int(66*c0+9),255),width=int(.16*K2*(1-.35*f)))
        for i,(a,b) in enumerate(((-1.06,.05),(.0,-.06),(1.06,.04))):      # 흰 물감 발판: 붓으로 채운 널
            b+=t*3.55;p=[(a+xx+r.uniform(-.03,.03),b+yy+r.uniform(-.04,.04)) for xx,yy in((-.33,-.60),(0,-.63),(.33,-.59),(.34,0),(.32,.61),(0,.58),(-.32,.62),(-.34,0))];d.polygon([P(*z) for z in p],fill=(186,181,165,255))
            for j in range(9): xx=-.285+.071*j+r.uniform(-.015,.015);d.line([P(a+xx,b-.56+r.uniform(-.03,.05)),P(a+xx,b+.56+r.uniform(-.05,.03))],fill=((214,210,195,255),(168,163,148,255),(198,193,178,255))[j%3],width=int(.040*K2))
            foot_(d,K2,a+S/2+.02,b+W/2+(.20 if i%2 else -.20),1 if i%2 else -1,(58,54,52,240),.68)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');diag(a[...,:3],a[...,3]/255,(S+W)/Z2+.3,name,k)
def evacway(d=7.0,name='xb_evacway',k=46):
    """대피 표시(이어 붙인다): 노란 점자 줄 둘과, 위로 향하는 초록 화살표. 화살표마다 맨발·구두·아이 신 자국이 앞서 갔다"""
    S=d*Z2;W=6.4;w,h,x,q=strip(S,W,k);n=pn(w,h,30,31);n2=pn(w,h,90,32);S2=3;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));dr=ImageDraw.Draw(im);K2=k*S2;r=np.random.RandomState(5)
    for s in(-1,1):
        cy=W/2+s*2.55;dr.rectangle((0,(cy-.30)*K2,w*S2,(cy+.30)*K2),fill=(168,132,44,255));N=round(S/.60)
        for i in range(N): dr.line([(i*S/N*K2,(cy-.30)*K2),(i*S/N*K2,(cy+.30)*K2)],fill=(108,84,30,255),width=int(.022*K2))
        for i in range(N):
            for g in(-1,1):
                for hh in(-1,1): a,b=(i+.5+hh*.24)*S/N,cy+g*.14;dr.ellipse(((a-.055)*K2,(b-.055)*K2,(a+.055)*K2,(b+.055)*K2),fill=(206,170,72,255))
    for i in range(2):                                    # 화살표는 위(왼쪽)로
        a=S*(.25+.5*i);p=[(-1.15,0),(-.25,-.95),(-.25,-.38),(1.05,-.38),(1.05,.38),(-.25,.38),(-.25,.95)];dr.polygon([((a+u)*K2,(W/2+v)*K2) for u,v in p],fill=(46,122,86,255));dr.line([((a+u)*K2,(W/2+v)*K2) for u,v in p+[p[0]]],fill=(196,206,192,255),width=int(.055*K2))
    for i in range(9):
        a=(i+.5)*S/9;b=W/2+(-1.45 if i%2 else 1.45)+r.uniform(-.2,.2)
        if abs((a/S*2)%1-.5)>.0: _sole(dr,K2,a,b,3.14+r.uniform(-.2,.2),(1.0,.62,.92)[i%3],(58,62,60,150),0,1 if i%2 else -1)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');wear=np.clip((n*.6+n2*.6-.34)/.16,.30,1);diag(a[...,:3]*(.70+.34*n)[...,None],a[...,3]/255*wear,d+W/Z2+.4,name,k,ext=1)
# 바닥에 적힌 글은 모두 그 장의 정본 문장 그대로다(r1635-review-check 가 정본과 맞춰 본다)
RFB_RING=('돈이 되지 않는다며 읽지 않고 빠르게 넘겨 버렸던 위인전의 그 평온한 일상 페이지들','고흐, 달리, 피카소, 클림트, 모네, 마네라는 여섯 개의 이름도 지우지 않고 그대로 남겨 두었다.','괴물의 육신 위에는 도겸이 암기해야 했던 무수한 위인전 책 표지들이 갑옷처럼 덕지덕지 걸려 있었고','거창한 거장의 필체가 아닌 내 본래의 작고 투박한 글씨로 내 이름을 꾹꾹 눌러 적었다.')
RFD_TEXT='붉은 핏방울들이 차가운 미술관 바닥에 닿을 때마다, 그 피가 스스로 꿈틀거리더니 시꺼먼 인쇄 활자로 뒤바뀌었다.'
def scriptring(W=26,name='xb_scriptring',k=44):
    """책 둘레를 도는 정본 문장 네 줄: 한 줄에 한 문장이 한 바퀴를 돈다. 바깥으로 갈수록 옅다"""
    S2=2;N=int(W*k*S2);im=Image.new('RGBA',(N,N),(0,0,0,0))
    for i,(R,sz,al) in enumerate(((6.2,.86,235),(8.3,.94,205),(10.3,1.02,160),(11.95,.80,105))):
        s=RFB_RING[i]+(' · ' if i<3 else ' · '+RFB_RING[i]+' · ');n=len(s);f=F(int(sz*k*S2));hot=range(s.find('위인전'),s.find('위인전')+3) if '위인전' in s else ()
        for j,ch in enumerate(s):
            if ch==' ': continue
            a=2*math.pi*j/n-2.36;g=Image.new('RGBA',(int(sz*k*S2*1.6),)*2,(0,0,0,0));ImageDraw.Draw(g).text((g.width/2,g.height/2),ch,font=f,fill=(222,84,62,al) if j in hot else (232,202,142,al),anchor='mm',stroke_width=int(.050*k*S2),stroke_fill=(20,11,9,al));g=g.rotate(-math.degrees(a)-90,Image.BICUBIC);im.alpha_composite(g,(int((W/2+R*math.cos(a))*k*S2-g.width/2),int((W/2+R*math.sin(a))*k*S2-g.height/2)))
    d=ImageDraw.Draw(im)
    for R in(5.4,7.25,9.35): d.ellipse([(W/2-R)*k*S2,(W/2-R)*k*S2,(W/2+R)*k*S2,(W/2+R)*k*S2],outline=(186,148,78,215),width=int(.07*k*S2))
    M=int(W*k);a=np.asarray(im.resize((M,M),Image.LANCZOS)).astype('f4');n=noise(M,M,26,4);save(a[...,:3]*(.82+.22*n)[...,None],a[...,3]/255*(.84+.20*n),name)
ROWS,COLS,CW=11,6,.80;STEP=8*Z2/(ROWS+1)                            # 한 토막(여덟 칸) = 열한 자 × 여섯 줄: 정본 한 문장이 딱 들어가고 토막 사이는 한 자를 비운다
def typecell(im,K2,W,a,col,ch,c,turn=0,off=0):
    """세로쓰기 활자 하나: 화면에서 눌려 보이는 만큼 길 쪽으로 늘여 찍는다"""
    q=int(1.5*K2);g=Image.new('RGBA',(q,q),(0,0,0,0));ImageDraw.Draw(g).text((q/2,q/2),ch,font=F(int(.62*K2)),fill=(*c,255),anchor='mm');b=int(q*1.26);g=g.resize((q,b),Image.LANCZOS).crop((0,(b-q)//2,q,(b-q)//2+q)).rotate(90+turn,Image.BICUBIC);X=int(a*K2-q/2);Y=int((W/2+(col-(COLS-1)/2)*CW+off)*K2-q/2);g=g.crop((max(0,-X),max(0,-Y),min(q,im.width-X),min(q,im.height-Y)));im.alpha_composite(g,(max(0,X),max(0,Y)))
def frame_(q,o=2.52): return np.clip((np.abs(q)-o)/.03,0,1)*np.clip((o+.07-np.abs(q))/.03,0,1)
def bloodtype(name='xb_bloodtype',k=50,seed=6):
    """바닥에 떨어진 피가 길을 따라 활자로 바뀐다: 아래는 방울과 줄기, 위로 갈수록 붉은 글자, 끝은 반듯한 검은 활자. 자리는 위 토막과 같은 칸"""
    S=15;W=5.6;w,h,x,q=strip(S,W,k);S2=2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));d=ImageDraw.Draw(im);K2=k*S2;r=np.random.RandomState(seed)
    for i in range(150):                                   # 오른쪽(아래) = 피
        t=r.beta(2.6,1.2);a=t*S;b=W/2+r.normal(0,.62+.30*t);R=r.uniform(.05,.30)*(t**.8);c=(int(96+30*r.rand()),10,14,255)
        if t<.46 or not .3<b<W-.3: continue
        p=[(a+R*r.uniform(.8,1.2)*math.cos(g),b+R*r.uniform(.75,1.15)*math.sin(g)) for g in np.arange(12)*.5236];d.polygon([(u*K2,v*K2) for u,v in p],fill=c)
        if r.rand()<.4: d.ellipse([(a+R*1.5-.04)*K2,(b-.04)*K2,(a+R*1.5+.04)*K2,(b+.04)*K2],fill=c)
    P=[(S*.99-(S*.42)*t,W/2+.34*math.sin(t*7)+.15*math.sin(t*17)) for t in np.linspace(0,1,90)]
    for i in range(89): d.line([(P[i][0]*K2,P[i][1]*K2),(P[i+1][0]*K2,P[i+1][1]*K2)],fill=(108,12,16,255),width=max(2,int((.62-.44*i/89)*K2)));R=(.31-.22*i/89);d.ellipse([(P[i][0]-R)*K2,(P[i][1]-R)*K2,(P[i][0]+R)*K2,(P[i][1]+R)*K2],fill=(108,12,16,255))
    for j,ch in enumerate(RFD_TEXT):
        col,row=divmod(j,ROWS);a=(row+1)*STEP;o=min(1,max(0,a-3.6)/3.6)                # 셋째 줄까지는 검은 활자, 그 아래로 핏빛이 배고, 일곱째부터는 아직 핏방울
        if ch==' ' or row>=7: continue
        typecell(im,K2,W,a,col,ch,tuple(int(u*(1-o)+v*o) for u,v in zip((12,11,12),(140,14,18))),r.uniform(-1,1)*16*o,r.uniform(-1,1)*.12*o)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,26,7);wet=np.clip((x/S-.45)/.2,0,1);hl=np.clip((noise(w,h,40,9)-.66)/.05,0,1)*wet*.35;fr=frame_(q)*np.clip((6.4-x)/3.2,0,1)
    al=np.maximum(a[...,3]/255*np.clip((S-x-.2+1.2*(noise(w,h,40,12)-.5))/1.6,0,1),fr*.75);rgb=np.where(((fr>.35)&(a[...,3]<90))[...,None],np.array((20,18,18),'f4'),a[...,:3]*(.86+.22*n)[...,None]+hl[...,None]*np.array((150,90,84)));diag(rgb,al*seamcut(x,S+9,.05),(S+W)/Z2,name,k,.97)
SIXC=((44,92,150),(196,146,38),(92,64,126),(196,176,120),(58,118,98),(152,40,38))
def sixstroke(k=44,parts=5):
    """여섯 붓길: 아래에서는 저마다 떨어져 흐르다가 위 끝에서 하나로 모인다. 다섯 토막을 이어 그린다"""
    S=61.5;W=15.6;w,h,x,q=strip(S,W,k);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4');X=x[0]
    WET=np.min([1-np.exp(-((X-p*S/parts)/1.1)**2) for p in range(1,parts)],0)          # 토막이 만나는 자리는 붓을 새로 적신 듯 결이 메워진다
    for i,c in enumerate(SIXC):
        t=X/S;sp=(1-np.exp(-3.0*t));c0=(i-2.5)*2.35*sp**1.15+(.85*np.sin(X*.21+i*1.9)+.30*np.sin(X*.55+i))*sp;wd=.30+.36*(.5+.5*np.sin(X*.33+i*2.1))*np.clip(t*3,0.25,1);v=q-c0[None,:];br=pn(w,h,14,50+i)
        hair=noise(w*1,h,7,70+i);lines=np.random.RandomState(80+i).uniform(0,1,400)[np.clip(((v/wd[None,:]+1.4)*14).astype(int),0,399)];n=noise(w,h,60,60+i);n1=noise(w,h,5,90+i);dry=(np.clip((np.sin(X*.42+i*2.7)-.15)*.9,0,1)*WET)[None,:];m=np.clip((1-np.abs(v)/wd[None,:])/.10,0,1)*np.clip((lines+.12*(1-WET)[None,:]-dry*(.62+.30*(n1-.5)))/.10,0,1)
        col=np.array(c,'f4')*(.78+.40*lines+.12*n)[...,None];e=np.clip(m/np.maximum(m+al*(1-m),1e-4),0,1);rgb=rgb*(1-e[...,None])+col*e[...,None];al=m+al*(1-m)
    r=np.random.RandomState(9);im=Image.new('RGBA',(w*2,h*2),(0,0,0,0));d=ImageDraw.Draw(im)
    for _ in range(170):
        i=r.randint(6);a=r.uniform(2,S-1);t=a/S;sp=1-math.exp(-3*t);b=W/2+(i-2.5)*2.35*sp**1.15+.85*math.sin(a*.21+i*1.9)*sp+r.normal(0,.62);R=r.uniform(.03,.13);d.ellipse([(a-R)*k*2,(b-R)*k*2,(a+R)*k*2,(b+R)*k*2],fill=(*SIXC[i],255))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');m=a[...,3]/255*(al<.02);e=m/np.maximum(m+al,1e-4);rgb=rgb*(1-e[...,None])+a[...,:3]*e[...,None];al=np.maximum(al,m)
    al*=np.clip(x/.8,0,1)*np.clip((S-x)/3,0,1);Sx=S/parts
    for p in range(parts):
        # 이음: 토막마다 앞뒤로 석 줄씩 더 그려 불투명하게 겹친다(반쯤 비치면 바닥이 실선으로 뜨고, 덜 불투명하면 겹친 줄만 짙어진다). 바닥빛 7%를 미리 섞어 두어 물감은 예전만큼 가볍다
        e=3;x0=int(p*Sx*k);x1=int((p+1)*Sx*k);ix=np.arange(x0-e,x1+e);ins=(ix>=0)&(ix<w);ix=np.clip(ix,0,w-1);qm=W/2*(1-math.exp(-3*((p+1)/parts)))+1.0;y0=max(0,int((W/2-qm)*k));y1=min(h,int((W/2+qm)*k));L=(Sx+(y1-y0)/k)/Z2+.2;diag(rgb[y0:y1][:,ix]*.93+np.array((112,106,103),'f4')*.07,al[y0:y1][:,ix]*ins,L,'xb_sixstroke%d'%p,k);print('  L',p,round(L,2),'step',round(Sx/Z2,3))
def scramble(W=22,name='xb_scramble',k=44):
    """꺼진 교차로: 네 변의 건널목과 가운데를 엇갈려 건너는 넓은 가로지름. 흰 줄은 닳고 젖었다"""
    N=int(W*k);y,x=np.mgrid[0:N,0:N].astype('f4')/k;u,v=x-W/2,y-W/2;n=noise(N,N,28,31);n2=noise(N,N,90,32);n3=noise(N,N,10,33);m=np.zeros((N,N),'f4');E=lambda d,s=.03:np.clip(d/s,0,1)
    for a,b in((u,v),(v,u)):
        for s in(-1,1): q=b-s*8.9;m=np.maximum(m,E(1.45-np.abs(q))*E(.27-np.abs(((a/1.04)%1)*1.04-.52))*E(6.75-np.abs(a)))
        for s in(-1,1): m=np.maximum(m,E(.13-np.abs(b-s*10.75))*E(6.9-np.abs(a)))
    for a,b in(((u+v)/Z2,(u-v)/Z2),((u-v)/Z2,(u+v)/Z2)): m=np.maximum(m,E(1.55-np.abs(b))*E(.29-np.abs(((a/1.16)%1)*1.16-.58))*E(8.9-np.abs(a))*E(np.abs(a)-2.3) if 1 else 0)
    c=np.hypot(u,v);m=np.maximum(m,E(.10-np.abs(c-1.9))*(np.abs(((np.arctan2(v,u)/(2*math.pi)*16)%1)-.5)<.34));wear=np.clip((n*.75+n2*.55-.36)/.13,0,1)*np.clip((n3+.25)/.5,.35,1);rgb=np.array((168,172,178),'f4')*(.66+.36*n2)[...,None];save(rgb,m*wear*.80,name)
def puddle(W=5.4,H=4.4,name='xb_puddle0',seed=61,q_=(1.0,1.0)):
    """검은 빗물: 꺼진 파란불의 빛이 한 줄 비친다"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,84,seed);n2=noise(w,h,30,seed+1);q=np.hypot(u*1.04*q_[0],v*1.06*q_[1])+.50*(n-.5)+.07*(n2-.5);m=np.clip((.62-q)/.035,0,1);wet=np.clip((.86-q)/.24,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((13,17,26),'f4');g=np.exp(-(((x-y)-(W-H)/2-.4)/.55)**2)*np.clip((n2-.15)/.6,0,1);rgb+=g[...,None]*np.array((40,110,150),'f4')*.75;rgb+=np.clip(1-(x+y)/(W+H)*1.7,0,1)[...,None]*np.array((52,60,78),'f4');dy,dx=np.gradient(q);rim=np.exp(-((q-.59)/.022)**2)*np.clip(-(dx+dy)/np.hypot(dx,dy).max()*2.4+.1,0,1);rgb+=rim[...,None]*np.array((104,120,146),'f4')
    for _ in range(7):
        a,b,R=r.uniform(1.2,W-1.2),r.uniform(1,H-1),r.uniform(.14,.34);dd=np.hypot(x-a,y-b)
        for z in(1,.55): rgb+=(np.exp(-((dd-R*z)/.013)**2)*.42*m)[...,None]*np.array((96,118,144))
    save(np.where((m>.02)[...,None],rgb,np.array((9,10,15),'f4')),np.maximum(m*.94,wet*.50)*edgef(u,v),name)
def proofs(W=5,H=3.8,name='xb_proofs',seed=63):
    """젖어 달라붙은 교정쇄: 붉은 줄로 지운 문장, 번진 잉크"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(8):
        a,b=1.0+r.rand()*(W-2),.9+r.rand()*(H-1.8);pw,ph=.98,1.36;p=Image.new('RGBA',(int(pw*k),int(ph*k)),(*((178,176,168),(160,160,156),(188,184,172))[i%3],255));q=ImageDraw.Draw(p)
        for j in range(11):
            y=.14+.105*j;q.line([(.12*k,y*k),((.86-.3*(r.rand()<.25))*k,y*k)],fill=(58,58,66,255),width=int(.030*k))
            if r.rand()<.36: q.line([(.10*k,(y+.004)*k),(.88*k,(y+r.uniform(-.02,.02))*k)],fill=(156,26,28,255),width=int(.026*k))
        if i%3==0: q.ellipse([.3*k,.5*k,.82*k,.98*k],outline=(156,26,28,255),width=int(.026*k))
        sh=Image.new('RGBA',p.size,(6,7,11,150));g=r.uniform(0,360)
        for z,o in((sh,.035),(p,0)): z=z.rotate(g,expand=True,resample=Image.BICUBIC);im.alpha_composite(z,(max(0,int((a+o)*k-z.width/2)),max(0,int((b+o)*k-z.height/2))))
    _im(im,W,H,name,seed,.60,.96,10)
def gearprint(W=5.2,name='xb_gearprint',seed=65):
    """톱니가 누워 있던 자리: 녹물이 둥근 이빨 모양으로 남았다"""
    w,h,x,y,u,v=_uv(W,W);n=noise(w,h,26,seed);n2=noise(w,h,80,seed+1);a=np.arctan2(v,u);q=np.hypot(u,v)*W/2;R=2.0+.16*np.clip(np.sin(a*20)*3,-1,1);m=np.exp(-((q-R)/.10)**2)*.95+.40*np.clip((R-q)/.1,0,1)*(np.abs(q-.55)>.12)*(np.abs(np.sin(a*3))>.24)*(q>.7)+.55*np.exp(-((q-.55)/.09)**2);save(np.array((112,60,34),'f4')*(.55+.7*n2)[...,None],m*np.clip((n-.18)/.25,0,1)*.78*edgef(u,v,.04),name)
def steppath(d=7.0,name='xb_steppath',k=46,seed=71):
    """풀밭에 놓인 디딤돌(이어 붙인다): 넓적한 돌, 테두리의 이끼, 아래쪽 그늘"""
    S=d*Z2;W=5.4;w,h,x,q=strip(S,W,k);r=np.random.RandomState(seed);n=pn(w,h,18,seed);n2=pn(w,h,70,seed+1);rgb=np.zeros((h,w,3),'f4')+np.array((14,20,20),'f4');al=np.zeros((h,w),'f4');N=7
    for i in range(N):
        a=(i+.5)*S/N;b=(.62 if i%2 else -.62)+r.uniform(-.18,.18);ra,rb=r.uniform(.58,.70),r.uniform(.72,.90);ph=r.uniform(0,6.28,3);dx,dy=x-a,q-b;t=np.arctan2(dy/rb,dx/ra);rr=np.hypot(dx/ra,dy/rb)/(1+.07*np.sin(3*t+ph[0])+.05*np.sin(5*t+ph[1]));sh=np.hypot((dx-.0)/ra,(dy+0)/rb);e=(1-rr);m=np.clip(e/.05,0,1);s2=np.clip((1.22-np.hypot((dx-.10)/ra,(dy)/rb))/.22,0,1);rgb=np.where((m>0)[...,None],np.array((126,130,138),'f4')*(.62+.34*n+.22*n2)[...,None]*(1-.22*np.clip(dx/ra,-1,1))[...,None]*(1-.42*np.exp(-(e/.10)**2)*np.clip(dx/ra+.2,0,1))[...,None],rgb);mo=np.clip((n-.60)/.1,0,1)*np.clip((.34-e)/.2,0,1)*m;rgb=rgb*(1-.75*mo[...,None])+np.array((52,84,62),'f4')*.75*mo[...,None];al=np.maximum.reduce([al,m*.97,s2*.46])
    diag(rgb,al,d+W/Z2+.4,name,k,ext=1)
def star5(d,cx,cy,R,a,k,c,r): d.polygon([((cx+(R if i%2==0 else R*.42)*r.uniform(.90,1.10)*math.cos(a+i*.6283))*k,(cy+(R if i%2==0 else R*.42)*r.uniform(.9,1.1)*math.sin(a+i*.6283))*k) for i in range(10)],fill=c)
def starpaint(W=6.4,H=6.4,name='xb_starpaint0',seed=73):
    """물감으로 찍은 별: 크고 작은 노란 별과 흰 별, 붓에서 튄 방울, 별마다 옅은 빛무리"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);L=[];C_=((236,204,104,255),(228,226,206,255),(236,186,84,255),(196,214,232,255))
    while len(L)<11:
        R=r.choice((.46,.32,.24,.17),p=(.16,.26,.30,.28));a,b=r.uniform(.8,W-.8),r.uniform(.8,H-.8)
        if all(math.hypot(a-p,b-q)>R+g+.42 for p,q,g in L): L.append((a,b,R))
    halo=Image.new('L',im.size,0);hd=ImageDraw.Draw(halo)
    for i,(a,b,R) in enumerate(L):
        c=C_[r.randint(4)];g=r.uniform(0,6.28);star5(d,a,b,R,g,k,c,r);star5(d,a-.02,b-.02,R*.55,g,k,tuple(min(255,int(v*1.10)) for v in c[:3])+(255,),r);hd.ellipse([(a-R*2)*k,(b-R*2)*k,(a+R*2)*k,(b+R*2)*k],fill=90)
        for _ in range(r.randint(2,6)): t=r.uniform(0,6.28);l=R+r.uniform(.12,.5);q=r.uniform(.015,.045);px,py=a+l*math.cos(t),b+l*math.sin(t);d.ellipse([(px-q)*k,(py-q)*k,(px+q)*k,(py+q)*k],fill=c)
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');hl=np.asarray(halo.resize((w,h)).filter(ImageFilter.GaussianBlur(.26*K))).astype('f4')/255;n=noise(w,h,40,seed);A=a[...,3]/255;save(np.where((A>.4)[...,None],a[...,:3]*(.86+.16*n)[...,None],np.array((178,168,120),'f4')),np.maximum(A*.97,hl*.36),name)
def threads(W=36,name='xb_threads',k=30,seed=75):
    """매듭이 끊긴 자리에서 문 여섯으로 뻗는 금빛 메움 줄: 갈라졌던 바닥을 금으로 이어 저마다의 문까지 데려다준다. 곁에는 끊겨 흩어진 검은 실토막"""
    S2=3;N=int(W*k);K2=k*S2;r=np.random.RandomState(seed);B=Image.new('L',(N*S2,)*2,0);G=Image.new('L',(N*S2,)*2,0);T=Image.new('L',(N*S2,)*2,0);db,dg,dt=(ImageDraw.Draw(i) for i in(B,G,T));c=W/2
    def seam(P,w0,w1):
        n=len(P)-1
        for i in range(n):
            w=w0+(w1-w0)*i/n;L=[(P[i][0]*K2,P[i][1]*K2),(P[i+1][0]*K2,P[i+1][1]*K2)];db.line(L,fill=255,width=int((w+.10)*K2));dg.line(L,fill=255,width=max(1,int(w*K2)))
            for x,y in L: q=w*K2/2;dg.ellipse([x-q,y-q,x+q,y+q],fill=255);q+=.05*K2;db.ellipse([x-q,y-q,x+q,y+q],fill=255)
    def path(a,l0,l1,j,st=1.15):
        P=[];l=l0
        while l<l1: P.append((c+l*math.cos(a)-j*r.uniform(-1,1)*math.sin(a),c+l*math.sin(a)+j*r.uniform(-1,1)*math.cos(a)));l+=st*r.uniform(.7,1.3)
        P.append((c+l1*math.cos(a),c+l1*math.sin(a)));return P
    for g in(151,178,205,243,267,296):
        a=math.radians(g);P=path(a,1.6,17.6,.34);seam(P,.20,.13)
        for i in range(2,len(P)-1,2):
            s=1 if r.rand()<.5 else -1;b=a+s*r.uniform(.5,1.0);L=r.uniform(.8,2.0);x,y=P[i];Q=[(x,y),(x+L*.5*math.cos(b)+r.uniform(-.12,.12),y+L*.5*math.sin(b)+r.uniform(-.12,.12)),(x+L*math.cos(b+.25*s),y+L*math.sin(b+.25*s))];seam(Q,.085,.03)
    for g in(20,62,104): P=path(math.radians(g),1.6,r.uniform(4.6,6.4),.30);seam(P,.13,.03)
    for i in range(20):
        a=r.uniform(0,6.28);l=r.uniform(3.4,9.0);x,y=c+l*math.cos(a),c+l*math.sin(a);b=r.uniform(0,6.28);L=r.uniform(.5,1.3);bend=r.uniform(-.9,.9);P=[(x+L*t*math.cos(b+bend*t),y+L*t*math.sin(b+bend*t)) for t in np.linspace(0,1,12)];dt.line([(u*K2,v*K2) for u,v in P],fill=255,width=int(.065*K2),joint='curve')
    f=lambda i:np.asarray(i.resize((N,N),Image.LANCZOS)).astype('f4')/255;B,G,T=f(B),f(G),f(T);n=noise(N,N,14,seed+1);n2=noise(N,N,60,seed+2);sf=np.asarray(Image.fromarray((G*255).astype('u1')).filter(ImageFilter.GaussianBlur(.035*k))).astype('f4')/255
    hl=np.clip(sf-np.roll(sf,(2,2),(0,1)),-1,1);gold=np.array((206,150,58),'f4')*(.72+.34*n+.26*n2)[...,None]+np.clip(hl,0,1)[...,None]*np.array((120,110,80))-np.clip(-hl,0,1)[...,None]*60
    rgb=np.array((40,28,16),'f4')*(1-G[...,None])+gold*G[...,None];rgb=rgb*(1-T[...,None])+np.array((20,17,20),'f4')*T[...,None];save(np.clip(rgb,0,255),np.clip(np.maximum(np.maximum(B*.72,G*.97),T*.92),0,1),name)
def spill(W=4.6,H=5.2,name='xb_spill',seed=77):
    """열린 문틈에서 앞바닥으로 쏟아진 빛(북쪽 문 기준): 문 폭에서 시작해 넓어지며 옅어진다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,30,seed);v=y/H;c=W/2+.5*v;hw=.72+.95*v;m=np.clip((hw-np.abs(x-c))/(.10+.55*v),0,1)*np.clip(v/.03,0,1)*(1-v)**1.15;save(np.zeros((h,w,3),'f4')+np.array((255,250,236),'f4'),m*(.80+.14*n)*np.clip(np.minimum(x,W-x)/.2,0,1),name)
def lightroad(d=8.0,name='xb_lightroad',k=40,f=1.1):
    """흰빛의 길(이어 붙인다): 가운데는 고르게 희고 가장자리는 금빛으로 가늘게 물든다. 먼지 같은 빛점이 떠간다. 이웃과 f 칸만큼 겹쳐 서로 옅어지므로 이음 줄이 없다"""
    S0=d*Z2;S=S0+f;W=6.8;w,h,x,q=strip(S,W,k);n=noise(w,h,40,81);n2=noise(w,h,14,82);e=np.abs(q)+.22*(n2-.5);m=np.clip((2.35-e)/.95,0,1);m=m*m*(3-2*m);g=np.exp(-((e-2.15)/.20)**2);rgb=np.array((250,246,232),'f4')*(1-g[...,None]*.6)+np.array((222,176,92),'f4')*g[...,None]*.6;r=np.random.RandomState(83);sp=np.zeros((h,w),'f4')
    for _ in range(60): a,b,R=r.uniform(.3,S-.3),r.uniform(-3.0,3.0),r.uniform(.025,.07);sp=np.maximum(sp,np.clip((R-np.hypot(x-a,q-b))/.02,0,1))
    rp=np.clip(x/f,0,1)*np.clip((S-x)/f,0,1);al=np.maximum.reduce([m*.45,g*.36,sp*.85*np.clip((3.2-np.abs(q))/.4,0,1)])
    diag(rgb,1-(1-al)**rp,d+(W+f)/Z2+.4,name,k)
def bedrug(W=2.9,H=2.0,name='xb_bedrug',seed=85):
    """침대 곁 작은 깔개: 남빛 바탕에 달과 별, 닳은 술"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);d.rounded_rectangle([.18*k,.12*k,(W-.18)*k,(H-.12)*k],int(.16*k),fill=(44,56,92,255));d.rounded_rectangle([.30*k,.24*k,(W-.30)*k,(H-.24)*k],int(.12*k),outline=(170,150,104,255),width=int(.045*k));d.ellipse([1.10*k,.62*k,1.80*k,1.32*k],fill=(196,180,130,255));d.ellipse([1.28*k,.55*k,1.94*k,1.21*k],fill=(44,56,92,255))
    for a,b,R in((.72,.62,.10),(.80,1.32,.08),(2.18,.70,.09),(2.24,1.30,.11),(2.0,1.02,.05)): star5(d,a,b,R,r.uniform(0,6),k,(188,176,140,255),r)
    for i in range(15): y=.18+i*(H-.36)/14; [d.line([(a*k,y*k),(b*k,(y+r.uniform(-.03,.03))*k)],fill=(150,138,112,255),width=int(.022*k)) for a,b in((.18,.05),(W-.18,W-.05))]
    _im(im,W,H,name,seed,.74,.95)
def soot(W=6,H=6,name='xb_soot',seed=87):
    """그을음과 쇳가루가 쓸려 쌓인 자리"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,90,seed);n2=noise(w,h,5,seed+1);q=np.hypot(u,v)+.50*(n-.5);m=np.clip((.86-q)/.5,0,1);sp=(n2>.80)*np.clip((.8-q)/.2,0,1);save(np.where((sp>.3)[...,None],np.array((112,104,98),'f4')*(.6+.6*n2)[...,None],np.array((12,11,12),'f4')),np.maximum(m*.62,sp*.62)*edgef(u,v,.12),name)
def gouge(W=19,H=8,name='xb_gouge',seed=91):
    """탈선한 바퀴가 갈아엎은 고랑(왼쪽 = 끊긴 선로 끝, 오른쪽 아래 = 기관차): 두 줄 바퀴 홈, 뒤집힌 흙, 튀어 오른 돌바닥 조각"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,40,seed);n2=noise(w,h,12,seed+1);n3=noise(w,h,5,seed+2);t=np.clip(x/W,0,1);c=2.4+3.2*t**1.7;ws=.55+1.25*t;v=y-c;e=np.abs(v)-ws-.55*(n-.5)-.18*(n2-.5);m=np.clip(-e/.10,0,1)*np.clip((x-.3)/.8,0,1);so=np.clip((.8-e)/.8,0,1)*np.clip(x/1.5,0,1)
    rgb=np.array((58,48,40),'f4')*(.55+.55*n2+.35*n3)[...,None];ber=np.exp(-((e+.16)/.16)**2);rgb=rgb*(1+.75*ber*np.clip(-v,0,1))[...,None]*(1-.40*ber*np.clip(v,0,1))[...,None]
    for q in(-1,1):
        d=np.abs(v-q*(.40+.42*t)-.05*np.sin(x*2.1+q));g=np.clip((.21-d)/.05,0,1);rgb=rgb*(1-.86*g[...,None])+np.array((13,11,11),'f4')*.86*g[...,None];rim=np.exp(-((d-.27)/.045)**2)*(v-q*(.40+.42*t)>0);rgb+=(rim*30)[...,None]
    S2=3;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));d=ImageDraw.Draw(im);K2=K*S2
    for i in range(170):
        a=W*(.06+.92*r.beta(1.6,1.1));tt=a/W;cc=2.4+3.2*tt**1.7;ww=.55+1.25*tt;s=r.choice((-1,1));b=cc+s*(ww+abs(r.normal(0,.42))-.12);z=r.uniform(.07,.24);g=r.uniform(0,6.28);P=[(a+z*r.uniform(.75,1.2)*math.cos(g+j*1.2566),b+z*r.uniform(.7,1.1)*math.sin(g+j*1.2566)) for j in range(5)];q=int(r.uniform(82,138))
        d.polygon([((u+.05)*K2,(v_+.06)*K2) for u,v_ in P],fill=(10,9,10,170));d.polygon([(u*K2,v_*K2) for u,v_ in P],fill=(q,q-3,q-6,255));d.line([(u*K2,v_*K2) for u,v_ in P[2:5]],fill=(min(255,q+44),min(255,q+40),min(255,q+34),255),width=int(.02*K2))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=a[...,3]/255;base=np.where((m>.02)[...,None],rgb,np.array((13,12,12),'f4'));al=np.maximum(m*.96,so*.46);out=base*(1-A[...,None])+a[...,:3]*A[...,None];save(out,np.maximum(al,A)*np.clip(np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))/.3,0,1),name)
def marchring(W=30,name='xb_marchring',k=40,seed=93):
    """승전 행진의 발자국: 네 줄로 광장을 한 바퀴 돌았다. 한쪽은 줄이 흐트러져 사방으로 흩어진다"""
    S2=2;N=int(W*k);im=Image.new('RGBA',(N*S2,)*2,(0,0,0,0));d=ImageDraw.Draw(im);K2=k*S2;r=np.random.RandomState(seed)
    for row,R in enumerate((11.4,12.4,13.4,14.35)):
        n=int(2*math.pi*R/1.06)
        for i in range(n):
            a=2*math.pi*i/n;dd=abs((a-math.radians(200)+math.pi)%(2*math.pi)-math.pi);mess=max(0,1-dd/.75)
            if mess>.55 and r.rand()<.55: continue
            for q in(-1,1):
                rr=R+q*.20+r.normal(0,.03+.7*mess);aa=a+(.0 if q>0 else .46/R)+r.normal(0,.01+.05*mess);_sole(d,K2,W/2+rr*math.cos(aa),W/2+rr*math.sin(aa),aa+math.pi/2+r.normal(0,.04+1.2*mess),1.4,(196,186,166,int(r.uniform(120,190))),0,q)
    a=np.asarray(im.resize((N,N),Image.LANCZOS)).astype('f4');n=noise(N,N,60,seed);n2=noise(N,N,16,seed+1);save(a[...,:3],a[...,3]/255*np.clip((n*.7+n2*.5-.32)/.18,.25,1)*.80,name)
def confetti(W=6.4,H=5.2,name='xb_confetti',seed=95):
    """밟혀 젖은 승전 색종이: 붉고 희고 누런 조각, 끊긴 종이 띠"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);C_=((150,34,30),(196,184,160),(170,128,44),(150,34,30),(70,86,112))
    for i in range(210):
        q=r.uniform(0,1)**.62;t=r.uniform(0,6.28);a,b=W/2+q*(W/2-.3)*math.cos(t),H/2+q*(H/2-.3)*math.sin(t);z=r.uniform(.035,.085);g=r.uniform(0,6.28);c=C_[r.randint(5)];P=[(a+z*math.cos(g+j*1.571)*(1.5 if j%2 else 1),b+z*math.sin(g+j*1.571)) for j in range(4)];d.polygon([((u+.015)*k,(v+.02)*k) for u,v in P],fill=(9,8,9,150));d.polygon([(u*k,v*k) for u,v in P],fill=(*c,255))
    for i in range(5):
        a,b,g=r.uniform(1,W-1),r.uniform(1,H-1),r.uniform(0,6.28);c=C_[r.randint(4)];P=[(a+.030*j*math.cos(g)+.10*math.sin(j*.45)*-math.sin(g),b+.030*j*math.sin(g)+.10*math.sin(j*.45)*math.cos(g)) for j in range(40)];d.line([(u*k,v*k) for u,v in P],fill=(*c,255),width=int(.045*k),joint='curve')
    _im(im,W,H,name,seed,.70,.95)
ALLX=dict(gouge=gouge,marchring=marchring,confetti=confetti,turntable=turntable,rail=rail,diagrail=diagrail,gap=gap,evacway=evacway,scriptring=scriptring,bloodtype=bloodtype,sixstroke=sixstroke,scramble=scramble,puddle=lambda:(puddle(),puddle(6.4,4.6,'xb_puddle1',67,(.96,1.05))),proofs=proofs,gearprint=gearprint,steppath=steppath,starpaint=lambda:(starpaint(),starpaint(name='xb_starpaint1',seed=79)),threads=threads,spill=spill,lightroad=lightroad,bedrug=bedrug,soot=soot)
def bigcog(W=12,name='xb_cogfloor0',k=40,seed=101,T=28,sp=6):
    """바닥에 눕혀 박은 커다란 쇠 톱니바퀴: 패인 홈, 이, 바큇살, 가운데 축. 왼쪽 위에서 빛을 받는다. 멈춘 지 오래라 녹이 슬었다"""
    w=h=int(W*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;n=noise(w,h,int(k*.5),seed);n2=noise(w,h,int(k*1.9),seed+1);n3=noise(w,h,int(k*.16),seed+2)
    def prof(u,v):
        q=np.hypot(u,v);a=np.arctan2(v,u);R=W/2-.42;to=np.clip(np.sin(a*T)*3.2,-1,1);o=R-.30+.30*to;b=lambda d:np.clip(d/.05+.5,0,1)
        rim=b(o-q)*b(q-(R-1.35));hub=b(W*.135-q)*b(q-W*.045);off=np.abs((a*sp/(2*np.pi))%1-.5)*2*np.pi/sp*q;sk=b(W*.034+.10*np.clip(1-q/3,0,1)-off)*b(q-W*.10)*b(R-1.2-q);return np.maximum(np.maximum(rim,hub),sk),q,R
    u,v=x-W/2,y-W/2;m,q,R=prof(u,v);e=.10;hl=np.clip(m-prof(u-e,v)[0],-1,1)+np.clip(m-prof(u,v-e)[0],-1,1);sh=np.clip(m-prof(u+e,v)[0],0,1)+np.clip(m-prof(u,v+e)[0],0,1)
    pit=np.clip((R+.14-q)/.10,0,1)*np.clip((q-W*.03)/.1,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((13,12,13),'f4')
    ir=np.array((92,87,86),'f4')*(.62+.44*n2+.22*(n-.5)+.10*(n3-.5))[...,None];rust=np.clip((n2*.6+n*.55-.62)/.20,0,1);ir=ir*(1-.62*rust[...,None])+np.array((112,66,42),'f4')*(.6+.6*n)[...,None]*.62*rust[...,None]
    ir=ir+np.clip(hl,0,1)[...,None]*np.array((74,72,72),'f4')-np.clip(sh,0,1)[...,None]*34
    bolt=np.zeros((h,w),'f4')
    for i in range(sp*2):
        g=(i+.5)*np.pi/sp;d=np.hypot(u-(R-.92)*math.cos(g),v-(R-.92)*math.sin(g));bolt=np.maximum(bolt,np.clip((.17-d)/.05,0,1));ir=np.where((d<.17)[...,None],np.array((66,62,62),'f4')+np.clip((.10-np.hypot(u-(R-.92)*math.cos(g)+.05,v-(R-.92)*math.sin(g)+.05))/.06,0,1)[...,None]*70,ir)
    cap=np.clip((W*.047-q)/.05,0,1);cl=np.clip(.62-(u+v)/(W*.09)*.5,.2,1.1);rgb=rgb*(1-m[...,None])+ir*m[...,None]*(1-cap[...,None])+(np.array((86,78,74),'f4')*cl[...,None])*cap[...,None]*(1-.6*np.clip((np.abs(q-W*.030)<.05),0,1))[...,None];al=np.maximum(m*.97,np.maximum(pit*.80,cap*.98));save(np.clip(rgb,0,255),al,name)
def typelines(d=8.0,name='xb_typelines',k=46,seed=6):
    """피가 다 활자로 바뀐 뒤: 세로로 조판한 한 문장. 여섯 줄 열한 자가 같은 간격으로 이어진다(토막마다 문장 하나)"""
    S=d*Z2;W=5.6;w,h,x,q=strip(S,W,k);K2=k*2;im=Image.new('RGBA',(w*2,h*2),(0,0,0,0));hot=range(RFD_TEXT.find('인쇄 활자'),RFD_TEXT.find('인쇄 활자')+5)
    for j,ch in enumerate(RFD_TEXT):
        col,row=divmod(j,ROWS)
        if ch!=' ': typecell(im,K2,W,(row+1)*STEP,col,ch,(138,22,24) if j in hot else (12,11,12))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');al=a[...,3]/255*(.88+.2*pn(w,h,30,8));fr=frame_(q);rgb=np.where(((fr>.35)&(a[...,3]<90))[...,None],np.array((20,18,18),'f4'),a[...,:3]);diag(rgb,np.clip(np.maximum(al,fr*.75),0,1),(S+W)/Z2,name,k,.97,ext=0)
ALLX.update({'cogfloor0':bigcog,'cogfloor1':lambda:bigcog(8.6,'xb_cogfloor1',46,105,20,5),'typelines':typelines})
def moon(j,W=7.2,k=38,seed=121):
    """바닥에 은빛 물감으로 그린 달 일곱: 아래 초승달에서 위 보름달까지, 밤이 깊어 갈수록 차오른다. 둘레엔 작은 별점"""
    p=(.07,.20,.35,.50,.68,.86,1.0)[j];w=h=int(W*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;u,v=x-W/2,y-W/2;X,Y=(u-v)/Z2,(u+v)/Z2;R=2.45;q=np.hypot(X,Y);n=noise(w,h,16,seed+j);n2=noise(w,h,54,seed+9);n3=noise(w,h,5,seed+j+20)
    b=lambda d:np.clip(d/.05+.5,0,1);disc=b(R-q);lit=disc*b(X-(1-2*p)*np.sqrt(np.maximum(R*R-Y*Y,0)) if p<1 else R-q+1);cr=np.zeros((h,w),'f4');r=np.random.RandomState(7)
    for _ in range(9):
        a,l,s_=r.uniform(0,6.28),R*math.sqrt(r.uniform(0,.72)),r.uniform(.16,.52);d=np.hypot(X-l*math.cos(a),Y-l*math.sin(a));cr=np.maximum(cr,np.clip((s_-d)/.10,0,1)*(.55+.45*np.clip(d/s_,0,1)))
    sil=np.array((206,212,224),'f4')*(.80+.22*n2+.12*(n-.5))[...,None];sil=sil*(1-.30*cr[...,None]);brush=np.clip((n3*.5+n*.5-.30)/.10,0,1);dark=np.array((24,30,52),'f4')*(.8+.4*n2)[...,None];rim=np.exp(-((q-R)/.055)**2)
    rgb=dark*(1-lit[...,None])+sil*lit[...,None];rgb=rgb*(1-rim[...,None])+np.array((190,198,216),'f4')*rim[...,None];al=np.maximum(disc*.72*(1-lit),lit*(.80+.16*brush));al=np.maximum(al,rim*.80)
    r=np.random.RandomState(seed+j*3)
    for _ in range(13):
        a,l=r.uniform(0,6.28),r.uniform(2.85,3.45);s_=r.uniform(.035,.10);d=np.abs(X-l*math.cos(a))**.6+np.abs(Y-l*math.sin(a))**.6;m=np.clip((s_**.6*1.5-d)/.12,0,1);rgb=rgb*(1-m[...,None])+np.array((232,222,176),'f4')*m[...,None];al=np.maximum(al,m*.95)
    save(np.clip(rgb,0,255),np.clip(al,0,1),'xb_moon%d'%j)
ALLX.update({'moon%d'%j:(lambda j=j:moon(j)) for j in range(7)})
def homesteps(d=8.0,name='xb_homesteps',k=46,seed=131,TR=((-1.55,1.45,1.26,.21,(74,60,48),0,.42,.3),(.10,.86,.80,.15,(104,78,60),0,.34,2.6),(1.60,1.18,1.13,.17,(80,64,62),1,.38,4.5))):
    """집으로 돌아간 이들의 발자국(이어 붙인다): 군화와 아이 맨발과 구두가 저마다 비틀거리며 빛 쪽(위)으로 간다. 어떤 걸음은 옅다"""
    S=d*Z2;W=5.4;w,h,x,q=strip(S,W,k);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed);n=pn(w,h,30,seed+1)
    for b,sz,st,sp,c,heel,am,ph in TR:
        m=2*round(S/st/2);st=S/m;off=r.uniform(.2,.8)*st
        for i in range(m):
            a=(off+i*st)%S;g=1 if i%2 else -1;y=am*math.sin(a/S*6.2832+ph)+.4*am*math.sin(a/S*12.566+ph*2);dy=(am*math.cos(a/S*6.2832+ph)+.8*am*math.cos(a/S*12.566+ph*2))*6.2832/S;t=math.pi+math.atan(dy);al=int(r.choice((235,235,180,110)))
            for a_ in(a-S,a,a+S):
                if -.6<a_<S+.6: _sole(D,K2,a_,W/2+b+y+g*sp,t,sz,(*c,al),heel,g)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');diag(a[...,:3],a[...,3]/255*(.62+.40*n),d+W/Z2+.2,name,k)
def homesteps1(): homesteps(name='xb_homesteps1',seed=137,TR=((-1.30,1.20,1.08,.18,(76,78,84),0,.40,1.9),(.55,1.02,.94,.17,(98,86,72),0,.46,.2),(1.85,.80,.74,.14,(110,84,66),0,.22,3.4)))
ALLX.update({'homesteps':homesteps,'homesteps1':homesteps1})
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLX): ALLX[n]()

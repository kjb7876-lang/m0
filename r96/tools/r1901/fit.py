"""fit.py <spec…> : 2D 그림과 화면 키가 같아지는 fit 값. 2D 는 (칸 그림 키 / 표의 vis) × 기준 키, 3D 는 H × 기준 키 × 1.05 / fit × 세로 줄임. 세로 줄임 1.114 는 전쟁관리자를 게임에서 재서 얻었다."""
import sys,re,json,importlib.util,glob
sys.path.insert(0,'/tmp/bk')
import numpy as np,prep
CS='/home/user/m0/r96/client-source/'
def table(zone,name):
    for f in ('mob-2d-r1395-data.js','mob-2d-r1480-data.js','mob-2d-r1454-data.js','mob-2d-r1392-data.js','mob-dir-art-r1377-data.js'):
        s=open(CS+f).read()
        for m in re.finditer(r'"([^"]+@'+re.escape(zone)+r')":\{"name":"([^"]*)"',s):
            if name and name not in m.group(2):continue
            i=s.index('{',m.start());d=0
            for k in range(i,len(s)):
                d+=(s[k]=='{')-(s[k]=='}')
                if d==0:break
            q=json.loads(s[i:k+1]);return m.group(1),q,f
    return None,None,None
def kscale(id_):
    s=open(CS+'mob-uniform-r1435-data.js').read();i=s.find('"'+id_+'"');return s[i:i+260] if i>=0 else ''
if __name__=='__main__':
    for sp in sys.argv[1:]:
        g=importlib.util.spec_from_file_location('sp',f'/tmp/bk/spec/{sp}.py');M=importlib.util.module_from_spec(g);g.loader.exec_module(M)
        id_,q,f=table(M.ZONE,getattr(M,'GAME',M.NAME));q9=M.ART['S'][:2];q9=('walk_side6',0) if q9[0] in('con','turn','concept') and getattr(M,'FITCELL',1) else q9;a=prep.cell(M.N,*q9);ys=np.where((a[...,3]>60).sum(1)>2)[0];b=(ys[-1]-ys[0]+1)/2
        if not q:print(sp,'표에 없음',M.ZONE,M.NAME);continue
        v=q['vis'];fit=1.114*M.H*1.05*v/b;print(sp,id_,q['name'],f,'vis',v,'그림 키',b,'H',M.H,'→ fit %.2f'%fit,'| 1435:',kscale(id_)[:200])

# Poly Haven CC0 모델 내려받기: python3 phget.py <id> [res]
import sys,json,os,urllib.request,hashlib
UA={'User-Agent':'asset-fetch/1.0'}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
def model(aid,res='1k',root='/tmp/w/bl/ph'):
    d=f'{root}/{aid}';mark=f'{d}/{aid}.json'
    if os.path.exists(mark): return json.load(open(mark))
    os.makedirs(d,exist_ok=True)
    f=json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    g=f['gltf'].get(res) or f['gltf'][sorted(f['gltf'])[0]];g=g['gltf'];tot=0
    def save(url,rel):
        nonlocal tot
        p=os.path.normpath(os.path.join(d,rel));assert p.startswith(d);os.makedirs(os.path.dirname(p),exist_ok=True)
        b=get(url);open(p,'wb').write(b);tot+=len(b);return hashlib.sha256(b).hexdigest()
    main=aid+'.gltf';h=save(g['url'],main)
    for rel,v in g['include'].items(): save(v['url'],rel)
    r={'id':aid,'gltf':f'{d}/{main}','sha256':h,'bytes':tot,'url':f'https://polyhaven.com/a/{aid}','license':'CC0-1.0'}
    json.dump(r,open(mark,'w'));return r
if __name__=='__main__':
    for a in sys.argv[1:]:
        try: r=model(a);print(a,r['bytes'])
        except Exception as e: print(a,'FAIL',e)

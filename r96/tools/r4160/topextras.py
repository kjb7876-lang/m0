"""topextras.py 모델.glb … : 장면에 적힌 동작 표(extras)를 파일 맨 위에도 똑같이 적는다(맨 위 것을 읽는 검사가 있고, 옛 표가 남으면 헷갈린다)"""
import json, struct, sys
for f in sys.argv[1:]:
    d = open(f, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n])
    e = next(x['extras'] for x in j['scenes'] + j['nodes'] if x.get('extras', {}).get('clips'))
    j['extras'] = {**(j.get('extras') or {}), **e}
    t = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    b = d[20 + n:]
    open(f, 'wb').write(d[:8] + struct.pack('<I', 20 + len(t) + len(b)) + struct.pack('<I4s', len(t), b'JSON') + t + b)
    print(f.split('/')[-1], len(d), len(t) + len(b) + 20)

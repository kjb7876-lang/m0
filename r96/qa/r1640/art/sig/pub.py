# 다 그린 시트를 저장소 이름으로 옮긴다
import json,shutil,os
M=json.load(open('/tmp/r1640/sig/names.json'))
for a,b in M.items():
    if os.path.exists(f'/tmp/r1640/sig/sheets/{a}.webp'): shutil.copyfile(f'/tmp/r1640/sig/sheets/{a}.webp',f'/home/user/m0/r96/runtime-text/assets/r1642/{b}.webp')

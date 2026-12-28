import math,sys
# 위에서 내려다본 부채꼴 칼길. r0~r1 = 칼 뿌리~끝, 각도 deg0→deg1, 살짝 바깥으로 풀리는 길
deg0,deg1,r0,r1,swing,life=map(float,sys.argv[1:7]);n=13;y=0.9
o=[f"swing = {swing}",f"life = {life}","hit = 0.45","player = [0.0, 0.0, 0.0]","target = [0.0, 0.0, -1.5]","[camera]","eye = [0.0, 14.0, 0.02]","look_at = [0.0, 0.9, 0.0]"]
for i in range(n):
    u=i/(n-1);a=math.radians(deg0+(deg1-deg0)*u)
    o+=["[[key]]",f"base = [{r0*math.cos(a):.4f}, {y}, {-r0*math.sin(a):.4f}]",f"tip = [{r1*math.cos(a):.4f}, {y}, {-r1*math.sin(a):.4f}]"]
print("\n".join(o))

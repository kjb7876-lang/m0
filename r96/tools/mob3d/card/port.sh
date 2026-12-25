# 통과한 몹만 새 가지로: bash port.sh <깨끗한 작업 나무> <순서표 번호,…>   (렌더러는 m-final.js 를 넣은 뒤)
set -e; W=$1; export ONLY=$2; cd /tmp/w
python3 - $W <<'P'
import sys
p=sys.argv[1]+'/r96/qa/mob3d/lib.cjs';s=open(p).read()
def r(a,b):
    global s
    if b in s or 'g,nm,dream,art' in s:return
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("name:'([^']+)'/gm))o[m[1]]=[m[2],m[3]];return o;}","name:'([^']+)'(.*)$/gm))o[m[1]]=[m[2],m[3],/,samong:true/.test(m[4]),(m[4].match(/size:\\/([^/]+)\\//)||[])[1]||''];return o;}")
r("for(const [k,[g,nm]] of Object.entries(sib)){ok(fs.existsSync(RT+g),'파일 있음 '+g);if(k!==S.kind){const q=await run({room:home()},{name:nm},'assets/m/other.webp');","for(const [k,[g,nm,dream,art]] of Object.entries(sib)){ok(fs.existsSync(RT+g),'파일 있음 '+g);if(k!==S.kind){/* 표에 samong:true 인 몹은 사몽 방에서, 원화로 고르는 몹(twins)은 제 원화로 본다 */const q=await run({room:dream?home({samongR103:{zone:'sz115-P-1'}}):home()},{name:nm},art?'assets/m/'+art+'/x.webp':'assets/m/other.webp');")
if 'module.exports.tools' not in s:s=s.rstrip('\n')+"\nmodule.exports.tools={world,run,spy,settle,room0,read,siblings,ROOT,CS,RT};// 부조 인형 검사(card.cjs)가 같은 판정 장면을 쓴다\n"
open(p,'w').write(s)
P
cp wt/r96/qa/mob3d/card.cjs $W/r96/qa/mob3d/; mkdir -p $W/r96/tools/mob3d/card; cp -r wt/r96/tools/mob3d/card/* $W/r96/tools/mob3d/card/
python3 allwire.py $W | tail -2; cd $W; grep -c "card:true" r96/client-source/mob-3d-hf-r1410.js

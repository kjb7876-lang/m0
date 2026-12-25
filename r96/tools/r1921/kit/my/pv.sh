# pv.sh 폴더이름 out cols "clip yaw span cy cx cell times ncol" ... : 여러 동작을 한 장으로. 카드 인형의 yaw 는 90 옆, 45 비스듬, 0 앞, 180 뒤. 시각은 0.35 처럼 0 을 꼭 적는다
# RULE=0 이면 자(바닥 줄·눈금·영웅 자리 띠)를 빼고 그린다
N=$1; export GLB=/$N/root.glb; o=$2; c=$3; shift 3; [ -e /tmp/gt/$N ] || ln -sfn /tmp/$N/out /tmp/gt/$N; n=0; A=(); F=(); D=/tmp/$N; T=_v$$_; for a in "$@"; do a=$(echo "$a" | sed -E 's/([ ,])\./\10./g'); n=$((n+1)); A+=("$D/$T$n.jpg $a"); F+=("$D/$T$n.jpg"); B[$n]="$a"; done
bash /tmp/w/shd/par.sh "${A[@]}" 2>&1 | grep -i error
[ "${RULE:-1}" = 1 ] && for i in $(seq 1 $n); do [ -s $D/$T$i.jpg ] && python3 -I /tmp/my/rule.py $D/$T$i.jpg "${B[$i]}"; done
python3 -I -c "
import sys
from PIL import Image
c=int(sys.argv[2]);I=[Image.open(f) for f in sys.argv[3:]];w=max(i.width for i in I);h=max(i.height for i in I);W=Image.new('RGB',(w*min(c,len(I)),h*-(-len(I)//c)))
for k,i in enumerate(I):W.paste(i,(k%c*w,k//c*h))
W.save(sys.argv[1],quality=90);print(W.size)" $o $c "${F[@]}"; rm -f "${F[@]}"

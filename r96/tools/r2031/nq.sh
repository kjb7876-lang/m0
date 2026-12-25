# 새 3D 촬영 줄: newq.txt 에 칸 이름을 한 줄씩 더하면 차례로 찍는다
cd /tmp/w; touch newq.txt; i=0; while true; do n=$(wc -l < newq.txt); if [ $i -lt $n ]; then i=$((i+1)); p=$(sed -n ${i}p newq.txt); while pgrep -f "bash fnew.sh" >/dev/null; do sleep 5; done; bash fnew.sh $p; else sleep 5; fi; [ -f stopnq ] && exit; done

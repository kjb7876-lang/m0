# gb.sh 초 목록 : 목록 가운데 gold/ 에 아직 없는 것을 굽는다
cd /tmp/ws; export END=$(($(date +%s)+$1)); for i in 0 1 2 3; do I=$i OF=4 /tmp/w/venv/bin/python bake.py gold $2 > /tmp/gb.$i.log 2>&1 & done; wait; ls gold/*.png | wc -l; grep -h FAIL /tmp/gb.?.log | cut -c1-160

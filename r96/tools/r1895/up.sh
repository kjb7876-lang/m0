#!/bin/bash
# up.sh : 컨테이너가 다시 켜진 뒤 미리보기 서버(4420), 시험 게임 서버(4419), 촬영 줄(q.sh)을 다시 세운다. 돌던 일감(.run)은 처음부터 다시 줄에 넣는다
ok(){ curl -s -o /dev/null --max-time 3 "$1"; }
ok http://127.0.0.1:4420/view2.html || (setsid nohup python3 -m http.server 4420 --directory /tmp/gt >/dev/null 2>&1 &)
ok http://127.0.0.1:4419/m0/ || (setsid nohup python3 -m http.server 4419 --directory /tmp/srv9 >/dev/null 2>&1 &)
if ! pgrep -f "bk/q.sh" >/dev/null;then cd /tmp/bk/q;for f in *.run;do [ -f "$f" ] && mv "$f" "${f%.run}.job";done;(setsid nohup bash /tmp/bk/q.sh >> /tmp/bk/q/q.log 2>&1 &);fi
for i in 1 2 3 4 5 6 7 8;do ok http://127.0.0.1:4420/view2.html && ok http://127.0.0.1:4419/m0/ && break;sleep 1;done
curl -s -o /dev/null -w "4420 %{http_code}\n" http://127.0.0.1:4420/view2.html;curl -s -o /dev/null -w "4419 %{http_code}\n" http://127.0.0.1:4419/m0/;ls /tmp/bk/q | grep -v done

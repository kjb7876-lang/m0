# 서버 둘 띄우기(컨테이너가 다시 켜지면 다시). 4410 = 모델 보기(look.mjs), 4411 = 게임 촬영(film.mjs, site-copy)
curl -sf -o /dev/null http://127.0.0.1:4410/look.html || setsid nohup python3 -m http.server 4410 --directory /tmp/w/srv >/dev/null 2>&1 &
curl -sf -o /dev/null http://127.0.0.1:4411/m0/index.html || setsid nohup python3 -m http.server 4411 --directory /tmp/w/srv2 >/dev/null 2>&1 &
sleep 1; echo ok

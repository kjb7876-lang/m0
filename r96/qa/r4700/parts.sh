# 부분마다 잴 것. 부분 이름 → probe.mjs 인자
run(){ P=r96/qa/r4700/probe.mjs; case "$1" in
 hero-a) LEN=60 timeout 2400 node $P hero hwando,slayer "$2.json";;
 hero-b) LEN=60 timeout 2400 node $P hero hunter,gunner "$2.json";;
 hero-c) LEN=60 timeout 2400 node $P hero neon,lauren "$2.json";;
 hero-d) LEN=60 timeout 2400 node $P hero michaela,seoha "$2.json";;
 film-a) timeout 2400 bash r96/qa/r4700/film.sh hwando "$2";;
 film-b) MODE=mob MAX=3 MSEC=5 SEC=15 LEN=24 timeout 2400 bash r96/qa/r4700/film.sh ep1a08 "$2";;
 mob-a) timeout 2400 node $P mob dist00,dist02,last302 "$2.json";;
 mob-b) timeout 2400 node $P mob ep1a08,ep1b03,cult01 "$2.json";;
esac; }

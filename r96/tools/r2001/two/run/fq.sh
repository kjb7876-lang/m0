# 촬영 줄: bash fq.sh add "<지역>|<이름>=mNN[;…]" … 로 넣고, bash fq.sh work <번호> 가 차례로 찍는다(두 일꾼까지)
cd /tmp/w; mkdir -p fq
case $1 in
 add) shift; for q in "$@"; do printf '%s\n' "$q" > "fq/$(date +%s%N).job"; done; ls fq/*.job | wc -l;;
 work) while :; do j=$(ls fq/*.job 2>/dev/null | head -1); [ -z "$j" ] && { sleep 5; continue; }; mv "$j" "${j%.job}.w$2" 2>/dev/null || continue; f="${j%.job}.w$2"; q=$(cat "$f"); date -u +%T; echo "$q"; touch "$f.t"; ONLY="${q#*|}" SW_URL=http://127.0.0.1:4412/m0/ bash batch.sh new new "${q%%|*}"; bad=0; for m in $(echo "${q#*|}" | grep -o 'm[0-9]*'); do [ -n "$(find film/$m-new/meta.json -newer "$f.t" 2>/dev/null)" ] || bad=1; done; n=$(cat "$f.n" 2>/dev/null || echo 0)
   if [ $bad = 1 ] && [ $n -lt 3 ]; then echo $((n+1)) > "${f%.w$2}.w$2.n"; mv "$f" "${f%.w$2}.job"; echo 다시_찍음; sleep 5; else mv "$f" "${f%.w$2}.done"; fi; done;;
esac

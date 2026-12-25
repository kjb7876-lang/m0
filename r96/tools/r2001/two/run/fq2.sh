# 촬영 줄: bash fq2.sh add "<지역>|<이름>=mNN[;…]" … (옛 3D 는 앞에 old:, 2D 는 2d:) / bash fq2.sh work <번호> [먼저 기다릴 pid]
cd /tmp/w; mkdir -p fq
case $1 in
 add) shift; for q in "$@"; do printf '%s\n' "$q" > "fq/$(date +%s%N).job"; done; ls fq/*.job | wc -l;;
 work) if [ -n "$3" ]; then while kill -0 $3 2>/dev/null; do sleep 3; done; for f in fq/*.w$2; do mv "$f" "${f%.w$2}.done"; done; fi
  while :; do j=$(ls fq/*.job 2>/dev/null | head -1); [ -z "$j" ] && { sleep 5; continue; }; f="${j%.job}.w$2"; mv "$j" "$f" 2>/dev/null || continue; q=$(cat "$f"); date -u +%T; echo "$q"; touch "$f.t"
   case $q in old:*) q=${q#old:}; m0=new; s=old; u=4411;; 2d:*) q=${q#2d:}; m0=2d; s=2d; u=4411;; *) m0=new; s=new; u=4412;; esac
   ONLY="${q#*|}" SW_URL=http://127.0.0.1:$u/m0/ bash batch.sh $m0 $s "${q%%|*}"; bad=0; for m in $(echo "${q#*|}" | grep -o 'm[0-9]*'); do [ -n "$(find film/$m-$s/meta.json -newer "$f.t" 2>/dev/null)" ] || bad=1; done; n=$(cat "${f%.w$2}.n" 2>/dev/null || echo 0)
   if [ $bad = 1 ] && [ $n -lt 3 ]; then echo $((n+1)) > "${f%.w$2}.n"; mv "$f" "${f%.w$2}.job"; echo 다시_찍음; sleep 5; else mv "$f" "${f%.w$2}.done"; fi; done;;
esac

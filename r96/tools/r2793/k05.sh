# 종류만 검사(실패 글도): k05.sh <종류…>
echo "$@" | tr ' ' '\n' | xargs -P 4 -I{} sh -c 'node /tmp/w/wts/r96/qa/r2805/r2805-cpu-check.cjs {} 2>&1 | grep -aE "PASS|FAIL" | head -1 | cut -c1-170 | sed "s/^/{} /"'

#!/usr/bin/env bash
# 표준 입력의 명령을 한 줄에 하나씩, 동시에 몇 개(기본 3)씩 돌린다. 하나라도 떨어지면 그 기록을 모두 보이고 1로 끝난다. '#' 줄은 건너뛴다.
# 쓰는 법: bash scripts/run-checks-parallel.sh [동시 수] <<'CHECKS' … CHECKS
set -uo pipefail
n="${1:-3}"; d="$(mktemp -d)"; i=0
while IFS= read -r line; do line="${line#"${line%%[![:space:]]*}"}"; [[ -z "$line" || "$line" == \#* ]] && continue; i=$((i+1)); printf '%s\n' "$line" > "$d/$(printf %04d "$i").cmd"; done
[ "$i" -gt 0 ] || { echo "돌릴 검사가 없습니다"; exit 1; }
one(){ f="$1"; o="${f%.cmd}"; s=$SECONDS; if bash -e "$f" > "$o.log" 2>&1; then echo "통과 $((SECONDS-s))초 $(cat "$f") | $(tail -n 1 "$o.log" | cut -c1-120)"; else echo "실패 $((SECONDS-s))초 $(cat "$f")"; touch "$o.bad"; fi; }
export -f one
find "$d" -name '*.cmd' | sort | xargs -P "$n" -I{} bash -c 'one "$1"' _ {}
bad=$(find "$d" -name '*.bad' | sort); echo "모두 $i 개, 실패 $(printf '%s' "$bad" | grep -c . )개"
for b in $bad; do echo "──── $(cat "${b%.bad}.cmd")"; tail -n 80 "${b%.bad}.log"; done
[ -z "$bad" ]

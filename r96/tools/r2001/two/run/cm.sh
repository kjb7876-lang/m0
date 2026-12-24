# 한 종 마무리: bash cm.sh <r####> <assets/…glb> <옛 표 번호 또는 -> '<커밋 제목>' ['<지역>|<이름>=mNN']  → 목록 맞추기, 커밋, 촬영 줄
cd /home/user/m0; r=$1;a=$2;o=$3;m=$4;X=(); [ "$o" = - ] || X=(mob-3d-r$o.js)
c=$(node r96/qa/$r/$r-cpu-check.cjs 2>&1 | tail -1); echo "$c"; case "$c" in *PASS*) ;; *) exit 1;; esac
python3 scripts/sync-r99.py $a mob-3d-hf-r1410.js mob3d-master-r1396.js "${X[@]}" index.html 2>&1 | tail -1; git add -f r96/qa/$r r96/runtime-text/$(dirname $a); git add .github r96/client-source r96/runtime-text r96/runtime-inputs.json r96/runtime-manifest.json
git commit -qm "$m

Co-Authored-By: Claude <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018frSvJKA5nF4DV24Kxhp1v"; git log --oneline | head -1; git status --short | grep -v "site/" | head; git push -q origin HEAD:claude/r2001-film 2>&1 | tail -1; [ -z "$5" ] || bash /tmp/w/fq2.sh add "$5"

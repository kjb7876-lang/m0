# bash ci.sh "<메시지>" r#### … : 바뀐 모델 목록·검사·커밋·푸시·해시
cd /home/user/m0; M="$1"; shift; A=""; for r in "$@"; do A="$A $(cd r96/runtime-text; ls assets/$r/*.glb)"; done
python3 scripts/sync-r99.py $A index.html 2>&1 | tail -1 | cut -c1-120
for r in "$@"; do node r96/qa/$r/$r-cpu-check.cjs 2>&1 | tail -1 | cut -c1-100 & done; node r96/qa/r2003/r2003-art-scale-cpu-check.cjs | tail -1 | cut -c1-100; wait
bash /tmp/w/save.sh >/dev/null 2>&1; git add r96/client-source/mob-3d-hf-r1410.js r96/runtime-text r96/runtime-inputs.json r96/runtime-manifest.json r96/tools/r2001
git commit -qm "$M

Co-Authored-By: Claude <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018frSvJKA5nF4DV24Kxhp1v" && git push -q origin HEAD:claude/r2001-film; git log --oneline -1; git status --short | head -5
cd r96/runtime-text/assets && sha256sum r20[0-2][0-9]/*.glb > /mnt/project-files/r2001/sha256.txt

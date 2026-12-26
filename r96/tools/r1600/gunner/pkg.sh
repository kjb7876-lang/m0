# gunner: B=1 bind and post first, M=1 bake the motions too, S=<tris> thin the skin out
set -e; cd /tmp/w; export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1; if [ -n "$B" ];then (cd h && python3 gunner_bind.py | tail -2 && python3 gunner_post.py | tail -4);fi; python3 rig/export.py gunner | cut -c1-300
if [ -n "$S" ];then KEEP=150 node rig/slim.mjs gunner $S 0.0022 -.17,.17,1.35,1.80,-.3,.3 | tail -1;fi; if [ -n "$M" ];then python3 rig/bake_gunner.py 2>&1 | tail -2;fi; ls out/gunner* ; node rig/pack.mjs gunner out/gunner-3d.glb $(ls out/gunner-legacy.json 2>/dev/null) | tail -1 | cut -c1-80

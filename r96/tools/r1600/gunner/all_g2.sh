# bind -> unwrap -> bake -> paint -> package. all_g.sh out-log
set -e; cd /tmp/w/h; export OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2
python3 gunner_bind.py | tail -2; python3 uv_h.py gunner 2048 | tail -2; python3 bake_g.py; MESH=rig python3 gunner_paint.py fin relief | tail -2
cd /tmp/w; B=1 S=${S:-51900} bash pkg.sh | tail -9 | cut -c1-240

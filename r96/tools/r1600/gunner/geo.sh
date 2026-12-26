# geometry only (old pictures stay): model -> bind -> unwrap -> thin -> pack
cd /tmp/w/h; export OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2; bash gm.sh full 2>&1 | grep -E "Error|Trace"; python3 gunner_bind.py > /dev/null; python3 uv_h.py gunner 2048 > /dev/null; cd /tmp/w; B=1 S=${S:-51900} bash pkg.sh > /tmp/w/s29/geo.log 2>&1; grep locked /tmp/w/s29/geo.log

# 불꽃 여덟 갈래 계산(약 10분) → /tmp/fl2/*.npz
mkdir -p /tmp/fl2; cp sim.py /tmp/fl2/; cd /tmp/fl2; for k in v3:.031 f0:.018 f1:.015 f2:.013 f3:.013 f4:.014 f5:.012 f6:.012; do HH=${k#*:} NF=32 python sim.py ${k%:*}; done; echo ALLDONE

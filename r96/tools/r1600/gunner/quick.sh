# quick.sh : model -> bind -> unwrap -> bake -> paint -> package, then the six-direction sheet of the new model
cd /tmp/w/h; bash gm.sh full 2>&1 | grep -E "total|Error|Trace"; grep -A4 Traceback /tmp/w/gm.log; timeout 280 bash all_g2.sh 2>&1 | grep -E "Error|error|locked|bytes"
bash /tmp/w/h/sheet.sh

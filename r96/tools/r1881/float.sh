#!/bin/bash
# float.sh <spec> [최소 넓이] : 떠 있는 조각 검사(float3.py). 예전 판은 옆모습을 앞모습으로 그려 옆을 못 보고 지나쳤다
cd /tmp/bk && python3 float3.py "$@"

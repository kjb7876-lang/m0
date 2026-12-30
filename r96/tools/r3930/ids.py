#!/usr/bin/env python3
"""R3930: assets/r3930 에 있는 그림 목록을 map-card-r3930.js 의 IDS 에 적는다. 그림을 더하거나 뺐을 때 한 번."""
import re
from pathlib import Path
R=Path(__file__).resolve().parents[2];p=R/'client-source/map-card-r3930.js';s=p.read_text()
ids=sorted(f.stem for f in (R/'runtime-text/assets/r3930').glob('*.webp'))
n=re.sub(r'/\*IDS\*/.*?/\*IDS\*/',lambda _:'/*IDS*/'+repr(ids).replace(' ','')+'/*IDS*/',s,count=1,flags=re.S);p.write_text(n);print(len(ids))

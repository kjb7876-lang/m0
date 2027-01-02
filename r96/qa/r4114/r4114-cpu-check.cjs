/* R4114 핏빛 수호로 추격자(dist03): 붉은 몸이 붉은 바닥에 묻힌다(심사 12-31). 무대의 어둠이 바닥을 붉게 물들였다(몸 색상 7도, 바닥 10도).
 * 어둠의 빛깔만 잿빛으로 돌리고 밝기는 그대로 둔다. 등불·핏빛 틈·타격 빛은 안 바꾼다. 그려진 화면은 아니다. */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const lum=v=>v[0]*.299+v[1]*.587+v[2]*.114;
/* 바뀌기 전 값(밝기의 기준) */const WAS={before:[.33,.25,.25],fight:[.47,.37,.36],turn:[.38,.28,.28],last:[.29,.21,.22],moon:[.46,.38,.37]};
for(const d of['client-source','runtime-text']){const s=fs.readFileSync(path.join(R,d,'boss-light-r3770.js'),'utf8'),b=s.slice(s.indexOf(' dist03:Object.freeze'),s.indexOf('/* R3772')),nums=k=>{const m=b.match(new RegExp('\\b'+k+':\\[([^\\]]+)\\]'));return m&&m[1].split(',').map(Number);};
 for(const k of Object.keys(WAS)){const v=nums(k==='moon'?'c':k);T(v&&v[0]<=v[2]*.93&&v[0]>=v[2]*.75,`${d} ${k}: 바닥 어둠이 붉지 않고, 푸르게 치우치지도 않음 ${v}`);T(v&&Math.abs(lum(v)/lum(WAS[k])-1)<=.05,`${d} ${k}: 밝기는 그대로 ${(lum(v)/lum(WAS[k])).toFixed(3)}배`);}
 T(String(nums('soul'))==='1.1,0.24,0.14'&&String(nums('crest'))==='1.1,0.46,0.18'&&String(nums('blow'))==='1.18,0.72,0.46'&&String(nums('hit'))==='1.1,0.84,0.58',d+': 핏빛 틈·문양·타격 빛은 그대로');
 T(/veil:\.42/.test(b)&&/lift:\.5/.test(b),d+': 보스 뒤 불의 어둠은 그대로');}
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);

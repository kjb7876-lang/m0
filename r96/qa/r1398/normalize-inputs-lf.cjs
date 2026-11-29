// R1398 보조: Windows 에서 scripts/sync-r99.py 가 runtime-inputs.json 을 write_text 로 쓰면 줄바꿈이 CRLF 가 된다(저장소는 LF).
//  내용은 그대로 두고 줄바꿈만 LF 로 되돌린다. 이미 LF 면 아무것도 하지 않는다.   node r96/qa/r1398/normalize-inputs-lf.cjs
const fs=require('fs'),path=require('path'),f=path.resolve(__dirname,'../../runtime-inputs.json');
const b=fs.readFileSync(f),s=b.toString('utf8'),crlf=(s.match(/\r\n/g)||[]).length,lone=(s.match(/\r(?!\n)/g)||[]).length;
if(!crlf){console.log('already LF',b.length,'bytes');process.exit(0);}
if(lone){console.log('unexpected lone CR; not touching',lone);process.exit(1);}
const out=s.replace(/\r\n/g,'\n');JSON.parse(out);fs.writeFileSync(f,Buffer.from(out,'utf8'));
console.log('CRLF→LF',crlf,'lines;',b.length,'→',Buffer.byteLength(out),'bytes');

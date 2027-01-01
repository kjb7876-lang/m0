/* R4444 보스가 나올 때 왼쪽 붓글씨 이름의 끝 글자와 가운데 이야기 글의 첫 글자가 붙어 한 줄처럼 읽혔다(나태에 잠식된 남자, 심사 지적).
 * 두 글이 나란히 닿을 때만 이름을 이야기 글 위로 올린다. 여기서는 올리는 셈만 본다(숫자는 1280×720 화면에서 잰 자리). 그림은 영상으로 따로 본다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{const {run}=await openGame({seed:7,cheat:true}),SC='window.__STORYWORLD_BOSS_SCENES_R2951__',lift=(n,c)=>run(`(()=>{const f=${SC}.pure.lift;if(!f)return 'none';const R=a=>a&&({left:a[0],top:a[1],right:a[2],bottom:a[3]});return f(R(${JSON.stringify(n)}),R(${JSON.stringify(c)}))})()`);
 const CAP=[414,478,866,498],name=[76,446,406,492],v=lift(name,CAP);
 T(v===28,'긴 이름: 이야기 글 위로 14px 떨어지게 올림 '+v);T(name[3]-v<=CAP[1]-14,'올린 뒤에는 세로로 겹치지 않음');
 T(lift([76,446,300,492],CAP)===0,'짧은 이름은 그대로 '+lift([76,446,300,492],CAP));
 T(lift([76,446,386,492],CAP)===0&&lift([76,446,387,492],CAP)>0,'사이가 28px 이면 그대로, 27px 이면 올림 '+lift([76,446,386,492],CAP)+','+lift([76,446,387,492],CAP));
 T(lift(name,[414,520,866,540])===0,'이야기 글이 이름보다 아래에 있으면 그대로');T(lift(name,[414,400,866,420])===0,'이야기 글이 이름보다 위에 있으면 그대로');
 T(lift(name,null)===0&&lift(name,[0,0,0,0])===0,'이야기 글이 없으면 그대로');
 T(lift([76,400,900,540],CAP)<=90,'아주 큰 이름도 보스를 덮을 만큼은 올리지 않음(90px 까지) '+lift([76,400,900,540],CAP));
 // 이야기 글이 놓이는 칸은 둘이다: 보스 장면의 가운데 글(#r450Beat)과 평소의 이야기 상자. 처음에는 뒤의 것만 봐서 화면에서는 안 올라갔다(브라우저에서 확인)
 const said=(beat,narr,op='1')=>run(`(()=>{const f=${SC}.pure.said;if(!f)return 'none';const E=(t,w)=>t===null?null:{textContent:t,w},B=E(${JSON.stringify(beat)},'beat'),N=E(${JSON.stringify(narr)},'narr');return f({querySelector:q=>q==='#r450Beat'?B:/r1141Narr/.test(q)?N:null,createRange:()=>({selectNodeContents(e){this.e=e;},getBoundingClientRect(){return{w:this.e.w};}})},e=>({opacity:e===B?'${op}':'1',display:'block',visibility:'visible'}))?.w??null})()`);
 T(said('그리고 이내',null)==='beat','보스 장면의 가운데 글을 봄 '+said('그리고 이내',null));T(said('','평소 글')==='narr','가운데 글이 비었으면 평소 상자를 봄 '+said('','평소 글'));T(said('사라진 글','평소 글','0')==='narr','가운데 글이 안 보이면 평소 상자를 봄');T(said(null,null)===null,'둘 다 없으면 없음 '+said(null,null));
 T(run(SC+'.inspect().stats.errors??0')===0,'오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();

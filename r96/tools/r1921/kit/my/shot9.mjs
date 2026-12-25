import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:2400,height:200}});await p.goto('file://'+process.argv[3]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.screenshot({path:process.argv[2],fullPage:true,type:'jpeg',quality:90});console.log(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));await b.close();

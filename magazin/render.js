const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto('file://'+__dirname+'/probe.html');await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:__dirname+'/Laeuft-bei-Dir_Layoutprobe.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()

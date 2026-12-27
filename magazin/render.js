const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto('file://'+__dirname+'/probe.html');await p.evaluate(()=>document.fonts.ready);
const w=await p.evaluate(()=>[...document.querySelectorAll('.p,.irr div,.fmt div,.sig,.k,.box,.irr,.fmt')].filter(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(),m=Math.max(0,...[...e.children].map(x=>x.getBoundingClientRect().bottom));return m>r.bottom-(e.classList.contains('p')?60:0)+1}).map(e=>e.className+': '+e.innerText.slice(0,50)));if(w.length)console.log('ZU VOLL',w);
await p.pdf({path:__dirname+'/Laeuft-bei-Dir_Entwurf-2.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()

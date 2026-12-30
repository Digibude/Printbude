const {chromium}=require('playwright'),fs=require('fs');const [w,W]=process.argv.slice(2).map(Number);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/ov.html');await p.evaluate(()=>document.fonts.load('600 60px DM').then(()=>document.fonts.ready));
fs.mkdirSync('ov',{recursive:true});
for(let i=w;i<540;i+=W){const t=i/30,wi=t>1.5&&t<2.7,n=wi?8:1;for(let k=0;k<n;k++){const tt=t+k/n/60;await p.evaluate(t=>render(t,0),tt);await p.screenshot({omitBackground:true,path:`ov/${i}_${k}.png`});if(wi){await p.evaluate(t=>render(t,1),tt);await p.screenshot({omitBackground:true,path:`ov/${i}_${k}m.png`})}}}
await b.close()})()

const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/user/Printbude/outro/outro.html?v=icon');
await p.evaluate(()=>{render(3.9);for(const i of['teal','dark','c1','b1'])document.getElementById(i).style.display='none';document.getElementById('logo').setAttribute('transform','translate(192 420) scale(.17) translate(-596 -604)');
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',192);c.setAttribute('cy',420);c.setAttribute('r',120);c.setAttribute('fill','#212429');document.getElementById('logo').before(c);for(const i of['c2','b2'])document.getElementById(i).setAttribute('transform','translate(-150 -150)')});
await p.screenshot({path:'thumb_ci.png',omitBackground:true});
await p.goto('file://'+__dirname+'/ov.html');
await p.setContent(`<base href="file://${__dirname}/">`);await p.goto('file://'+__dirname+'/thumb.html');await p.evaluate(()=>document.fonts.load('700 90px DM').then(()=>document.fonts.ready));await p.waitForTimeout(300);await p.screenshot({path:'thumb.png'});await b.close()})()

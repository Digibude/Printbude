// HTML -> PDF, meldet Seiten, deren Inhalt in Fußzeile oder Rand läuft
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();
for(const n of ['neukunden','bestandskunden']){await p.goto('file://'+__dirname+`/heft-${n}.html`);await p.evaluate(()=>document.fonts.ready);
console.log(n,await p.evaluate(()=>[...document.querySelectorAll('.p')].flatMap(s=>{const r=s.getBoundingClientRect(),mm=r.width/210,f=s.querySelector('.f');const lim=f?f.getBoundingClientRect().top-2*mm:r.bottom-5*mm;
return [...s.querySelectorAll('p,h1,h2,h3,td,.li')].filter(e=>{const q=e.getBoundingClientRect();return q.bottom>lim||q.right>r.right-12*mm||e.scrollWidth>e.clientWidth+2}).slice(0,3).map(e=>s.id+' '+e.innerText.slice(0,40))})));
await p.pdf({path:__dirname+`/Laeuft-bei-Dir_${n}_Entwurf-5.pdf`,preferCSSPageSize:true,printBackground:true})}await b.close()})()

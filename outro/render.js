// node render.js <name|icon> : 120 Frames, 30 fps, 16 Subframes Motion Blur, Ausgabe ProRes 4444 (Alpha) + H.264
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const v=process.argv[2]||'name',N=120,F=30,SUB=16,T0=.18;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.join(__dirname,'outro.html')+'?v='+v);await p.waitForLoadState('load');
const col='setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709';
const f=`format=gbrap,premultiply=inplace=1,tmix=frames=${SUB}:weights='${Array(SUB).fill(1).join(' ')}',select='eq(mod(n\\,${SUB})\\,${SUB-1})',setpts=N/${F}/TB,`+
`unpremultiply=inplace=1,scale=out_color_matrix=bt709:out_range=tv,format=yuva444p10le,${col}`;
const mov=`outro_${v}_alpha.mov`,o={cwd:__dirname,stdio:['pipe','inherit','inherit']};
const ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r',F*SUB,'-i','-','-vf',f,'-r',F,'-c:v','prores_ks','-profile:v','4444','-alpha_bits','16','-vendor','apl0',mov],o);
// Chromium liefert deckende Frames als RGB, transparente als RGBA: vorab vereinheitlichen, sonst startet der Filtergraph neu und verliert Frames
const dec=spawn('ffmpeg',['-v','error','-f','image2pipe','-c:v','png','-i','-','-fps_mode','passthrough','-pix_fmt','rgba','-f','rawvideo','-'],{stdio:['pipe','pipe','inherit']});
dec.stdout.pipe(ff.stdin);
const send=async s=>{if(!dec.stdin.write(s))await new Promise(r=>dec.stdin.once('drain',r))};
for(let i=0;i<N;i++){const n=i<34?SUB:4; // voller Motion Blur nur im schnellen Wisch nötig
 for(let k=0;k<n;k++){await p.evaluate(t=>render(t),T0+(i+k/n*.5)/F);const s=await p.screenshot({omitBackground:true});for(let j=0;j<SUB/n;j++)await send(s)}}
dec.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
// MP4 aus dem Alpha-Master auf Markengrund
await new Promise(r=>spawn('ffmpeg',['-y','-v','error','-f','lavfi','-i',`color=0x212429:s=1080x1920:r=${F}:d=${N/F},format=yuv444p10le,scale=out_color_matrix=bt709:out_range=tv`,'-i',mov,'-filter_complex',`[0][1]overlay=format=yuv444p10:shortest=1,format=yuv420p,${col}`,'-c:v','libx264','-crf','14','-preset','slow','-movflags','+faststart',`outro_${v}.mp4`],o).on('close',r));
})()

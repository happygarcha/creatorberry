// usage: node render.js OUTDIR START END [stops] -> pipes frames to ffmpeg, writes OUTDIR/part_START.mp4
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const [out,a,b]=[process.argv[2],+process.argv[3],+process.argv[4]];fs.mkdirSync(out,{recursive:true});
 const stops=fs.readFileSync(__dirname+'/../leg2/stops2.txt','utf8').trim().split('\n').map(l=>l.split('|'));
 const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>{console.error('PAGEERR',e.message);process.exit(1)});
 await p.addInitScript(s=>{window.STOPSRAW=s},stops);await p.goto('file://'+__dirname+'/leg2.html');
 if(a===0){fs.writeFileSync(out+'/events.json',JSON.stringify(await p.evaluate(()=>window.EVENTS)))}
 const only=process.argv[5]?process.argv[5].split(',').map(Number):null;
 let ff=null;if(!only){ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',`${out}/part_${String(a).padStart(5,'0')}.mp4`],{stdio:['pipe','inherit','inherit']})}
 for(let f=a;f<b;f++){if(only&&!only.includes(f))continue;await p.evaluate(([t,f])=>window.render(t,f),[f/30,f]);
  const buf=await p.locator('#c').screenshot({type:'jpeg',quality:95});
  if(only)fs.writeFileSync(`${out}/t${f}.jpg`,buf);else if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
  if(f%300==0)console.log('frame',f)}
 if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}await br.close()})();

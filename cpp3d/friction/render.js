// usage: node render.js OUTDIR START END timings.json [onlyFrames]
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const [out,a,b,tj]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];fs.mkdirSync(out,{recursive:true});
 const tim=JSON.parse(fs.readFileSync(tj));const first={},last={},order=[];for(const x of tim){if(!(x.sec in first)){first[x.sec]=x.start;order.push(x.sec)}last[x.sec]=x.end}
 const bounds=[0];for(let i=1;i<order.length;i++)bounds.push(+((last[order[i-1]]+first[order[i]])/2).toFixed(3));bounds.push(+(last[order[order.length-1]]+6).toFixed(3));
 const secs=order.map((id,i)=>[id,bounds[i],bounds[i+1],tim.filter(x=>x.sec===id).map(x=>x.start)]);fs.writeFileSync(out+'/sections.json',JSON.stringify(secs));
 const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>{console.error('PAGEERR',e.message);process.exit(1)});
 await p.addInitScript(s=>{window.SECSRAW=s},secs);await p.goto('file://'+__dirname+'/friction.html');
 if(a===0)fs.writeFileSync(out+'/events.json',JSON.stringify(await p.evaluate(()=>window.EVENTS)));
 const only=process.argv[6]?process.argv[6].split(',').map(Number):null;
 let ff=null;if(!only)ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',`${out}/part_${String(a).padStart(5,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let f=a;f<b;f++){if(only&&!only.includes(f))continue;await p.evaluate(([t,f])=>window.render(t,f),[f/30,f]);const buf=await p.locator('#c').screenshot({type:'jpeg',quality:95});
  if(only)fs.writeFileSync(`${out}/t${f}.jpg`,buf);else if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%300==0)console.log('frame',f)}
 if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}await br.close()})();

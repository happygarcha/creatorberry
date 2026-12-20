const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>{console.error('PAGEERR',e.message);process.exit(1)});p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.addInitScript(()=>{window.__noauto=true});await p.goto('file://'+process.cwd()+'/koi.html');
 const ev=await p.evaluate(()=>window.EVENTS);fs.writeFileSync(out+'/events.json',JSON.stringify(ev));
 const only=process.argv[3]?process.argv[3].split(',').map(Number):null;const N=12*30;
 for(let f=0;f<N;f++){const t=f/30;if(only&&!only.includes(f))continue;await p.evaluate(t=>window.render(t),t);
  await p.locator('#c').screenshot({path:`${out}/f${String(f).padStart(4,'0')}.png`});if(f%30==0)console.log('frame',f);}
 await b.close();})();

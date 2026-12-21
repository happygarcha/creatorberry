const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.addInitScript(()=>{window.SECSRAW=[['hook',0,10]]});await p.goto('file://'+__dirname+'/friction.html');await p.evaluate(()=>window.thumb());
await p.locator('#c').screenshot({path:process.argv[2]});await b.close()})();

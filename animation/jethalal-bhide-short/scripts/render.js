const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const d=JSON.parse(fs.readFileSync('data.json'));const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const ids=process.argv[3]?process.argv[3].split(',').map(Number):[...Array(239).keys()];
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log(e.message);process.exit(1)});
await p.goto('file://'+path.resolve('scripts/index.html'));
await p.evaluate(d=>setData(d.cam,d.fade,d.vis),d);
for(const n of ids) fs.writeFileSync(`${out}/${String(n).padStart(4,'0')}.png`,Buffer.from(await p.evaluate(n=>render(n),n),'base64'));
await b.close();})();

// cover image: the reveal frame with the episode title, kept inside the centre crop of profile grids
const {chromium}=require('playwright'),fs=require('fs'),p=require('path');
(async()=>{const d=__dirname,b64=f=>fs.readFileSync(p.join(d,f)).toString('base64');
const b=await chromium.launch(),g=await b.newPage({viewport:{width:1080,height:1920}});
await g.setContent(`<style>@font-face{font-family:D;src:url(data:font/ttf;base64,${b64('fonts/dev.ttf')})}body{margin:0;width:1080px;height:1920px;background:url(data:image/jpeg;base64,${b64('out/coverbg.jpg')});font-family:D;color:#f8e8c4;text-align:center}
.t{position:absolute;left:70px;right:70px;top:380px;background:#1e0a04;border:4px solid #c99a3f;border-radius:36px;padding:26px 0 34px}h1{font-size:128px;margin:0;line-height:1.35}p{font-size:52px;margin:0;color:#e8a44a}</style><div class="t"><p>गाँव की डरावनी कहानी</p><h1>कुएँ में<br>झाँकना मत!</h1><p>भाग ३ · कुएँ की बाल्टी</p></div>`);
await g.evaluate(()=>document.fonts.ready);await g.screenshot({path:p.join(d,'thumbnail.jpg'),quality:92});await b.close()})();

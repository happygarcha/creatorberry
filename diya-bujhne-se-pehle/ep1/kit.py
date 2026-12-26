import html,pathlib
H=pathlib.Path(__file__).parent
S=[("YouTube Shorts",[
("Title","तीसरी आवाज़ सुनकर भी दरवाज़ा मत खोलना 😨 | Hindi Horror Story #shorts"),
("Description","भैरूपुर गाँव का एक ही नियम है: रात को कोई पुकारे, तो तीसरी आवाज़ से पहले जवाब मत देना। पर गुड्डी ने दरवाज़ा खोल दिया…\n\nदीया बुझने से पहले — भाग १\nअगला भाग: सातवीं थाली 🔔 Subscribe करें।\n\nयह काल्पनिक कहानी है। आवाज़ AI से बनाई गई है।\n\n#shorts #hindihorrorstory #horrorstory #डरावनीकहानी #lokkatha"),
("Tags","hindi horror story, horror story in hindi, डरावनी कहानी, bhoot ki kahani, gaon ki bhootiya kahani, lok katha, shadow puppet, horror shorts"),
("Pinned comment","अगर आप गुड्डी होते, तो दरवाज़ा खोलते? 👇 'हाँ' या 'ना' लिखो।")]),
("Instagram Reels",[
("Caption","रात को कोई नाम लेकर पुकारे… तो जवाब देने से पहले गिनना। 🪔\n\nदीया बुझने से पहले — भाग १: तीसरी आवाज़\nभाग २ के लिए follow करो।\n\nआप दरवाज़ा खोलते? 👇\n\n#hindihorror #horrorreels #डरावनीकहानी #bhootkikahani #hindistory"),]),
("TikTok",[
("Caption","तीसरी आवाज़ के बाद दरवाज़ा खोला… फिर अंदर से अम्मा बोलीं 😨 भाग १ #hindihorror #horrorstory #डरावनीकहानी #storytime #fyp")])]
n=0;body=""
for p,items in S:
    body+=f"<section><h2>{p}</h2>"
    for k,v in items:
        n+=1;body+=f'<h3>{k}</h3><pre id="c{n}">{html.escape(v)}</pre><button data-t="c{n}">Copy {k.lower()}</button>'
    body+="</section>"
check=["वीडियो: diya-ep1-teesri-aawaz.mp4 (9:16)। कवर: cover.jpg।","AI आवाज़ है, इसलिए YouTube पर 'altered or synthetic content', TikTok पर 'AI-generated content' और Instagram पर AI label चालू करें।","YouTube audience: 'No, it's not made for kids'.","कोई extra music मत जोड़ें; वीडियो में sound पहले से है।","Subtitles वीडियो में ही हैं।","पहले एक घंटे में comments का जवाब दें, और भाग २ को 1-2 दिन के अंदर डालें।"]
body+="<section><h2>Upload checklist</h2><ul>"+"".join(f"<li>{html.escape(c)}</li>" for c in check)+"</ul></section>"
(H/'upload/index.html').write_text(f'''<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>भाग १ Upload Kit: तीसरी आवाज़</title>
<meta name="claude:search" content="Upload kit for a one-minute Hindi horror short: copy-ready titles, captions, tags and a checklist for YouTube Shorts, Instagram Reels and TikTok. Dark lamp-lit look.">
<style>body{{margin:0;background:#140c07;color:#f3e3c3;font:16px/1.7 system-ui,sans-serif}}main{{max-width:640px;margin:auto;padding:20px 16px}}h1,h2{{color:#ffb347;line-height:1.4}}h3{{font-size:14px;color:#c9a27a;margin:14px 0 4px}}section{{background:#211409;border:1px solid #6b4a2b;border-radius:12px;padding:4px 16px 16px;margin:18px 0}}pre{{white-space:pre-wrap;font:inherit;background:#140c07;border-radius:8px;padding:10px;margin:0 0 8px}}button{{background:#b3401f;color:#fff;border:0;border-radius:8px;padding:10px 14px;font:inherit;cursor:pointer}}</style></head><body><main>
<h1>भाग १ Upload Kit: तीसरी आवाज़</h1>{body}</main>
<script>document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{{const o=b.textContent;try{{await navigator.clipboard.writeText(document.getElementById(b.dataset.t).textContent);b.textContent='Copied ✓'}}catch(e){{b.textContent='Select the text to copy'}}setTimeout(()=>b.textContent=o,1500)}})</script></body></html>''',encoding='utf-8')

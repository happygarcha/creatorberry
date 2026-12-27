import html,pathlib
H=pathlib.Path(__file__).parent
S=[("YouTube Shorts",[
("Title","दरवाज़ा मत खोलना! 😱 गाँव की डरावनी कहानी | Horror Story in Hindi"),
("Title option B","आधी रात को माँ की आवाज़… दरवाज़ा मत खोलना 😨 | Bhoot Ki Kahani"),
("Description","दरवाज़ा मत खोलना! आधी रात को माँ की आवाज़ आई, पर क्या वो सच में माँ थी? सुनिए गाँव की एक डरावनी कहानी — Short horror story in Hindi.\n\nभैरूपुर गाँव का एक ही नियम है: रात को कोई नाम लेकर पुकारे, तो तीसरी आवाज़ से पहले जवाब मत देना।\n\n📺 सीरीज़: दीया बुझने से पहले — भाग १: तीसरी आवाज़\n🔔 अगला भाग: सातवीं थाली। Subscribe करें।\n\nऐसी ही भूत की कहानी और गाँव की भूतिया कहानियाँ हिंदी में सुनने के लिए चैनल follow करें।\n\nयह काल्पनिक कहानी है। आवाज़ AI से बनाई गई है।\n\n#shorts #horrorstory #hindihorrorstory"),
("Tags","horror story in hindi, short horror story in hindi, bhoot ki kahani, bhoot ki kahani in hindi, डरावनी कहानी, भूत की कहानी, गांव की डरावनी कहानी, darawni kahani, bhutiya kahani, horror shorts, new horror story in hindi, darwaza mat kholna, hindi horror story, shadow puppet story"),
("Pinned comment","आधी रात को माँ की आवाज़ आए, तो आप दरवाज़ा खोलेंगे? 👇 'हाँ' या 'ना' लिखिए।"),
("English title","Don't Open the Door! 😱 Hindi Village Horror Story | Part 1"),
("English description","At midnight Guddi hears her mother's voice at the door. In her village the rule is clear: never answer before the third call. A short Hindi horror story told with shadow puppets.\n\nDiya Bujhne Se Pehle, Part 1: The Third Call. The voice is AI-generated."),
("Playlist name","दीया बुझने से पहले | Hindi Horror Story Series"),
("Playlist description","गाँव की डरावनी कहानी, एक-एक मिनट के भागों में। भैरूपुर गाँव, एक नियम, और वो रातें जब कोई पुकारता है। Short horror story in Hindi, भूत की कहानी series."),
("Upload settings","Audience: No, it's not made for kids\nCategory: Entertainment\nVideo language: Hindi\nAltered or synthetic content: Yes (AI voice)\nPaid promotion: No\nPlaylist: दीया बुझने से पहले\nSubtitles: Hindi (subtitles_hi.srt), English (subtitles_en.srt)\nEnglish title and description: add under Subtitles / Translations in YouTube Studio\nVisibility: Public")]),
("Instagram Reels",[
("Caption","दरवाज़ा मत खोलना! 😱 आधी रात को माँ की आवाज़ आई… पर माँ तो अंदर सो रही थी।\n\nगाँव की डरावनी कहानी | Horror story in Hindi\nदीया बुझने से पहले — भाग १: तीसरी आवाज़\n\nआप दरवाज़ा खोलते? Comment करो 👇 भाग २ के लिए follow करो।\n\n#horrorstory #hindihorrorstory #bhootkikahani #डरावनीकहानी #horrorreels")]),
("TikTok",[
("Caption","दरवाज़ा मत खोलना! 😱 गाँव की डरावनी कहानी | Horror story in Hindi — भाग १ #horrorstory #hindihorrorstory #bhootkikahani #डरावनीकहानी #storytime")])]
n=0;body=""
for p,items in S:
    body+=f"<section><h2>{p}</h2>"
    for k,v in items:
        n+=1;body+=f'<h3>{k}</h3><pre id="c{n}">{html.escape(v)}</pre><button data-t="c{n}">Copy {k.lower()}</button>'
    body+="</section>"
check=["वीडियो: diya-ep1-teesri-aawaz.mp4 (9:16)। कवर: cover.jpg।","AI आवाज़ है, इसलिए YouTube पर 'altered or synthetic content', TikTok पर 'AI-generated content' और Instagram पर AI label चालू करें।","YouTube audience: 'No, it's not made for kids'.","कोई extra music मत जोड़ें; वीडियो में sound पहले से है।","Subtitles वीडियो में ही हैं।","पहले एक घंटे में comments का जवाब दें, और भाग २ को 1-2 दिन के अंदर डालें।"]
R=[("horror story in hindi","27,100"),("real horror story in hindi","5,400"),("short horror story in hindi","4,400"),("डरावनी कहानी","2,400"),("horror shorts","1,900"),("bhoot ki kahani in hindi","1,900")]
body+="<section><h2>Research</h2><p>India में Google पर महीने की searches (Ubersuggest, दिसंबर 2026):</p><ul>"+"".join(f"<li>{k}: {v}</li>" for k,v in R)+"</ul><p>YouTube Shorts पर सबसे आगे: 'दरवाज़ा मत खोलना… बाहर वो है! 😱 | 90s गाँव की डरावनी रात', करीब 3.1 करोड़ views (27 दिसंबर 2026)।</p><p>ये Google और YouTube के आँकड़े हैं। Instagram और TikTok का data नहीं देखा गया।</p></section>"
body+="<section><h2>Upload checklist</h2><ul>"+"".join(f"<li>{html.escape(c)}</li>" for c in check)+"</ul></section>"
(H/'upload/index.html').write_text(f'''<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>भाग १ Upload Kit: तीसरी आवाज़</title>
<meta name="claude:search" content="Upload kit for a one-minute Hindi horror short: copy-ready titles, captions, tags and a checklist for YouTube Shorts, Instagram Reels and TikTok. Dark lamp-lit look.">
<style>body{{margin:0;background:#140c07;color:#f3e3c3;font:16px/1.7 system-ui,sans-serif}}main{{max-width:640px;margin:auto;padding:20px 16px}}h1,h2{{color:#ffb347;line-height:1.4}}h3{{font-size:14px;color:#c9a27a;margin:14px 0 4px}}section{{background:#211409;border:1px solid #6b4a2b;border-radius:12px;padding:4px 16px 16px;margin:18px 0}}pre{{white-space:pre-wrap;font:inherit;background:#140c07;border-radius:8px;padding:10px;margin:0 0 8px}}button{{background:#b3401f;color:#fff;border:0;border-radius:8px;padding:10px 14px;font:inherit;cursor:pointer}}</style></head><body><main>
<h1>भाग १ Upload Kit: तीसरी आवाज़</h1>{body}</main>
<script>document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{{const o=b.textContent;try{{await navigator.clipboard.writeText(document.getElementById(b.dataset.t).textContent);b.textContent='Copied ✓'}}catch(e){{b.textContent='Select the text to copy'}}setTimeout(()=>b.textContent=o,1500)}})</script></body></html>''',encoding='utf-8')

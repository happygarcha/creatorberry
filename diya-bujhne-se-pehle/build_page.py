import json, html
E = [
("तीसरी आवाज़","Raat ko naam lekar pukarne wali aawaaz",
"""[whispers] भैरूपुर में एक ही नियम है…
रात को कोई नाम लेकर पुकारे, तो तीसरी आवाज़ से पहले जवाब मत देना।

उस रात अम्मा मेले गई थीं।
आधी रात को दरवाज़े पर आवाज़ आई… "गुड्डी…"

मैं चुप रही।

"गुड्डी, बेटा, ठंड लग रही है।"
आवाज़ बिल्कुल अम्मा की थी।
मेरा हाथ कुंडी तक पहुँच गया… पर मैं रुकी रही।

फिर तीसरी आवाज़ आई।
"गुड्डी, दरवाज़ा खोल!"

तीन बार! [sighs] मैंने चैन की साँस ली, और दरवाज़ा खोल दिया।
बाहर अम्मा ही खड़ी थीं। भीगी हुई, काँपती हुई।

मैं उनसे लिपट गई।

[whispers] तभी अंदर वाले कमरे से अम्मा की आवाज़ आई…
"गुड्डी… किससे बातें कर रही है?" """,
"Diya, band darwaza, kundi par haath; aakhir mein andar ke parde par doosri Amma ki parchhai."),
("सातवीं थाली","Dadi ka shraddh, ek thali zyada",
"""[whispers] हमारे घर में खाना गिनकर परोसा जाता है।
छह लोग… तो छह थालियाँ।

दादी कहती थीं, "सातवीं थाली कभी मत लगाना। जो खाने आएगा, वो जाएगा नहीं।"

दादी के जाने के बाद, पहली अमावस को, मुझसे गलती हो गई।
मैंने सात थालियाँ लगा दीं।

सब हँसे। पिताजी ने एक थाली उठानी चाही…
पर वो ज़मीन से उठी ही नहीं।

फिर रोटी का एक टुकड़ा टूटा। अपने आप।
और चबाने की आवाज़ आने लगी।

[nervous] माँ ने काँपते हुए पूछा, "अम्मा जी… आप हैं?"

चबाना रुक गया।

[whispers] "नहीं," एक भारी आवाज़ आई।
"तुम्हारी अम्मा जी ने तो मुझे कभी खाना दिया ही नहीं।" """,
"Aangan mein thaliyaan ek-ek karke; khali jagah par sirf parchhai; aakhri line par sab diye jhukte hain."),
("कुएँ की बाल्टी","Jo maangoge, kuan lautayega",
"""[whispers] हमारे गाँव का सूखा कुआँ चीज़ें लौटाता है।
बस शर्त एक है… रात में बाल्टी डालो, और ऊपर आने तक अंदर मत झाँको।

रमिया की खोई पायल लौटी।
हरिया की मरी हुई बकरी लौटी।

फिर मेरा छोटा भाई मुन्ना नदी में बह गया।

[sad] मैंने बाल्टी डाली, और रस्सी खींचने लगी।
बाल्टी भारी थी। बहुत भारी।

नीचे से आवाज़ आई, "दीदी, ऊपर खींचो…"
मेरी आँखें भर आईं।
"दीदी, अँधेरा है… एक बार देखो ना।"

मैंने नहीं देखा। खींचती रही।
मुन्ना बाहर निकला। मुस्कुराता हुआ।

[whispers] आज दस साल हो गए।
मुन्ना अब भी पाँच साल का है।
और हर रात, वो कुएँ में बाल्टी डालता है।""",
"Kuan, rassi, baalti; bachche ki parchhai jo badi nahi hoti."),
("लालटेन वाला","Raste mein saath chalne wala ajnabi",
"""[whispers] जंगल के रास्ते में अगर कोई लालटेन वाला साथ चले…
तो उसके पीछे चलना, आगे कभी नहीं।

उस रात मैं शहर से लौट रहा था। रास्ता भटक गया।

तभी एक बूढ़ा मिला। हाथ में लालटेन।
"भैरूपुर? मेरे पीछे आ जाओ।"

हम घंटों चलते रहे।
वो बातें करता रहा… मेरे बचपन की। मेरी माँ की। मेरे डर की।

[nervous] मैं घबरा गया। भागकर उससे आगे निकल गया।
पीछे मुड़ा… तो लालटेन ज़मीन पर रखी थी। बूढ़ा गायब।

मैंने लालटेन उठाई और घर पहुँच गया।

[sighs] दरवाज़े पर पत्नी ने पूछा,
"बाबा, आप कौन? किसे ढूँढ रहे हैं?"

[whispers] मैंने पानी में अपना चेहरा देखा।
झुर्रियाँ… सफ़ेद दाढ़ी…""",
"Lambi lateral pan: ped, do parchhaiyaan; ant mein nayak ki putli ki jagah boodhe ki putli."),
("आख़िरी तमाशा","Series finale: kathputli wala",
"""[whispers] हर अमावस को गाँव में परछाईं का तमाशा होता है।
कठपुतली वाले चाचा कहते हैं, "पर्दे के पीछे कभी मत आना।"

उस रात पर्दे पर एक नई कहानी थी।
एक लड़की, जिसने रात में दरवाज़ा खोला।
एक घर, जहाँ सातवीं थाली लगी।
एक कुआँ… एक लालटेन…

[nervous] ये सब हमारे गाँव की बातें थीं।

फिर पर्दे पर एक नई पुतली आई।
लाल कमीज़। टूटा हुआ दाँत। बिल्कुल मेरे जैसी।

मैं दौड़कर पर्दे के पीछे गया।
वहाँ कोई नहीं था। पुतलियाँ अपने आप नाच रही थीं।

मैं वापस भागा… पर पर्दा अब काँच जैसा सख़्त था।

[whispers] उस पार सब ताली बजा रहे हैं।
अगर आप ये कहानी देख रहे हैं…
तो दीया बुझने से पहले, पीछे मत देखना।""",
"Pichhle chaaron episode ki chhoti jhalak; camera parde ke peechhe jata hai; ant mein diya bujhta hai."),
]
def plain(s): 
    import re; return re.sub(r'\[[a-z ]+\]\s*','',s).strip()
for i,e in enumerate(E,1): print(i, len(plain(e[2])), len(plain(e[2]).split()), len(e[2].strip()))
cards="".join(f'''<section id="ep{i}"><h2><small>Episode {i}</small> {t}</h2><p class="d">{d}</p>
<pre lang="hi" id="s{i}">{html.escape(s.strip())}</pre>
<div class="b"><button data-t="s{i}">Script copy (v3, tags ke saath)</button><button data-t="s{i}" data-plain="1">Bina tags copy</button></div>
<p class="v"><b>Visual:</b> {v}</p></section>''' for i,(t,d,s,v) in enumerate(E,1))
nav="".join(f'<a href="#ep{i}">{i}. {e[0]}</a>' for i,e in enumerate(E,1))
page=f'''<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>दीया बुझने से पहले: ElevenLabs Scripts</title>
<meta name="claude:search" content="Five one-minute Hindi horror narration scripts for ElevenLabs, a village folk-horror series for 9:16 shadow-puppet videos. Read each episode, copy its script with or without audio tags, and see visual notes. Dark lamp-lit look.">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@400;700&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#140c07;color:#f3e3c3;font:16px/1.6 'Noto Serif Devanagari',serif}}main{{max-width:640px;margin:auto;padding:24px 16px}}h1{{color:#ffb347;line-height:1.4}}h2{{color:#ffb347}}small{{display:block;font-size:13px;color:#c9a27a}}nav{{display:flex;flex-wrap:wrap;gap:8px}}a{{color:#f3e3c3;border:1px solid #6b4a2b;border-radius:20px;padding:4px 12px;text-decoration:none}}section,.set{{background:#211409;border:1px solid #6b4a2b;border-radius:12px;padding:16px;margin:20px 0}}pre{{white-space:pre-wrap;font:18px/1.9 'Noto Serif Devanagari',serif;margin:8px 0}}.d,.v{{color:#c9a27a;font-size:14px}}.b{{display:flex;flex-wrap:wrap;gap:8px}}button{{background:#b3401f;color:#fff;border:0;border-radius:8px;padding:10px 14px;font:inherit;font-size:14px;cursor:pointer}}</style></head><body><main>
<h1>दीया बुझने से पहले</h1><p>Gaon ki 5 lok-horror kahaniyan. Har episode lagbhag 1 minute, 9:16.</p><nav>{nav}</nav>
<div class="set"><b>ElevenLabs settings</b><br>Model: Eleven v3 (tags isi mein chalte hain) · Voice: Brian (gehri mardana) · Stability: Natural · Bina tags wala text Multilingual v2 ke liye.<br><small>Free plan ka audio non-commercial hai aur ElevenLabs ko credit dena padta hai. Monetize karne ke liye paid plan lo.</small></div>
{cards}
</main><script>document.querySelectorAll('button[data-t]').forEach(b=>b.onclick=async()=>{{let x=document.getElementById(b.dataset.t).textContent;if(b.dataset.plain)x=x.replace(/\\[[a-z ]+\\]\\s*/g,'');const o=b.textContent;try{{await navigator.clipboard.writeText(x);b.textContent='Copy ho gaya ✓'}}catch(e){{b.textContent='Text select karke copy karo'}}setTimeout(()=>b.textContent=o,1500)}})</script></body></html>'''
open('index.html','w').write(page)
json.dump([{"title":e[0],"script":e[2].strip()} for e in E],open('scripts.json','w'),ensure_ascii=False,indent=1)

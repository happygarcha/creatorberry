#!/usr/bin/env python3
"""Download the Google Fonts the skills use as TTFs into ~/.fonts and refresh the cache. Idempotent."""
import re, os, subprocess, urllib.request, urllib.parse
UA = "Mozilla/5.0 (Linux; U; Android 2.2; en-us) AppleWebKit/533.1"   # old UA => Google serves plain TTF
FAM = {"Inter":"300;400;700;800;900","Instrument Serif":"0,400;1,400","Rozha One":"400","Great Vibes":"400","Quicksand":"400;700",
 "Cormorant":"400;500;1,400","EB Garamond":"400;500","Teko":"500;600;700","Caveat":"400;700","Kalam":"400;700","Hind":"400;600;700",
 "Amita":"400;700","Yatra One":"400","Bangers":"400","Abril Fatface":"400","Playfair Display":"400;700;1,400","Amatic SC":"400;700",
 "Kaushan Script":"400","Sacramento":"400","Nothing You Could Do":"400","Tiro Devanagari Hindi":"400;1,400","Caladea":"400;700",
 "Saira Extra Condensed":"400;700;900","Noto Sans Devanagari":"400;700;900","Noto Serif Devanagari":"400;700","Anton":"400","Oswald":"500;700",
 "Roboto Slab":"700;900","Marcellus":"400","Poppins":"400;600;800"}
os.makedirs(os.path.expanduser("~/.fonts"), exist_ok=True); ok=[]; bad=[]
for fam, w in FAM.items():
    spec = fam.replace(" ", "+") + ":" + ("ital," if "0," in w else "") + ("wght@" if ("0," in w or "1," in w or ";" in w or w.isdigit()) else "")
    ital = any(x.startswith(("0,","1,")) for x in w.split(";"))
    ax = "ital,wght@" if ital else "wght@"
    vals = ";".join((x if ital and "," in x else (("0,"+x) if ital else x)) for x in w.split(";"))
    url = "https://fonts.googleapis.com/css2?family=" + fam.replace(" ", "+") + ":" + ax + vals + "&display=swap"
    try:
        css = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30).read().decode()
        for i, m in enumerate(re.finditer(r"url\((https://[^)]+)\)", css)):
            dest = os.path.expanduser(f"~/.fonts/{fam.replace(' ','')}-{i}.ttf")
            if not os.path.exists(dest): open(dest, "wb").write(urllib.request.urlopen(m.group(1), timeout=60).read())
        ok.append(fam)
    except Exception as e: bad.append((fam, str(e)[:60]))
subprocess.run(["fc-cache", "-f"], check=False)
print("installed:", len(ok), "families"); print("failed:", bad or "none")

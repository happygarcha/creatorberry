#!/usr/bin/env python3
"""Keyless footage helper: Wikimedia Commons video search + download (>=1920x1080 landscape only).
Writes per-file license/author/url so credits.txt can be generated. Throttled for the shared rate limit."""
import sys, json, time, os, re, urllib.request, urllib.parse
UA="ZapzapperVideoBot/1.0 (educational explainer research)"
BAD=re.compile(r"shoot|shot dead|knife|gun|police|officer|deputy|bodycam|arrest|nude|naked|sex|corpse|murder|attack|porn|war ",re.I)
def api(params):
    url="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({**params,"format":"json"})
    for _ in range(10):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":UA}),timeout=40))
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(int(e.headers.get("retry-after","15"))+2); continue
            raise
    raise RuntimeError("rate limited")
def search(q,n=20):
    d=api({"action":"query","generator":"search","gsrsearch":q+" filetype:video","gsrnamespace":6,"gsrlimit":n,
      "prop":"imageinfo","iiprop":"url|size|mime|extmetadata","iiextmetadatafilter":"LicenseShortName|Artist|ImageDescription|Credit"})
    out=[]
    for p in (d.get("query",{}).get("pages",{}) or {}).values():
        ii=(p.get("imageinfo") or [{}])[0]; md=ii.get("extmetadata",{})
        strip=lambda s: re.sub(r"<[^>]+>","",s or "").strip()
        out.append(dict(title=p["title"],w=ii.get("width"),h=ii.get("height"),url=ii.get("url"),size=ii.get("size"),dur=ii.get("duration"),
          lic=md.get("LicenseShortName",{}).get("value"),artist=strip(md.get("Artist",{}).get("value",""))[:100],
          desc=strip(md.get("ImageDescription",{}).get("value",""))[:200],credit=strip(md.get("Credit",{}).get("value",""))[:100],
          page="https://commons.wikimedia.org/wiki/"+urllib.parse.quote(p["title"].replace(" ","_"))))
    return out
def ok(r):
    t=(r["title"]+" "+r.get("desc","")).lower()
    if "youtube" in t or "youtu.be" in r.get("credit","").lower(): return False   # no other creators' YouTube footage
    return (r["w"] or 0)>=1920 and (r["h"] or 0)>=1080 and r["w"]>r["h"] and not BAD.search(t) and (r["lic"] or "") != ""
def download(r,dest):
    if os.path.exists(dest): return dest
    for _ in range(8):
        try:
            req=urllib.request.Request(r["url"],headers={"User-Agent":UA})
            with urllib.request.urlopen(req,timeout=120) as f, open(dest+".part","wb") as o:
                while chunk:=f.read(1<<20): o.write(chunk)
            os.rename(dest+".part",dest); return dest
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(int(e.headers.get("retry-after","15"))+2); continue
            raise
    raise RuntimeError("download rate limited")

#!/usr/bin/env python3
"""Zapzapper YouTube helper. Reads YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN from the environment
(never hard-code or commit them). Commands:
  upload VIDEO.mp4 TITLE DESC_FILE [--tags a,b] [--privacy public|unlisted|private] [--thumb IMG]
  thumb VIDEO_ID IMG
  comment VIDEO_ID TEXT         (posting only; the API cannot pin a comment)
  stats                          (channel stats; needs youtube.readonly scope)"""
import os, sys, json, urllib.request, urllib.parse
def token():
    d=urllib.parse.urlencode({"client_id":os.environ["YT_CLIENT_ID"],"client_secret":os.environ["YT_CLIENT_SECRET"],
        "refresh_token":os.environ["YT_REFRESH_TOKEN"],"grant_type":"refresh_token"}).encode()
    return json.load(urllib.request.urlopen(urllib.request.Request("https://oauth2.googleapis.com/token",d)))["access_token"]
def call(url,data=None,headers=None,method=None):
    h={"Authorization":"Bearer "+token()}; h.update(headers or {})
    r=urllib.request.Request(url,data,h,method=method)
    try: return urllib.request.urlopen(r)
    except urllib.error.HTTPError as e: sys.exit(f"HTTP {e.code}: {e.read().decode()[:400]}")
def upload(path,title,desc,tags,privacy):
    meta={"snippet":{"title":title,"description":desc,"tags":tags,"categoryId":"27","defaultLanguage":"en"},
          "status":{"privacyStatus":privacy,"selfDeclaredMadeForKids":False,"containsSyntheticMedia":False}}
    r=call("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",json.dumps(meta).encode(),
        {"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":"video/mp4","X-Upload-Content-Length":str(os.path.getsize(path))})
    loc=r.headers["Location"]
    with open(path,"rb") as f: r=call(loc,f.read(),{"Content-Type":"video/mp4"},"PUT")
    return json.load(r)["id"]
def thumb(vid,img):
    ct="image/png" if img.lower().endswith("png") else "image/jpeg"
    call(f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}&uploadType=media",open(img,"rb").read(),{"Content-Type":ct}); print("thumbnail set")
if __name__=="__main__":
    a=sys.argv[1:]
    if a[0]=="upload":
        tags=a[a.index("--tags")+1].split(",") if "--tags" in a else []
        priv=a[a.index("--privacy")+1] if "--privacy" in a else "public"
        vid=upload(a[1],a[2],open(a[3]).read(),tags,priv); print("https://www.youtube.com/watch?v="+vid)
        if "--thumb" in a: thumb(vid,a[a.index("--thumb")+1])
    elif a[0]=="thumb": thumb(a[1],a[2])
    elif a[0]=="comment":
        b={"snippet":{"videoId":a[1],"topLevelComment":{"snippet":{"textOriginal":a[2]}}}}
        print(json.load(call("https://www.googleapis.com/youtube/v3/commentThreads?part=snippet",json.dumps(b).encode(),{"Content-Type":"application/json"}))["id"])
    elif a[0]=="stats": print(call("https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true").read().decode())

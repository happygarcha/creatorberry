import json,urllib.request
TEXT="[whispers] आधी रात को दरवाज़े पर आवाज़ आई… \"गुड्डी… दरवाज़ा खोल!\""
print(len(TEXT))
for name,vid in [("eleven-1-anushri","mrqRjBf64FNHRBZ9tPdQ"),("eleven-2-purni","LuqP7aL2xycOjWn1nlOK"),("eleven-3-george","JBFqnCBsd6RMkjVDRZzb")]:
    rq=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}",data=json.dumps({"text":TEXT,"model_id":"eleven_v3","language_code":"hi"}).encode(),headers={"xi-api-key":"dummy","Content-Type":"application/json"})
    try: open(name+".mp3","wb").write(urllib.request.urlopen(rq,timeout=180).read()); print("ok",name)
    except urllib.error.HTTPError as e: print("FAIL",name,e.code,e.read()[:300])

import json,base64,urllib.request,pathlib
here=pathlib.Path(__file__).parent
text=json.load(open(here.parent/'scripts.json'))[0]['script']
body=json.dumps({"text":text,"model_id":"eleven_v3","language_code":"hi","seed":7,"voice_settings":{"stability":0.5}}).encode()
rq=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps?output_format=mp3_44100_128",data=body,headers={"xi-api-key":"dummy","Content-Type":"application/json"})
try: r=json.load(urllib.request.urlopen(rq,timeout=180))
except urllib.error.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:500]}")
(here/'voice/ep1.mp3').write_bytes(base64.b64decode(r.pop('audio_base64')))
json.dump(r,open(here/'voice/align.json','w'),ensure_ascii=False)

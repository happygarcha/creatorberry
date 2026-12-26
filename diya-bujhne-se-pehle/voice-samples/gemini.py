import json,base64,urllib.request,wave,subprocess,sys,time
# style goes in speech_metadata, never in the spoken text
STYLE="calm village storyteller telling a ghost story, low, quiet and serious, natural pace"
def say(text,voice,out,model="gemini-3.8-flash-tts"):
    body={"contents":[{"parts":[{"text":text,"speech_metadata":{"style":STYLE}}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
    rq=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"x-goog-api-key":"dummy","Content-Type":"application/json"})
    try: r=json.load(urllib.request.urlopen(rq,timeout=180))
    except urllib.error.HTTPError as e: print("FAIL",voice,e.code,e.read()[:400]); return False
    d=r["candidates"][0]["content"]["parts"][0]["inlineData"]; pcm=base64.b64decode(d["data"]); print(voice,d["mimeType"],len(pcm))
    if pcm[:4]==b"RIFF": open("g.wav","wb").write(pcm)
    else:
        w=wave.open("g.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()
    subprocess.run(["ffmpeg","-v","error","-y","-i","g.wav","-af","loudnorm=I=-16:TP=-1.5","-ar","48000","-b:a","160k",out],check=True); return True
if __name__=="__main__":
    T="आधी रात को दरवाज़े पर आवाज़ आई… \"गुड्डी… दरवाज़ा खोल!\""
    for i,v in enumerate(["Charon","Algenib","Gacrux"],1): say(T,v,f"gemini-{i}-{v.lower()}.mp3")

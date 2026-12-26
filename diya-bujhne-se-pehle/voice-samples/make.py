import asyncio, os, edge_tts, edge_tts.network as Net
# trust the sandbox proxy CA when present (verification stays on)
CA="/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    Net.SSL_CTX.load_verify_locations(CA)
TEXT="भैरूपुर में एक ही नियम है… रात को कोई नाम लेकर पुकारे, तो तीसरी आवाज़ से पहले जवाब मत देना। आधी रात को दरवाज़े पर आवाज़ आई… गुड्डी… दरवाज़ा खोल!"
V=[("1-madhur-male","hi-IN-MadhurNeural","+0%","+0Hz"),
("2-madhur-horror","hi-IN-MadhurNeural","-15%","-12Hz"),
("3-swara-female","hi-IN-SwaraNeural","+0%","+0Hz"),
("4-swara-horror","hi-IN-SwaraNeural","-15%","-8Hz"),
("5-andrew-multilingual","en-US-AndrewMultilingualNeural","-10%","-6Hz"),
("6-brian-multilingual","en-US-BrianMultilingualNeural","-10%","-6Hz")]
async def main():
    print([v["ShortName"] for v in await edge_tts.list_voices() if v["Locale"]=="hi-IN"])
    for n,v,r,p in V:
        try: await edge_tts.Communicate(TEXT,v,rate=r,pitch=p).save(n+".mp3"); print("ok",n)
        except Exception as e: print("FAIL",n,e)
asyncio.run(main())

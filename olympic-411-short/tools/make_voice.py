"""Hindi narration: Microsoft Edge neural voice hi-IN-MadhurNeural (+8%), one wav per line -> voice/vN.wav, voice/dur.json."""
import asyncio, json, os, subprocess, sys
import soundfile as sf
import edge_tts
from edge_tts import communicate as cm
cm._SSL_CTX.load_verify_locations(cafile='/root/.ccr/ca-bundle.crt')    # session proxy CA; verification stays on
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voice')
L = json.load(open(os.path.join(P, 'lines.json'))); VOICE = os.environ.get('VOICE', 'hi-IN-MadhurNeural'); RATE = os.environ.get('RATE', '+30%'); PITCH = os.environ.get('PITCH', '-3Hz')
async def main():
    D = {}
    for l in L:
        mp3 = os.path.join(P, l['id'] + '.mp3'); wav = os.path.join(P, l['id'] + '.wav')
        if not os.path.exists(wav):
            for k in range(14):
                try: await edge_tts.Communicate(l['text'], VOICE, rate=RATE, pitch=PITCH).save(mp3); break
                except Exception as e:
                    print('retry', l['id'], type(e).__name__); await asyncio.sleep(2 + 1.5 * k)
            else: raise SystemExit('edge tts failed for ' + l['id'])
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', wav], check=True); os.remove(mp3)
        y, sr = sf.read(wav); D[l['id']] = round(len(y) / sr, 3); await asyncio.sleep(1.0)
    json.dump(D, open(os.path.join(P, 'dur.json'), 'w'), indent=1); print(D)
asyncio.run(main())

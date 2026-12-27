# Hook + narration in one request (same voice and processing as part 1) -> voice/ep2.mp3
import sys,subprocess,pathlib,json,os
H=pathlib.Path(__file__).resolve().parent; sys.dont_write_bytecode=True; sys.path.insert(0,str(H.parent/'voice-samples')); import gemini
gemini.STYLE="ultra-deep, velvety, late-night storyteller leaning close to the mic; intimate, hushed, gripping, natural dramatic tension, clean dry studio sound"
lines=json.load(open(H/'lines.json'))
text=' <long pause>\n'.join(lines)
os.chdir(H/'voice'); assert gemini.say(text,"Algieba",'raw.mp3')
subprocess.run(['ffmpeg','-v','error','-y','-i','raw.mp3','-af','atempo=0.95,bass=g=4:f=130,treble=g=-1,acompressor=threshold=-20dB:ratio=2.5,loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','160k','ep2.mp3'],check=True)
os.remove('raw.mp3'); os.remove('g.wav')

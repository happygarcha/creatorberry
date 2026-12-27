# The opening hook line, same Gemini voice and processing as the narration -> voice/hook.wav
import sys,subprocess,pathlib
H=pathlib.Path(__file__).parent; sys.path.insert(0,str(H.parent/'voice-samples')); sys.dont_write_bytecode=True; import gemini
gemini.STYLE="ultra-deep, velvety, late-night storyteller leaning close to the mic; urgent hushed warning, quick natural pace, clean dry studio sound"
raw=str(H/'voice/hook_raw.mp3')
assert gemini.say("रात को कोई पुकारे… दरवाज़ा मत खोलना!","Algieba",raw)
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af','atempo=1.0,bass=g=4:f=130,treble=g=-1,acompressor=threshold=-20dB:ratio=2.5,loudnorm=I=-16:TP=-1.5,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','1',str(H/'voice/hook.wav')],check=True)
pathlib.Path(raw).unlink()

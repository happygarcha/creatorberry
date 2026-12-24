"""Render EP01 narration line by line with Indic Parler-TTS, Aman tone B (locked). Resumable."""
import os, sys, time, torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
torch.set_num_threads(4)
ROOT="/home/user/creatorberry/projects/egypt-series/"
OUT=ROOT+"voice/ep01/"
DESC=("Aman's voice is rich, resonant and serious, with gravitas, like a historian telling a true ancient story, "
      "with expressive emphasis and dramatic pauses at important moments. The pace is moderate and consistent. "
      "The recording is very clear and close, with no background noise.")
m=ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts")
tok=AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
lines=[l.rstrip("\n").split("|",1) for l in open(ROOT+"ep01_script_full_v2.txt",encoding="utf-8") if "|" in l]
di=dtok(DESC,return_tensors="pt")
for lid,text in lines:
    f=OUT+lid+".wav"
    if os.path.exists(f): continue
    t=time.time(); torch.manual_seed(7)
    pi=tok(text,return_tensors="pt")
    with torch.no_grad():
        g=m.generate(input_ids=di.input_ids,attention_mask=di.attention_mask,prompt_input_ids=pi.input_ids,prompt_attention_mask=pi.attention_mask)
    a=g.cpu().numpy().squeeze()
    sf.write(f+".tmp.wav",a,m.config.sampling_rate); os.replace(f+".tmp.wav",f)
    print(lid,round(time.time()-t),"s",round(len(a)/m.config.sampling_rate,1),"sec",flush=True)
print("ALL_DONE",flush=True)

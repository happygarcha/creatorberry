# Episode 1 narration, one line at a time: Indic Parler-TTS, speaker Aman
import json,re,torch,soundfile as sf,sys
from parler_tts import ParlerTTSForConditionalGeneration as P
from transformers import AutoTokenizer
M="ai4bharat/indic-parler-tts"; m=P.from_pretrained(M,token="hf_dummy").eval()
tok=AutoTokenizer.from_pretrained(M,token="hf_dummy"); dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
D="Aman speaks in a very low-pitched, monotone and calm voice, quiet and serious, with little expression, at a moderate pace. The recording is very clear and close, with no background noise."
s=json.load(open("../scripts.json"))[0]["script"]
lines=[re.sub(r'\[[a-z ]+\]\s*','',l).strip() for l in s.split("\n") if l.strip()]
a=dtok(D,return_tensors="pt")
for i,t in enumerate(lines):
    b=tok(t,return_tensors="pt"); torch.manual_seed(7)
    with torch.no_grad(): g=m.generate(input_ids=a.input_ids,attention_mask=a.attention_mask,prompt_input_ids=b.input_ids,prompt_attention_mask=b.attention_mask)
    sf.write(f"/root/aman-lines/{i:02d}.wav",g.cpu().numpy().squeeze(),m.config.sampling_rate); print("ok",i,t,flush=True)
json.dump(lines,open("/root/aman-lines/lines.json","w"),ensure_ascii=False)

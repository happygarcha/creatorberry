import torch, soundfile as sf, sys, time
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
torch.set_num_threads(4)
dev="cpu"
torch.manual_seed(7)
m=ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts").to(dev)
tok=AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
text=open("/home/user/creatorberry/projects/egypt-series/voice_samples/hook_30s.txt",encoding="utf-8").read().strip()
S=[("A_authoritative","male","Aman's voice is deep, authoritative and confident, like a respected history documentary narrator, with clear articulation, measured emphasis on key words, and natural pauses. The pace is moderate and consistent. The recording is very clear and close, with no background noise."),
   ("B_gravitas","male","Aman's voice is rich, resonant and serious, with gravitas, like a historian telling a true ancient story, with expressive emphasis and dramatic pauses at important moments. The pace is moderate and consistent. The recording is very clear and close, with no background noise."),
   ("C_suspense","male","Aman's voice is low, intense and gripping, like a documentary narrator revealing a historical mystery, with subtle suspense in the tone and clear articulation. The pace is moderate and consistent. The recording is very clear and close, with no background noise.")]
out="/home/user/creatorberry/projects/egypt-series/voice_samples/"
for n,g,d in S:
    t=time.time()
    di=dtok(d,return_tensors="pt").to(dev); pi=tok(text,return_tensors="pt").to(dev)
    with torch.no_grad():
        g_=m.generate(input_ids=di.input_ids,attention_mask=di.attention_mask,prompt_input_ids=pi.input_ids,prompt_attention_mask=pi.attention_mask)
    a=g_.cpu().numpy().squeeze()
    sf.write(out+f"aman_{n}_30s.wav",a,m.config.sampling_rate)
    print("done",n,round(time.time()-t),"s",len(a)/m.config.sampling_rate,"sec audio",flush=True)

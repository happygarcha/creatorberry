import torch, soundfile as sf, sys, time
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
torch.set_num_threads(4)
dev="cpu"
m=ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts").to(dev)
tok=AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
text=open("/home/user/creatorberry/projects/egypt-series/voice_samples/hook_30s.txt",encoding="utf-8").read().strip()
S=[("Rohit","male","Rohit's voice is warm, deep and expressive, like a storyteller narrating history for a documentary, with natural pauses and a moderate pace. The recording is very clear and close."),
   ("Aman","male","Aman's voice is calm, steady and engaging with a slightly slow pace, like a documentary narrator, with natural pauses. The recording is very clear and close."),
   ("Divya","female","Divya's voice is warm, clear and expressive, like a storyteller narrating history, with natural pauses and a moderate pace. The recording is very clear and close."),
   ("Rani","female","Rani's voice is calm, gentle and engaging with a moderate pace, like a documentary narrator, with natural pauses. The recording is very clear and close.")]
out="/home/user/creatorberry/projects/egypt-series/voice_samples/"
for n,g,d in S:
    t=time.time()
    di=dtok(d,return_tensors="pt").to(dev); pi=tok(text,return_tensors="pt").to(dev)
    with torch.no_grad():
        g_=m.generate(input_ids=di.input_ids,attention_mask=di.attention_mask,prompt_input_ids=pi.input_ids,prompt_attention_mask=pi.attention_mask)
    a=g_.cpu().numpy().squeeze()
    sf.write(out+f"indic_{n.lower()}_{g}_30s.wav",a,m.config.sampling_rate)
    print("done",n,round(time.time()-t),"s",len(a)/m.config.sampling_rate,"sec audio",flush=True)

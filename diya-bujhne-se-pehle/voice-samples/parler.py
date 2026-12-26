import torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration as P
from transformers import AutoTokenizer
M="ai4bharat/indic-parler-tts"
m=P.from_pretrained(M,token="hf_dummy").eval()
tok=AutoTokenizer.from_pretrained(M,token="hf_dummy"); dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
TEXT="आधी रात को दरवाज़े पर आवाज़ आई… गुड्डी… दरवाज़ा खोल!"
for n,d in [("parler-1-rohit","Rohit speaks in a deep, hushed and suspenseful voice, like a storyteller telling a ghost story, at a normal pace. The recording is very clear and close, with no background noise."),
            ("parler-2-divya","Divya speaks in a soft, tense and fearful voice, narrating a horror story at a normal pace. The recording is very clear and close, with no background noise.")]:
    a=dtok(d,return_tensors="pt"); b=tok(TEXT,return_tensors="pt"); torch.manual_seed(7)
    with torch.no_grad(): g=m.generate(input_ids=a.input_ids,attention_mask=a.attention_mask,prompt_input_ids=b.input_ids,prompt_attention_mask=b.attention_mask)
    sf.write(n+".wav",g.cpu().numpy().squeeze(),m.config.sampling_rate); print("ok",n,flush=True)

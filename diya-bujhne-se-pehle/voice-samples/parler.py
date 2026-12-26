import torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration as P
from transformers import AutoTokenizer
M="ai4bharat/indic-parler-tts"
m=P.from_pretrained(M,token="hf_dummy").eval()
tok=AutoTokenizer.from_pretrained(M,token="hf_dummy"); dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
TEXT="आधी रात को दरवाज़े पर आवाज़ आई… गुड्डी… दरवाज़ा खोल!"
R=" speaks in a very low-pitched, monotone and calm voice, quiet and serious, with little expression, at a {} pace. The recording is very clear and close, with no background noise."
for n,d in [("calm-1-rohit","Rohit"+R.format("moderate")),
            ("calm-2-rohit-slow","Rohit"+R.format("slightly slow")),
            ("calm-3-aman","Aman"+R.format("moderate")),
            ("calm-4-divya","Divya"+R.format("moderate"))]:
    a=dtok(d,return_tensors="pt"); b=tok(TEXT,return_tensors="pt"); torch.manual_seed(7)
    with torch.no_grad(): g=m.generate(input_ids=a.input_ids,attention_mask=a.attention_mask,prompt_input_ids=b.input_ids,prompt_attention_mask=b.attention_mask)
    sf.write(n+".wav",g.cpu().numpy().squeeze(),m.config.sampling_rate); print("ok",n,flush=True)

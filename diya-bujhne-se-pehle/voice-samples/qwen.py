import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",device_map="cpu",dtype=torch.float32)
torch.manual_seed(7)
w,sr=m.generate_voice_design(text="आधी रात को दरवाज़े पर आवाज़ आई… गुड्डी… दरवाज़ा खोल!",language="Auto",
  instruct="An old Indian village man telling a ghost story in Hindi. Deep, slow, hushed voice, long pauses, tense and eerie.",max_new_tokens=360)
sf.write("qwen-hindi-test.wav",w[0],sr)

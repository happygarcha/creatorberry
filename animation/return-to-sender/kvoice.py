import os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
D=os.environ.get('KOKORO_DIR',os.path.join(os.path.dirname(os.path.abspath(__file__)),'kmodel'))
np.savez(D+'/voices.npz',**{f[:-4]:np.fromfile(f'{D}/voices/{f}',np.float32).reshape(-1,1,256) for f in os.listdir(D+'/voices')})
K=Kokoro(D+'/model.onnx',D+'/voices.npz')
def say(text,voice,speed,path):
    a,sr=K.create(text,voice=voice,speed=speed,lang='en-gb' if voice[0]=='b' else 'en-us');sf.write(path,a,sr);return len(a)/sr

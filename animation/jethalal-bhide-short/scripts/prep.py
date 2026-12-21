import json,numpy as np,scipy.io.wavfile as wf
from PIL import Image
sr,a=wf.read('audio.wav');a=a.astype(float)/32768
env=[float(np.sqrt(np.mean(a[int(n/24*sr):int((n+1)/24*sr)]**2))) for n in range(239)]
# syllable timings of the spoken line (from word timestamps + loudness envelope)
# "bhi-de me-re kap-ro(n) mein kai-sa la-ge-ga"
S=[(.00,.08,'closed'),(.08,.30,'ee'),(.30,.36,'small'),(.36,.47,'ee'),(.47,.53,'closed'),(.53,.60,'ee'),(.60,.63,'small'),(.63,.72,'ee'),(.72,.76,'small'),(.76,.84,'wide'),(.84,.91,'closed'),(.91,1.05,'oo'),(1.05,1.10,'closed'),(1.10,1.18,'ee'),(1.18,1.23,'small'),(1.23,1.36,'wide'),(1.36,1.40,'small'),(1.40,1.50,'wide'),(1.50,1.56,'small'),(1.56,1.66,'wide'),(1.66,1.70,'small'),(1.70,1.86,'ee'),(1.86,1.89,'small'),(1.89,1.98,'wide'),(1.98,2.03,'small')]
vis=[]
for n in range(239):
    t=(n+.5)/24;v=next((s for a0,a1,s in S if a0<=t<a1),'closed')
    if v!='closed':
        if env[n]<.035:v='closed'
        elif v in('wide','ee') and env[n]<.09:v='small'
    vis.append(v)
for n in range(50):print(n,round(env[n],3),vis[n],end=' | ')
# end fade measured from the source
ref=np.asarray(Image.open('frames/0268.png').convert('L').resize((108,192)),float).mean()
fade=[[261,1.0]]+[[i,round(min(1,np.asarray(Image.open(f'frames/{i+1:04d}.png').convert('L').resize((108,192)),float).mean()/ref),3)] for i in range(268,297)]
print(fade)
json.dump({'vis':vis,'fade':fade,'cam':json.load(open('cam.json'))},open('data.json','w'))

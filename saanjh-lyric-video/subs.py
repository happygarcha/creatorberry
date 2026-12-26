import importlib.util
s=importlib.util.spec_from_file_location("v","video.py");v=importlib.util.module_from_spec(s);s.loader.exec_module(v)
got=[]
def rec(self,segs,*a,**k):
    for seg in segs: got.append((self.t0,self.t1,seg[0],seg[1]))
v.Frame.words=rec
shots=v.film.shots; ends=[x[0] for x in shots[1:]]+[v.film.dur]
for (t0,fn,bg),t1 in zip(shots,ends):
    f=v.Frame(v.film,(t0+t1)/2,bg); f.t0,f.t1=t0,t1; fn(f,f.t)
got.sort(key=lambda g:g[2])
rows=[]
for i,(t0,t1,st,tx) in enumerate(got):
    end=min(t1, got[i+1][2] if i+1<len(got) else v.film.dur)
    rows.append((st,end,tx.replace("|","\n")))
EN={"ਸਾਂਝ ਤੇਰੀ ਮੇਰੀ":"Saanjh Teri Meri","(ਹੰਮ, ਊਹ)":"(Hmm, ooh)","(ਹਾਂ, ਸੱਜਣਾ)":"(Yes, my love)",
"ਛੱਤ ’ਤੇ ਬਹਿ ਕੇ\nਢਲਦੀ ਸ਼ਾਮ ਵੇਖੀ ਆ":"Sitting on the rooftop,\nI've watched the evening fade",
"ਤੇਰੇ ਵਾਲਾਂ ਵਿੱਚ\nਉਲਝੀ ਹਵਾ ਵੇਖੀ ਆ":"I've watched the breeze\ntangled in your hair",
"ਤੂੰ ਬੋਲੇ ਨਾ ਬੋਲੇ,":"Whether you speak or not,","ਸਭ ਸਮਝ ਆਉਂਦਾ ਏ":"I understand it all",
"ਤੇਰੀ ਚੁੱਪ ਵਿੱਚ ਵੀ ਮੈਂ\nਆਪਣਾ ਨਾਮ ਵੇਖਿਆ ਆ":"Even in your silence\nI've seen my own name",
"ਕਦੇ ਕਦੇ ਲੱਗਦਾ ਏ\nਵਕਤ ਰੁਕ ਜਾਵੇ":"Sometimes it feels\nas if time could stop",
"ਜਿੱਥੇ ਤੂੰ ਹੱਸੇ,\nਓਥੇ ਸਾਹ ਰੁਕ ਜਾਵੇ":"Where you laugh,\nmy breath stands still",
"ਦੁਨੀਆ ਦੀ ਭੀੜ ਵਿੱਚ\nਸਭ ਕੱਲੇ ਨੇ":"In the world's crowd\neveryone is alone",
"ਬਸ ਇੱਕ ਤੇਰਾ ਹੱਥ\nਮੇਰੇ ਪੱਲੇ ਏ":"All I have\nis your one hand",
"ਤੂੰ ਕੋਲ ਹੋਵੇ ਤਾਂ\nਹੋਰ ਕੀ ਮੰਗਣਾ ਮੈਂ":"With you beside me,\nwhat else would I ask for",
"ਹਰ ਸਾਹ ਨਾਲ ਤੇਰਾ ਹੀ\nਨਾਮ ਰੰਗਣਾ ਮੈਂ":"With every breath\nI'll colour in your name",
"ਬਿਨਾਂ ਕਹੇ ਜੋ ਦਿਲ ਦੀ\nਗੱਲ ਬੁੱਝ ਲੈਂਦੇ ਨੇ":"Those that read my heart\nwithout a word",
"ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ\nਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ":"In those eyes\nI'll spend my whole life",
"(ਸੱਜਣਾ, ਵੇ ਸੱਜਣਾ)":"(Sajjna, oh sajjna)",
"ਅੱਧੀ ਰਾਤ ਨੂੰ ਜਦੋਂ\nਮੀਂਹ ਪੈਂਦਾ ਏ":"When it rains\nin the middle of the night",
"ਚਾਹ ਦਾ ਕੱਪ\nਠੰਢਾ ਹੁੰਦਾ ਰਹਿੰਦਾ ਏ":"The cup of tea\nkeeps going cold",
"ਤੂੰ ਸਿਰ ਰੱਖ ਕੇ\nਮੋਢੇ ’ਤੇ ਸੌਂ ਜਾਂਦੀ ਏਂ":"You rest your head\non my shoulder and sleep",
"ਤੇ ਮੇਰਾ ਦਿਲ ਹੌਲੇ ਹੌਲੇ\nਕੁਝ ਕਹਿੰਦਾ ਏ":"And softly, softly\nmy heart says something",
"ਝੂਠੀਆਂ ਕਸਮਾਂ ਤੇ ਵਾਅਦੇ\nਨਹੀਂ ਆਉਂਦੇ ਮੈਨੂੰ":"False vows and promises\nare not my way",
"ਬਸ ਰੋਜ਼ ਸਵੇਰੇ ਤੇਰੇ ਨਾਲ\nਉੱਠਣਾ ਚਾਹੁੰਦਾ ਹਾਂ":"I just want to wake\nbeside you every morning",
"ਲੋਕਾਂ ਲਈ ਤਾਂ ਇਹ\nਬਸ ਦਿਨ ਢਲਦੇ ਨੇ":"For others\nit's just days going by",
"ਮੇਰੇ ਲਈ ਤੇਰੇ ਨਾਲ ਹੀ\nਸਾਹ ਚੱਲਦੇ ਨੇ":"For me, it's with you\nthat I breathe",
"ਜੇ ਕਦੇ ਲੜ ਪਈਏ,\nਤੂੰ ਰੁੱਸ ਕੇ ਨਾ ਜਾਵੀਂ":"If we ever fight,\ndon't leave in a huff",
"ਮੈਂ ਮਨਾਉਣ ਲਈ\nਆਪ ਹੀ ਤੁਰ ਆਵਾਂਗਾ":"I'll come to you myself\nto win you back",
"ਭੁੱਲ ਜਾਵਾਂ ਜੇ ਰਸਤਾ\nਕਦੇ ਘਰ ਦਾ ਮੈਂ":"If I ever forget\nthe way home",
"ਤੇਰੀ ਆਵਾਜ਼ ਸੁਣ ਕੇ\nਮੁੜ ਆਵਾਂਗਾ":"I'll find my way back\nby your voice",
"(ਹੰਮ, ਸੱਜਣਾ)":"(Hmm, sajjna)",
"ਤੇਰੇ ਨਾਲ ਹੀ ਆਪਣੀ\nਹਰ ਸਵੇਰ ਵੇਖੀ ਆ":"It's with you\nI've seen my every morning"}
def ts(x): ms=round(x*1000); return "%02d:%02d:%02d,%03d"%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)
for name,fn in (("punjabi",lambda t:t),("english",lambda t:EN[t])):
    open(f"pkg/captions_{name}.srt","w").write("".join(f"{i}\n{ts(a)} --> {ts(b)}\n{fn(t)}\n\n" for i,(a,b,t) in enumerate(rows,1)))
print(len(rows)); print([ (round(a,1),round(b,1)) for a,b,t in rows][:8])

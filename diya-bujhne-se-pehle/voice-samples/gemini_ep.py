# Episode 1 with Gemini: hushed heavy-bass storytelling, 0.95x, warm and deep
import json,re,subprocess,gemini
gemini.STYLE="ultra-deep, velvety, late-night storyteller leaning close to the mic; intimate, hushed, gripping, natural dramatic tension, clean dry studio sound"
s=json.load(open("../scripts.json"))[0]["script"]
s=re.sub(r'\[[a-z ]+\]\s*','',s)
s=re.sub(r'\n\s*\n',' <long pause>\n',s.strip()).replace("\n\"गुड्डी, दरवाज़ा","\n<breath> \"गुड्डी, दरवाज़ा")
for name,voice in [("viraj-style-1-algieba","Algieba"),("viraj-style-2-algenib","Algenib")]:
    if gemini.say(s,voice,"raw.mp3"):
        subprocess.run(["ffmpeg","-v","error","-y","-i","raw.mp3","-af","atempo=0.95,bass=g=4:f=130,treble=g=-1,acompressor=threshold=-20dB:ratio=2.5,loudnorm=I=-16:TP=-1.5","-ar","48000","-b:a","160k",name+".mp3"],check=True)

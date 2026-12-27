# Builds the YouTube package: upload/youtube/ (+ zip) from the fields in kit.py, plus English captions.
import pathlib,re,shutil,zipfile
H=pathlib.Path(__file__).parent; O=H/'upload/youtube'; O.mkdir(parents=True,exist_ok=True)
EN=["If someone calls at night... don't open the door!","In Bhairupur there is only one rule...","If anyone calls your name at night, don't answer before the third call.","That night, Mother had gone to the fair.",
"At midnight, a voice came at the door... \"Guddi...\"","I stayed silent.","\"Guddi, my child, I'm feeling cold.\"","The voice was exactly Mother's.","My hand reached the latch... but I stopped myself.",
"Then came the third call.","\"Guddi, open the door!\"","Three times! I sighed with relief, and opened the door.","It really was Mother outside. Drenched, shivering.","I threw my arms around her.",
"Just then, from the inner room, came Mother's voice...","\"Guddi... who are you talking to?\""]
cues=(H/'subtitles_hi.srt').read_text(encoding='utf-8').strip().split('\n\n'); assert len(cues)==len(EN)
(O/'subtitles_en.srt').write_text('\n\n'.join('\n'.join(c.split('\n')[:2]+[e]) for c,e in zip(cues,EN))+'\n',encoding='utf-8')
shutil.copy(H/'subtitles_hi.srt',O/'subtitles_hi.srt'); shutil.copy(H/'upload/cover.jpg',O/'thumbnail.jpg')
shutil.copy(H/'diya-ep1.mp4',O/'hindi-horror-story-darwaza-mat-kholna-part-1.mp4')
ns={'__file__':str(H/'kit.py')}; src=(H/'kit.py').read_text(encoding='utf-8'); exec(src[:src.index('n=0;body=""')],ns)
(O/'youtube.txt').write_text('\n\n'.join(f"== {k} ==\n{v}" for k,v in ns['S'][0][1])+'\n',encoding='utf-8')
with zipfile.ZipFile(H/'upload/youtube-part-1.zip','w') as z:
    for f in sorted(O.iterdir()): z.write(f,f.name)
for k,v in ns['S'][0][1]: print(k,len(v))

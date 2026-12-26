import importlib.util, math, cv2, sys
s=importlib.util.spec_from_file_location("v","video.py");v=importlib.util.module_from_spec(s);s.loader.exec_module(v)
film=v.film; film.shots=[]; film.grain=0
@film.shot(0,"rose")
def th(f,t):
    f.rays(1400,560,(200,112,122),n=16,turn=0)
    v.sun(f,1400,560,470,"gold")
    v.put(f,"morning",1390,1090,930)
    f.words([(0,"ਸਾਂਝ|ਤੇਰੀ ਮੇਰੀ")],450,420,230,max_width=800)
    f.words([(0,"Saanjh Teri Meri")],450,800,86,max_width=800)
    f.words([(0,"Lyric Video")],450,930,60,max_width=800)
im=film.frame(48); cv2.imwrite("pkg/thumbnail.jpg",cv2.resize(im,(1280,720),interpolation=cv2.INTER_AREA),[1,93])

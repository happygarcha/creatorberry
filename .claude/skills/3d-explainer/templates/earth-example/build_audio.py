import json, subprocess
A = json.load(open('align.json')); OFF = 1.5
W = {(w['line'], w['i']): w['start']+OFF for w in A['words']}; LS = {l['line']: l['start']+OFF for l in A['lines']}
cuts = [LS[1], LS[4], LS[5], LS[6], LS[7], LS[8], LS[9]]
pops = [W[1,7], W[2,8], W[4,4], W[4,16], W[5,2], W[5,11], W[6,6], W[6,17], W[6,21], W[7,6], W[7,19], W[8,17]]
exit_t = LS[8] + 0.22*(LS[9]-LS[8]); end_t = W[9,14]
fc = []; ins = ['-f', 'lavfi', '-t', '0.7', '-i', 'anoisesrc=c=pink:a=0.9:r=44100',          # 0 whoosh src
                '-f', 'lavfi', '-t', '60', '-i', 'anoisesrc=c=brown:a=0.9:r=44100',          # 1 rumble src
                '-f', 'lavfi', '-t', '1.6', '-i', 'sine=f=52:r=44100',                      # 2 boom src
                '-f', 'lavfi', '-t', '0.12', '-i', 'sine=f=1320:r=44100',                   # 3 tick src
                '-f', 'lavfi', '-t', '0.35', '-i', 'sine=f=420:r=44100',                    # 4 pop src
                '-i', 'voice.wav']                                                            # 5 voice
fc.append("[0]highpass=f=250,lowpass=f=5200,afade=t=in:d=0.28,afade=t=out:st=0.28:d=0.42,volume=0.9,asplit=%d%s" % (len(cuts)+1, ''.join(f'[w{i}]' for i in range(len(cuts)+1))))
labs = []
for i, t in enumerate(cuts):
    fc.append(f"[w{i}]adelay={int((t-0.28)*1000)}|{int((t-0.28)*1000)}[wc{i}]"); labs.append(f'[wc{i}]')
fc.append(f"[w{len(cuts)}]adelay={int((end_t-0.3)*1000)}|{int((end_t-0.3)*1000)},volume=0.7[wend]"); labs.append('[wend]')
fc.append(f"[1]lowpass=f=90,volume=2.6,afade=t=in:st={LS[4]-0.2}:d=1.5,afade=t=out:st={LS[8]+0.5}:d=2.0,atrim=0:{LS[8]+3},apad=whole_dur=60[rum]"); labs.append('[rum]')
fc.append(f"[2]afade=t=out:st=0.1:d=1.5,volume=1.8,adelay={int(LS[7]*1000)}|{int(LS[7]*1000)}[boom]"); labs.append('[boom]')
fc.append(f"[4]afade=t=out:d=0.35,volume=0.55,asetrate=44100*1.6,aresample=44100,adelay={int(exit_t*1000)}|{int(exit_t*1000)}[pop]"); labs.append('[pop]')
fc.append(f"[3]afade=t=out:st=0.03:d=0.09,volume=0.18,asplit={len(pops)}" + ''.join(f'[t{i}]' for i in range(len(pops))))
for i, t in enumerate(pops): fc.append(f"[t{i}]adelay={int((t-0.05)*1000)}|{int((t-0.05)*1000)}[tk{i}]"); labs.append(f'[tk{i}]')
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0,apad=whole_dur=60,atrim=0:60[sfx]")
fc.append(f"[5]adelay={int(OFF*1000)}|{int(OFF*1000)},apad=whole_dur=60,atrim=0:60,asplit=2[v1][v2]")
fc.append("[sfx][v1]sidechaincompress=threshold=0.015:ratio=14:attack=5:release=300:makeup=1[duck]")   # voice ducks the effects ~18 dB
fc.append("[duck]volume=0.8[d2];[v2][d2]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '44100', '-ac', '2', 'mix.wav']
subprocess.run(cmd, check=True); print('mix.wav ok')

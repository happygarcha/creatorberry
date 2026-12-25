import json, subprocess, numpy as np
from PIL import Image
T0, DUR = 28.0, 29.15
T = json.load(open("timing.keep"))
for k in ("kicks", "bass"): T[k] = [round(x - T0, 2) for x in T[k] if T0 <= x < T0 + DUR]
beat = 60 / T["bpm"]
T.update(beat0=round((T["beat0"] - T0) % beat, 3), duration=DUR, quiet=[],
         flashes=[[1.47, 2], 4.78, [7.93, 2], [15.77, 2], [19.34, 2, "dim"], [22.93, 2, "dim"], [26.75, 2]])
json.dump(T, open("timing_clip.json", "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(T0), "-t", str(DUR), "-i", "song.mp3", "-vn", "-af", f"afade=in:d=0.08,afade=out:st={DUR-.45}:d=0.45", "clip.wav"], check=True)
a = np.array(Image.open("art/car.jpg").convert("RGB")).astype(int)
w = a[340:448, 260:668]
r, g, b = w[..., 0], w[..., 1], w[..., 2]
w[(g > r + 15) & (g > b + 15) & (r > 70)] = (176, 200, 212)
Image.fromarray(a.astype(np.uint8)).save("art/car_fixed.png")

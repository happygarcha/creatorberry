"""Render a lokkatha horror short (9:16, 1080x1920, 24 fps) from story.json.

  python render.py <project_dir> --storyboard      # no voice needed: one still per line -> storyboard.jpg
  python render.py <project_dir> --preview 12.5    # single frame at 12.5 s -> preview.png
  python render.py <project_dir>                   # full video (needs timings.json from align.py)
  python render.py <project_dir> --characters      # character sheet of this story -> characters.jpg
  python render.py --library                       # sheet of every saved character (projects/_characters.json)

Output: <project_dir>/final_9x16.mp4
"""
import argparse, asyncio, json, math, os, re, shutil, subprocess, sys, tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
RENDERER = os.path.join(HERE, "renderer", "index.html")
sys.path.insert(0, HERE)
from paths import library_file
W, H, FPS = 1080, 1920, 24
TAG = re.compile(r"\[[^\]]*\]")


def split_caption(text, limit=40):
    text = text.strip()
    if len(text) <= limit:
        return [text]
    words = text.split(" ")
    best, bi = None, 1
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = abs(len(a) - len(b)) - (12 if a.endswith((",", "...", "…", "।", "?", "!")) else 0)
        if best is None or score < best:
            best, bi = score, i
    a, b = " ".join(words[:bi]), " ".join(words[bi:])
    return split_caption(a, limit) + split_caption(b, limit) if max(len(a), len(b)) > limit * 1.6 else [a, b]


def cap_text(line):
    """Caption = exactly what the voice says (the tts text without [tags]), so subtitles never differ from narration."""
    t = line.get("tts") or line.get("text", "")
    t = TAG.sub(" ", t)
    t = re.sub(r"\s*\.{2,}\s*", "... ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def part_edges(parts):
    n = [max(1, len(p)) for p in parts]
    tot, acc, edges = float(sum(n)), 0.0, []
    for x in n:
        acc += x
        edges.append(acc / tot)
    return edges


def estimate(line):
    if line.get("shot", {}).get("card") == "end":
        return 3.5
    n = len(TAG.sub("", line.get("tts", line.get("text", ""))))
    return max(1.6, 0.5 + n / 12.5 + 0.35 * line.get("tts", "").count("..."))


def build_timeline(story, timings, end_hold):
    lines = story["lines"]
    shots, t = [], 0.0
    if timings:
        tl = timings["lines"]
        speech_end = timings["speech_end"]
        for i, l in enumerate(lines):
            st = tl[i]["start"] if i < len(tl) else None
            if st is None:  # silent line (e.g. end card not voiced): put it after the previous one
                st = shots[-1]["start"] + 1.5 if shots else 0.0
                if l.get("shot", {}).get("card") == "end":
                    st = max(st, speech_end + 0.4)
            shots.append({"line": i, "start": 0.0 if i == 0 else st})
        duration = max(timings["duration"], speech_end) + end_hold
        if lines[-1].get("shot", {}).get("card") == "end":
            duration = max(duration, shots[-1]["start"] + 3.0)
    else:
        for i, l in enumerate(lines):
            shots.append({"line": i, "start": t})
            t += estimate(l)
        duration = t + 0.6
    for k, s in enumerate(shots):
        s["end"] = shots[k + 1]["start"] if k + 1 < len(shots) else duration
        s["parts"] = split_caption(cap_text(lines[s["line"]]))
        s["pedges"] = part_edges(s["parts"])
    return {"shots": shots, "duration": round(duration, 3), "fps": FPS}


async def open_page(pw, story, tl):
    try:
        browser = await pw.chromium.launch(channel="chrome")
    except Exception:
        try:
            browser = await pw.chromium.launch(channel="msedge")
        except Exception:
            browser = await pw.chromium.launch()
    page = await browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    await page.goto("file:///" + RENDERER.replace("\\", "/"))
    await page.evaluate("([s,t]) => window.loadProject(s,t)", [story, tl])
    return browser, page


async def shoot(page, t, path=None, jpeg=True):
    await page.evaluate(f"window.renderAt({t:.4f})")
    if path:
        return await page.screenshot(path=path, type="png", clip={"x": 0, "y": 0, "width": W, "height": H})
    return await page.screenshot(type="jpeg", quality=90, clip={"x": 0, "y": 0, "width": W, "height": H})


async def render_segment(pw, story, tl, f0, f1, out):
    browser, page = await open_page(pw, story, tl)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS), out],
                          stdin=subprocess.PIPE)
    page.set_default_timeout(90000)
    for f in range(f0, f1):
        for attempt in range(4):
            try:
                img = await shoot(page, f / FPS)
                break
            except Exception as e:
                if attempt == 3:
                    raise
                print(f"  frame {f}: retry {attempt + 1} ({type(e).__name__})", flush=True)
                try:
                    await browser.close()
                except Exception:
                    pass
                browser, page = await open_page(pw, story, tl)
                page.set_default_timeout(90000)
        ff.stdin.write(img)
        if (f - f0) % 240 == 0:
            print(f"  frames {f}/{f1}", flush=True)
    ff.stdin.close()
    ff.wait()
    await browser.close()


SFX = {
    # low double thump every 0.85 s
    "heartbeat": "aevalsrc='0.9*sin(2*PI*55*t)*(exp(-28*mod(t,0.85))+0.8*exp(-28*mod(t-0.22,0.85))*gte(mod(t,0.85),0.22))':d={d}:s=44100,lowpass=f=160",
    # three wooden knocks
    "knock": "aevalsrc='0.8*sin(2*PI*180*t)*exp(-40*mod(t,0.38))*lt(t,1.1)':d={d}:s=44100,lowpass=f=900",
    # howling wind
    "wind": "anoisesrc=color=pink:amplitude=0.4:d={d}:sample_rate=44100,bandpass=f=500:w=300,tremolo=f=0.3:d=0.8,volume=0.6,afade=t=in:d=0.8",
    # breathy whisper-like hiss
    "whisper": "anoisesrc=color=white:amplitude=0.25:d={d}:sample_rate=44100,bandpass=f=3000:w=1500,tremolo=f=5:d=0.9,volume=0.5,afade=t=in:d=0.4",
    # door creak (falling tone)
    "creak": "aevalsrc='0.35*sin(2*PI*(420-180*t)*t+3*sin(2*PI*31*t))*lt(t,1.4)*(1-t/1.4)':d={d}:s=44100",
}


def audio_filter(story, tl, timings, dur):
    """Voice + low drone + sub hum + stings on lines marked sting:true."""
    inputs, chains, labels = [], [], []
    idx = 0
    if timings:
        inputs += ["-i", timings["voice"]]
        chains.append(f"[{idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.0[v]")
        labels.append("[v]")
        idx += 1
    chains.append(f"anoisesrc=color=brown:amplitude=0.5:duration={dur:.2f}:sample_rate=44100,lowpass=f=240,volume=0.16,"
                  f"aformat=channel_layouts=stereo,afade=t=in:d=2,afade=t=out:st={max(0, dur - 2):.2f}:d=2[dr]")
    chains.append(f"sine=f=52:duration={dur:.2f}:sample_rate=44100,volume=0.05,tremolo=f=0.15:d=0.6,"
                  f"aformat=channel_layouts=stereo[hum]")
    labels += ["[dr]", "[hum]"]
    k = 0
    for s in tl["shots"]:
        sh = story["lines"][s["line"]].get("shot", {})
        if sh.get("sting"):
            ms = int(s["start"] * 1000)
            chains.append(f"aevalsrc='0.9*sin(2*PI*(38+260*exp(-7*t))*t)*exp(-2.6*t)':d=2.2:s=44100,"
                          f"aformat=channel_layouts=stereo,adelay={ms}|{ms}[st{k}]")
            chains.append(f"anoisesrc=color=pink:amplitude=0.35:duration=0.5:sample_rate=44100,highpass=f=900,"
                          f"afade=t=out:d=0.5,aformat=channel_layouts=stereo,adelay={ms}|{ms}[sn{k}]")
            labels += [f"[st{k}]", f"[sn{k}]"]
            k += 1
    # per-line sound effects: "sfx": ["heartbeat", "knock", "wind", "whisper", "creak"]
    for s in tl["shots"]:
        sh = story["lines"][s["line"]].get("shot", {})
        sl = max(0.5, s["end"] - s["start"])
        ms = int(s["start"] * 1000)
        for name in sh.get("sfx", []):
            src = SFX.get(name)
            if not src:
                continue
            chains.append(src.format(d=f"{sl:.2f}") + f",aformat=sample_rates=44100:channel_layouts=stereo,adelay={ms}|{ms}[fx{k}]")
            labels.append(f"[fx{k}]")
            k += 1
    chains.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,alimiter=limit=0.89,"
                  f"atrim=0:{dur:.2f}[aout]")
    return inputs, ";".join(chains)




async def render_sheet(chars, roles, out, pw):
    """One portrait per character (bust, on a fitting background), name + role as the caption."""
    ids = list(chars.keys())
    lines = []
    for cid in ids:
        c = chars[cid]
        ghost = c.get("ghost")
        bg = "well" if ghost else ("room" if c.get("type") in ("oldwoman", "oldman") else "courtyard")
        lines.append({"speaker": cid, "text": roles.get(cid, c.get("role", "")) or " ",
                      "shot": {"bg": bg, "tod": "dark" if ghost else None,
                               "chars": [{"id": cid, "expr": "creepy" if ghost else "neutral", "mute": True}],
                               "fx": ["fog"] if ghost else [], "cam": "static", "noHeader": True}})
    for l in lines:
        if l["shot"]["tod"] is None:
            del l["shot"]["tod"]
    story = {"characters": chars, "lines": lines, "header": False}
    tl = {"shots": [{"line": k, "start": k * 10.0, "end": k * 10.0 + 10, "parts": [lines[k]["text"]]} for k in range(len(lines))],
          "duration": len(lines) * 10.0, "fps": FPS}
    browser, page = await open_page(pw, story, tl)
    tmp = tempfile.mkdtemp(prefix="lok_ch_")
    for k in range(len(lines)):
        await shoot(page, k * 10.0 + 5.0, os.path.join(tmp, f"c{k:03d}.png"))
    await browser.close()
    n = len(lines)
    cols = min(4, n)
    rows = math.ceil(n / cols)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-i", os.path.join(tmp, "c%03d.png"),
                    "-vf", f"scale=360:640,tile={cols}x{rows}:padding=8:color=black", "-frames:v", "1", "-q:v", "2", out], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print("characters:", out)


async def main_async(args):
    if args.library:
        LIBRARY = library_file(args.project)
        if not os.path.exists(LIBRARY):
            sys.exit("Abhi koi saved character nahi hai (projects/_characters.json nahi mila).")
        lib = json.load(open(LIBRARY, encoding="utf-8"))
        chars, roles = {}, {}
        for e in lib.get("characters", []):
            chars[e["key"]] = e["def"]
            roles[e["key"]] = f"{e['key']} · {len(e.get('stories', []))} story"
        from playwright.async_api import async_playwright
        async with async_playwright() as pw:
            await render_sheet(chars, roles, os.path.join(os.path.dirname(LIBRARY), "_characters.jpg"), pw)
        return
    proj = os.path.abspath(args.project)
    story = json.load(open(os.path.join(proj, "story.json"), encoding="utf-8"))
    tpath = os.path.join(proj, "timings.json")
    timings = None
    if not args.storyboard and os.path.exists(tpath):
        timings = json.load(open(tpath, encoding="utf-8"))
    if not (args.storyboard or args.characters or args.preview is not None):
        # RULE: a video is only ever made from the user's voice-over. No voice -> no video.
        if not timings or not os.path.exists(timings.get("voice", "")):
            sys.exit("VOICE NAHI MILI: video sirf user ki voice se banti hai. Pehle voice.mp3 project folder me rakhwao, "
                     "phir: python align.py <project>")
    if args.characters:
        from playwright.async_api import async_playwright
        async with async_playwright() as pw:
            await render_sheet(story["characters"], {}, os.path.join(proj, "characters.jpg"), pw)
        return
    tl = build_timeline(story, timings, args.end_hold)
    json.dump(tl, open(os.path.join(proj, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    from playwright.async_api import async_playwright

    async with async_playwright() as pw:
        if args.storyboard or args.preview is not None:
            browser, page = await open_page(pw, story, tl)
            if args.preview is not None:
                out = os.path.join(proj, "preview.png")
                await shoot(page, args.preview, out)
                print("preview:", out)
            else:
                tmp = tempfile.mkdtemp(prefix="lok_sb_")
                for k, s in enumerate(tl["shots"]):
                    tm = s["start"] + min(1.2, (s["end"] - s["start"]) * 0.6)
                    await shoot(page, tm, os.path.join(tmp, f"s{k:03d}.png"))
                n = len(tl["shots"])
                cols = 6
                rows = math.ceil(n / cols)
                out = os.path.join(proj, "storyboard.jpg")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-i", os.path.join(tmp, "s%03d.png"),
                                "-vf", f"scale=270:480,drawtext=text='%{{frame_num}}':start_number=1:x=10:y=10:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6,tile={cols}x{rows}:padding=6:color=black",
                                "-frames:v", "1", "-q:v", "3", out], check=True)
                shutil.rmtree(tmp, ignore_errors=True)
                print("storyboard:", out)
            await browser.close()
            return

        dur = tl["duration"]
        nframes = int(math.ceil(dur * FPS))
        workers = max(1, min(args.workers, nframes // 120 or 1))
        tmp = tempfile.mkdtemp(prefix="lok_seg_")
        bounds = [round(nframes * k / workers) for k in range(workers + 1)]
        segs = [os.path.join(tmp, f"seg{k}.mp4") for k in range(workers)]
        print(f"Rendering {nframes} frames ({dur:.1f}s) with {workers} workers...")
        await asyncio.gather(*[render_segment(pw, story, tl, bounds[k], bounds[k + 1], segs[k]) for k in range(workers)])

    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        for s in segs:
            f.write(f"file '{s}'\n")
    silent = os.path.join(tmp, "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
    out = os.path.join(proj, args.out)
    ainputs, filt = audio_filter(story, tl, timings, dur)
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", silent] + [x for x in ainputs] + \
          ["-filter_complex", filt.replace("[0:a]", "[1:a]") if timings else filt,
           "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.2f}",
           "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print("DONE:", out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project", nargs="?")
    ap.add_argument("--characters", action="store_true")
    ap.add_argument("--library", action="store_true")
    ap.add_argument("--storyboard", action="store_true")
    ap.add_argument("--preview", type=float, default=None)
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--end-hold", type=float, default=1.2)
    ap.add_argument("--out", default="final_9x16.mp4")
    asyncio.run(main_async(ap.parse_args()))


if __name__ == "__main__":
    main()

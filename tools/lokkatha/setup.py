"""Self-setup for the lokkatha-horror skill: checks everything and installs whatever is missing.

  python setup.py            # check + auto-install missing pieces (first run takes a few minutes)
  python setup.py --check    # only check, install nothing

What it sets up:
  1. Python packages: numpy, faster-whisper, playwright   (pip, into this Python)
  2. ffmpeg + ffprobe                                     (Windows: winget · macOS: brew · Linux: apt)
  3. A browser for rendering: Chrome or Edge if installed, otherwise Playwright's own Chromium
  4. The Whisper "small" speech model (~460 MB, downloaded once, used to sync the voice)
  5. The workspace folder ./projects (history + character library live here)

When everything is ready it writes scripts/.setup_ok and prints READY. Exit code 0 = ready, 1 = not ready.
"""
import importlib, json, os, platform, shutil, subprocess, sys, time

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = os.path.join(HERE, ".setup_ok")
CHECK_ONLY = "--check" in sys.argv
OS = platform.system()  # Windows / Darwin / Linux
problems = []


def say(msg):
    print(msg, flush=True)


def run(cmd, timeout=1800):
    say("    $ " + " ".join(cmd))
    try:
        r = subprocess.run(cmd, timeout=timeout)
        return r.returncode == 0
    except Exception as e:
        say(f"    (fail: {e.__class__.__name__}: {e})")
        return False


# ---------------------------------------------------------------- 0. python
say("== lokkatha-horror setup ==")
say(f"Python {platform.python_version()} · {OS}")
if sys.version_info < (3, 9):
    say("  [MISS] Python 3.9+ chahiye. python.org se naya Python install karo, phir dobara chalao.")
    sys.exit(1)

# ---------------------------------------------------------------- 1. pip packages
PKGS = [("numpy", "numpy"), ("faster_whisper", "faster-whisper"), ("playwright", "playwright")]


def have(mod):
    try:
        importlib.import_module(mod)
        return True
    except Exception:
        return False


missing = [pip for mod, pip in PKGS if not have(mod)]
if not missing:
    say("  [OK]   python packages: numpy, faster-whisper, playwright")
elif CHECK_ONLY:
    problems.append("python packages: " + ", ".join(missing))
    say("  [MISS] python packages: " + ", ".join(missing))
else:
    say("  [..]   installing python packages: " + ", ".join(missing))
    run([sys.executable, "-m", "pip", "install", "--upgrade", "--disable-pip-version-check", *missing])
    importlib.invalidate_caches()
    still = [pip for mod, pip in PKGS if not have(mod)]
    if still:
        problems.append("python packages: " + ", ".join(still))
        say("  [MISS] install nahi hua: " + ", ".join(still))
    else:
        say("  [OK]   python packages installed")


# ---------------------------------------------------------------- 2. ffmpeg
def find_ffmpeg():
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return True
    # winget installs land here; the current shell's PATH may not have them yet
    cands = []
    if OS == "Windows":
        la = os.environ.get("LOCALAPPDATA", "")
        cands.append(os.path.join(la, "Microsoft", "WinGet", "Links"))
        pk = os.path.join(la, "Microsoft", "WinGet", "Packages")
        if os.path.isdir(pk):
            for d in os.listdir(pk):
                if "FFmpeg" in d:
                    for root, _, files in os.walk(os.path.join(pk, d)):
                        if "ffmpeg.exe" in files:
                            cands.append(root)
        cands += [r"C:\ffmpeg\bin", r"C:\Program Files\ffmpeg\bin"]
    else:
        cands += ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"]
    for c in cands:
        exe = "ffmpeg.exe" if OS == "Windows" else "ffmpeg"
        if os.path.isfile(os.path.join(c, exe)):
            os.environ["PATH"] = c + os.pathsep + os.environ["PATH"]
            if shutil.which("ffprobe"):
                return c
    return False


ff = find_ffmpeg()
if ff:
    say("  [OK]   ffmpeg + ffprobe" + (f"  (mila: {ff} — ise PATH me rakho)" if isinstance(ff, str) else ""))
elif CHECK_ONLY:
    problems.append("ffmpeg")
    say("  [MISS] ffmpeg")
else:
    say("  [..]   installing ffmpeg")
    if OS == "Windows" and shutil.which("winget"):
        run(["winget", "install", "-e", "--id", "Gyan.FFmpeg", "--silent",
             "--accept-source-agreements", "--accept-package-agreements"])
    elif OS == "Darwin" and shutil.which("brew"):
        run(["brew", "install", "ffmpeg"])
    elif OS == "Linux" and shutil.which("apt-get"):
        run(["sudo", "apt-get", "install", "-y", "ffmpeg"])
    ff = find_ffmpeg()
    if ff:
        say("  [OK]   ffmpeg installed" + (" — naya terminal / app restart karne par PATH me aa jayega" if isinstance(ff, str) else ""))
    else:
        problems.append("ffmpeg")
        hint = {"Windows": "winget install Gyan.FFmpeg  (ya ffmpeg.org se download karke bin folder PATH me daalo)",
                "Darwin": "brew install ffmpeg", "Linux": "sudo apt install ffmpeg"}.get(OS, "ffmpeg install karo")
        say("  [MISS] ffmpeg install nahi hua  ->  " + hint)

# ---------------------------------------------------------------- 3. browser
browser_ok = False
if have("playwright"):
    def try_launch():
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            for ch in ("chrome", "msedge", None):
                try:
                    b = pw.chromium.launch(channel=ch) if ch else pw.chromium.launch()
                    b.close()
                    return ch or "bundled chromium"
                except Exception:
                    continue
        return None

    name = try_launch()
    if not name and not CHECK_ONLY:
        say("  [..]   installing a browser for rendering (Playwright Chromium)")
        run([sys.executable, "-m", "playwright", "install", "chromium"])
        name = try_launch()
    if name:
        browser_ok = True
        say(f"  [OK]   browser for rendering: {name}")
if not browser_ok:
    problems.append("browser")
    say("  [MISS] browser  ->  Google Chrome install karo, ya: python -m playwright install chromium")

# ---------------------------------------------------------------- 4. whisper model
if have("faster_whisper"):
    from faster_whisper.utils import download_model
    try:
        download_model("small", local_files_only=True)
        say("  [OK]   Whisper 'small' model (voice sync)")
    except Exception:
        if CHECK_ONLY:
            problems.append("whisper model")
            say("  [MISS] Whisper model (pehli baar ~460 MB download hoga)")
        else:
            say("  [..]   downloading Whisper 'small' model (~460 MB, sirf ek baar)...")
            t = time.time()
            try:
                download_model("small")
                say(f"  [OK]   Whisper model ready ({time.time() - t:.0f}s)")
            except Exception as e:
                problems.append("whisper model")
                say(f"  [MISS] model download fail ({e.__class__.__name__}) — internet check karke dobara chalao")

# ---------------------------------------------------------------- 5. devanagari font
if OS == "Windows":
    fonts = os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts")
    if any(os.path.exists(os.path.join(fonts, f)) for f in ("Nirmala.ttc", "Nirmala.ttf", "NirmalaUI.ttf", "mangal.ttf")):
        say("  [OK]   Hindi font (Nirmala UI)")
    else:
        say("  [WARN] Nirmala UI font nahi mila — captions ke liye 'Noto Sans Devanagari' install kar lo")
else:
    say("  [INFO] Hindi captions ke liye 'Noto Sans Devanagari' font installed hona chahiye")

# ---------------------------------------------------------------- 6. workspace
if not CHECK_ONLY:
    from paths import projects_root  # noqa: E402  (same folder)
    root = projects_root()
    os.makedirs(root, exist_ok=True)
    hist = os.path.join(root, "_history.json")
    if not os.path.exists(hist):
        json.dump([], open(hist, "w", encoding="utf-8"))
    say(f"  [OK]   workspace: {root}")

# ---------------------------------------------------------------- result
if problems:
    if os.path.exists(MARK):
        os.remove(MARK)
    say("\nNOT READY — ye baaki hai: " + ", ".join(problems))
    sys.exit(1)
open(MARK, "w").write(time.strftime("%Y-%m-%d %H:%M"))
say("\nREADY — skill poori tarah set hai.")
sys.exit(0)

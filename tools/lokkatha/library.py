"""Character library: keep the characters of finished stories so they can come back in later videos.

  python library.py list                          # table of saved characters
  python library.py save <project_dir>            # store this story's characters (after the video is done)
  python library.py use <project_dir> KEY [KEY..] # copy saved characters into story.json (same face, same clothes)

Library file: <workspace>/projects/_characters.json (see paths.py)
Each entry: {"key": "sunaina", "def": {...character...}, "stories": ["kuan-raat-paani"], "role": "..."}
A story character that came from the library carries "libKey" so the same entry is updated.
"""
import json, os, sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from paths import library_file
LIB = library_file(sys.argv[2] if len(sys.argv) > 2 else None)


def load():
    if os.path.exists(LIB):
        return json.load(open(LIB, encoding="utf-8"))
    return {"characters": []}


def dump(lib):
    os.makedirs(os.path.dirname(LIB), exist_ok=True)
    json.dump(lib, open(LIB, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    lib = load()
    by_key = {e["key"]: e for e in lib["characters"]}
    if cmd == "list":
        if not lib["characters"]:
            print("Library khaali hai.")
        for e in lib["characters"]:
            d = e["def"]
            print(f"{e['key']:<16} {d.get('name',''):<10} {d.get('type',''):<9} ghost={bool(d.get('ghost'))!s:<5} "
                  f"saree={d.get('saree', d.get('turban', '-'))}  stories={', '.join(e.get('stories', []))}")
        return
    proj = os.path.abspath(sys.argv[2])
    sp = os.path.join(proj, "story.json")
    story = json.load(open(sp, encoding="utf-8"))
    slug = story.get("slug", os.path.basename(proj))
    if cmd == "save":
        for cid, d in story["characters"].items():
            key = d.get("libKey") or cid
            base, n = key, 2
            while key in by_key and not d.get("libKey") and slug not in by_key[key].get("stories", []):
                key = f"{base}{n}"; n += 1
            clean = {k: v for k, v in d.items() if k != "libKey"}
            e = by_key.get(key)
            if e:
                e["def"] = clean
                if slug not in e["stories"]:
                    e["stories"].append(slug)
            else:
                e = {"key": key, "def": clean, "stories": [slug]}
                lib["characters"].append(e)
                by_key[key] = e
            d["libKey"] = key
        dump(lib)
        json.dump(story, open(sp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"Saved {len(story['characters'])} characters to library.")
    elif cmd == "use":
        for key in sys.argv[3:]:
            if key not in by_key:
                sys.exit(f"'{key}' library me nahi hai. 'python library.py list' dekho.")
            d = dict(by_key[key]["def"])
            d["libKey"] = key
            story["characters"][key] = d
            print(f"Added {key} ({d.get('name')}) to story.json characters, id = {key}")
        json.dump(story, open(sp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()

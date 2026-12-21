"""Reading & Literacy (BC Grade 2 ELA) sheet generators: pictures + passages + true/false + fill-in + matching + writing."""
import random
import pheicons  # noqa: F401
import ss2icons  # noqa: F401
import mix
from english_generators import take, fit, ARROW
from generators import sec, sheet
from social_generators import PICF, WORDF, pics, words, draw
from read_text import BANK

EX = {1: "cat, hat, mat  " + ARROW + "  the -at family", 2: "Where is my hat?  " + ARROW + "  ends with a question mark", 3: "character, setting, problem, solution",
      4: "dark clouds  " + ARROW + "  it will rain (a prediction)", 5: "title, author, illustrator, heading", 6: "a letter, a recipe, a map, a list",
      7: "buzz, splash, boom  " + ARROW + "  sound words", 8: "Everyone has a story to share.", 9: "who, what, where, when, why, how", 10: "plan, draft, revise, edit"}
INSTR = {1: "Read, think and write. Do each part.", 2: "Read, think and write. Do each part.", 3: "Read, think and write. Do each part.", 4: "Read, think and write. Do each part.",
         5: "Read, think and write. Do each part.", 6: "Read, think and write. Do each part.", 7: "Read, think and write. Do each part.", 8: "Read, think and write. Do each part.",
         9: "Read, think and write. Do each part.", 10: "Read, think and write. Do each part."}
DRAW = {1: ["Draw a picture of two rhyming words.", "Draw a picture of a word family."], 2: ["Draw what happens in a sentence you wrote.", "Draw a happy face and an excited sentence."],
        3: ["Draw the setting of a story you know.", "Draw your favourite character."], 4: ["Draw what you think will happen next in a story.", "Draw the main idea of a book."],
        5: ["Draw a book cover with a title.", "Draw a diagram with labels."], 6: ["Draw a map of your classroom.", "Draw a poster for an event."],
        7: ["Draw a picture for a poem.", "Draw something as soft as a pillow."], 8: ["Draw a story from your family.", "Draw yourself telling a story."],
        9: ["Draw something you wonder about.", "Draw you listening to a friend."], 10: ["Draw a story you will write.", "Draw yourself sharing your writing."]}


def pic_items(rng, bank, n, v, key):
    kind, items = bank["pics"][0], bank["pics"][1]
    chosen = take(items, n, v, key)
    if kind == "pic":
        return "pic", [PICF(rng, q, c, o) for q, c, o in chosen]
    out = []
    for it in chosen:
        icon, correct, decoys = it[0], it[1], it[2]
        q = it[3] if len(it) > 3 else bank["pics"][2]
        out.append(WORDF(rng, icon, correct, [correct] + decoys, q))
    return "word", out


def unit_sheets(u, variant=0):
    bank = BANK[u]
    out = []
    for d in range(1, 6):
        rng = random.Random(u * 100 + d + variant * 1000)
        key = f"r{u}d{d}"
        v = variant
        secs = []
        kind, items = pic_items(rng, bank, 4, v, key + "p")
        pic_sec = (pics if kind == "pic" else words)(items, "Look and read")
        if d == 1:
            secs = [pic_sec] + mix.fill_secs(bank, 5, v, key + "f") + [mix.tf_sec(bank, 4, v, key + "t")]
        elif d == 2:
            secs = mix.read_secs(bank, v, "Read the story") + [mix.tf_sec(bank, 4, v, key + "t"), mix.short_sec(bank, 1, v, key + "s")]
        elif d == 3:
            kind2, items2 = pic_items(rng, bank, 3, 1 - v, key + "q")
            secs = [(pics if kind2 == "pic" else words)(items2, "Look and read"), mix.match_sec(bank, v, v, key + "m")] + mix.fill_secs(bank, 5, 1 - v, key + "f") + [mix.write_sec(bank, v)]
        elif d == 4:
            secs = mix.read_secs(bank, 2 + v, "Read and answer") + [mix.match_sec(bank, 1 - v, v, key + "m"), mix.short_sec(bank, 1, 1 - v, key + "s")]
        else:
            secs = [mix.tf_sec(bank, 3, 1 - v, key + "t")] + mix.fill_secs(bank, 3, v, key + "f") + [mix.short_sec(bank, 1, v, key + "s"), mix.write_sec(bank, 1 - v, "Write"), draw(DRAW[u][v])]
        sh = sheet(u, d, bank["title"], INSTR[u], "Example: " + EX[u], secs)
        out.append(fit(sh))
    return out


def checkup_a():
    rng = random.Random(6555)
    s = []
    for u in (1, 2, 3, 4, 5):
        s.append(mix.tf_sec(BANK[u], 1, 0, f"ck{u}", "True or false?" if u == 1 else ""))
    s += mix.fill_secs(BANK[3], 4, 0, "ckf", "Fill in the blank")
    s += mix.fill_secs(BANK[5], 3, 1, "ckg", "Fill in the blank")
    s.append(mix.match_sec(BANK[2], 0, 0, "ckm"))
    s += mix.read_secs(BANK[3], 0, "Read and answer")
    return sheet(0, "A", "Check-Up: Units 1\u20135", "Show what you know! Do your best on every question.", "Aim for 90% or more before moving on to Unit 6.", s)


def final_test():
    rng = random.Random(6999)
    s = []
    for u in (6, 7, 8, 9, 10):
        s.append(mix.tf_sec(BANK[u], 1, 1, f"ft{u}", "True or false?" if u == 6 else ""))
    s += mix.fill_secs(BANK[10], 4, 0, "ftf", "Fill in the blank")
    s.append(mix.match_sec(BANK[6], 0, 0, "ftm"))
    s += mix.read_secs(BANK[7], 0, "Read the poem and answer")
    s += mix.read_secs(BANK[10], 2, "Read and answer")
    return sheet(0, "F", "Final Test: Units 1\u201310", "You made it! Show everything you have learned.", "Aim for 90% or more. Then it's certificate time!", s)

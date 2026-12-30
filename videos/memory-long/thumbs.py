"""One thumbnail per language: python3 thumbs.py"""
import base64, io, json
from playwright.sync_api import sync_playwright
from PIL import Image
import dub, render as r

TEXT = {"ar": ("اليوم 1", "بعد 15", "سنة"), "de": ("TAG 1", "15 JAHRE", "SPÄTER"), "es": ("DÍA 1", "15 AÑOS", "DESPUÉS"),
        "fil": ("UNANG ARAW", "MAKALIPAS", "15 TAON"), "fr": ("JOUR 1", "15 ANS", "PLUS TARD"), "hi": ("पहला दिन", "15 साल", "बाद"),
        "id": ("HARI 1", "15 TAHUN", "KEMUDIAN"), "it": ("GIORNO 1", "15 ANNI", "DOPO"), "ko": ("1일차", "15년", "후"),
        "pt": ("DIA 1", "15 ANOS", "DEPOIS"), "ro": ("ZIUA 1", "DUPĂ", "15 ANI"), "th": ("วันที่ 1", "15 ปี", "ต่อมา"),
        "tr": ("1. GÜN", "15 YIL", "SONRA"), "vi": ("NGÀY 1", "15 NĂM", "SAU")}

if __name__ == "__main__":
    port = r.serve(None)
    with sync_playwright() as p:
        b, page, errors = r.open_page(p, port)
        for code, words in TEXT.items():
            js = "async t => { await Promise.all(t.map(s => document.fonts.load('900 100px \"Noto Sans Thai\"', s))); thumb2(...t); return thumb2(...t); }"
            data = base64.b64decode(page.evaluate(js, list(words)).split(",")[1])
            Image.open(io.BytesIO(data)).resize((1280, 720), Image.LANCZOS).save(dub.path(code, "thumbnail.jpg"), quality=93)
        assert not errors, errors
    sheet = Image.new("RGB", (1920, 1800), "white")
    for k, code in enumerate(TEXT):
        sheet.paste(Image.open(dub.path(code, "thumbnail.jpg")).resize((640, 360)), ((k % 3) * 640, (k // 3) * 360))
    sheet.save(r.R / "work/thumbs.jpg", quality=85)

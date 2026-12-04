## Video uploads (permanent rule, apply to every finished video; never ask again)
- Deliver the FULL PACKAGE AT ONCE in a single reply, without being asked: the final video file, exactly ONE primary thumbnail (not a set of options), and the paste-ready text written out in the reply so it can be copied. Do not split these across messages.
- The paste-ready text is always BILINGUAL (Hindi | English) in this order and layout (see jupiter-fall/YOUTUBE_UPLOAD_SHEET_HI_EN.md as the model):
  1. Title: Hindi title | English title (+ one emoji) followed by the 5 highest-usage hashtags INSIDE the title itself (for example #Shorts #Space #Science #Jupiter #Facts); the whole title including the hashtags, make it EXACTLY 100 characters when possible (YouTube's hard limit is 100; never above), tuning words to hit it, with the strongest keywords first; count the characters (emoji counts as 2) before delivering and state the count.
  2. Description: Hindi paragraph(s), then English paragraph(s), the honesty note (estimates, schematic, imagined parts), a bilingual like / share / subscribe line, and the sources list.
  3. Hashtags: at least 5, chosen from tags with high usage (for example #Shorts #Space #Science #Facts #Universe #Education #DidYouKnow, plus the topic tag such as #Jupiter and one Hindi tag); put the three best first because YouTube shows only the first three above the title.
  4. Category: the YouTube category to select (usually Science & Technology, or Education), stated explicitly.
  5. Hidden tags: comma-separated, English and Hindi (Devanagari) search terms, under 500 characters.
  6. Pinned comment: Hindi line, then English line, with a question that invites comments and the like / share / subscribe ask.
- Also save the same text as `YOUTUBE_UPLOAD_SHEET_HI_EN.md` in the video's folder and commit it.
- Exception: the English-language solar-system series (planet-drop-series, from the Sun episode on) gets an ENGLISH-ONLY upload package (same six parts and the exact-100-character title rule), saved as `YOUTUBE_UPLOAD_SHEET_EN.md`.

## Cartoon series endings (permanent rules, apply automatically; never ask again)
- Every episode: finish the educational explanation, then a memorable final joke or funny reaction, then the standard animated end card.
- The end card is appended automatically by `crayon-cartoon-series/tools/make_episode.py` (templates/end_card.json + tools/end_card.py): final ~6 s, mustard background,
  Guy / Friend / Banker, big animated LIKE, SHARE, SUBSCRIBE (+ bell) and "FOR MORE FUN EXPLANATIONS!", narrator invites viewers to like, share and subscribe.
- Same layout, colours, characters and animation style in every episode. Never a generic YouTube end-screen template or a static image.
- Do not show or promise a next-episode title in the video or its upload text. An optional teaser is allowed only in the episode body and must never replace the end card.
- Keep all text inside the YouTube Shorts safe areas. Do not rebuild approved scenes unnecessarily; re-render only what changed.

## Cartoon series audio and pacing (permanent rules, apply from the next video onward; never ask again)
- Speech must be clear and easy to follow: keep the voices at NATURAL speed 1.0 (slowing the model down sounded sloppy; do not stretch them, assets/characters/voices.json) and get the slow, easy pace from longer pauses:
  minimum 0.5 s inside a sentence and 1.0 s after a sentence. Never speed the voices up to make a video shorter, and never cut facts or script content to save time: keep ALL the researched information. The video simply runs as long as the content needs
  (YouTube Shorts allow up to 3 minutes; stay at or under 180 s, and tell the user the runtime in the delivery message).
- Background music must never mask speech: it is mixed at a lower level and ducked hard under every voice (assets/audio/mix_config.json), sound effects are ducked under the voice too.
- tools/qc.py checks the speech pace (limit 175 words per minute while speaking) and that the voice is at least 18 dB above the music while speaking; fix and re-mix if it warns.
- If a script is long, keep it and still keep a new visual development at least every 8 s; split into two parts only if it would exceed 180 s, and ask first in that case.
- Episodes 1 and 2 were rendered before these rules and keep their original faster pacing unless the user asks for a re-render.

## On-screen source credits and language (permanent rules, apply to every video; never ask again)
- NO source text on screen, ever (not in a corner, not small): sources go only into the upload description and research notes. `note_text()` in scene files is a no-op.
- The Hindi voice must sound natural: use Indic Parler-TTS (see `tools/engine/hindi_tts.py`); Piper hi_IN was rejected by the user as not good.
- Reply to the user in the language they wrote their request in. When a video is requested in Hindi, everything on screen (headline, labels, captions, source credit, end card) is Devanagari, the narration is spoken Hindi, and the upload sheet is in Hindi. Hindi tools: `tools/engine/hindi_tts.py` (Piper hi_IN voices), set `"lang": "hi"` in episode.json.
- A standalone video (no episode number) uses `videos/<slug>/` and `"slug"` in episode.json; a requested exact runtime (e.g. 60.000 s) is hit by tuning the last scene's `min`.

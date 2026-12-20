import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from script_leg2 import S
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
stops = [l.strip().split("|") for l in open(os.path.join(os.path.dirname(__file__), "stops2.txt")) if l.strip()]
def ts(s):
    s = int(float(s)); return f"{s//60}:{s%60:02d}"
names = {"edge":"Where leg 1 ended: the edge","unseen":"The unseen universe","wider":"What if it is 100 times wider? (marker)","multiverse":"The multiverse idea (unproven)","dawn":"Rewind: cosmic dawn","firstlight":"First light, 380,000 years","nucleo":"The first three minutes","inflation":"Cosmic inflation","beginning":"The beginning: what we don't know","outro":"What next?"}
ch = "\n".join(f"{ts(s[2])} {names[s[0]]}" for s in stops)
title = "What Lies Beyond the Edge of the Universe? (Leg 2)"
open(f"{out}/title.txt", "w").write(title + "\n")
open(f"{out}/description.txt", "w").write(f"""Leg 2 of our real-time journey. We keep flying past the edge of the observable universe at Voyager 1's real speed (17 km/s), then turn the clock around and rewind to cosmic dawn, the first light, the first three minutes, inflation and the beginning. Every screen shows real travel time in days, years and light years, and we clearly mark what is measured, what is a model and what is only an idea.

Honest note: the visuals are original computer-made animation (a 3D C++ renderer), not photographs. The 100-times-wider scene is an illustrative marker, and the multiverse and inflation parts are theories, not proven facts.

CHAPTERS
{ch}

Watch leg 1 first (A Real-Time Journey to the Edge of the Universe), then comment where we should go next.
Subscribe to Zapzapper for hidden engineering and what-if explainers.

#Universe #BigBang #Cosmology #SpaceJourney #Zapzapper
""")
open(f"{out}/tags.txt", "w").write("beyond the observable universe, what is outside the universe, big bang explained, cosmic inflation, multiverse explained, cosmic microwave background, universe journey, Voyager 1 speed, edge of the universe, Zapzapper\n")
open(f"{out}/hashtags.txt", "w").write("#Universe #BigBang #Cosmology #SpaceJourney #Zapzapper\n")
open(f"{out}/script.txt", "w").write("\n".join(f"[{a}] {b}" for a, b in S) + "\n")
open(f"{out}/credits.txt", "w").write("All visuals: original procedural 3D animation, custom C++ software renderer (no external footage or images).\nVoice: Kokoro TTS (open model, Apache-2.0). Sound effects: synthesised in numpy. Cosmology figures: standard published values (see facts_to_double_check.txt).\nChannel logo end frame: Zapzapper.\n")
open(f"{out}/facts_to_double_check.txt", "w").write("""Check each against a primary source (NASA/ESA/Planck/JWST papers) before upload:
1. Observable universe radius ~46.5 billion light years; age ~13.8 billion years.
2. Travel times use an idealised straight line at 17 km/s, ignoring expansion; 46.5 Gly = ~820 trillion years at 17 km/s.
3. 'The unseen universe' leg ends at 100 Gly: illustrative, not a measured size (the true size is unknown, possibly infinite).
4. '100 times wider' (4.65 trillion ly) is an ILLUSTRATIVE MARKER, not a measurement. The '250x' claim was deliberately NOT used.
5. Multiverse: no evidence, currently untestable. Screens say UNKNOWN on purpose.
6. Cosmic dawn ~200 million years after Big Bang, ~57 K (model value, approximate); JWST galaxies seen ~300 million years after.
7. CMB: released ~380,000 years after the Big Bang at ~3,000 K; today 2.725 K.
8. Nucleosynthesis: ~3 minutes, ~1 billion K, helium ~25% by mass, trace lithium.
9. Inflation: ~1e-33 s, stretch of at least ~1e26 (model dependent), well-motivated but NOT proven; temperature 1e27 K is model-dependent.
10. Big Bang is not an explosion in space; physics breaks down near the Planck time (~5.4e-44 s). What came before is unknown.
11. Voyager 1 speed ~17 km/s (relative to the Sun).
Limits: no independent review by the required external reviewer was available; rendering is idealised.
""")

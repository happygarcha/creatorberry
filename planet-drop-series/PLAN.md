# "Dropped into every planet" series: plan and research (no videos made yet)

**Language decision (user): every solar-system episode from the Sun onwards is in English** (English narration, English captions and on-screen labels, English upload package). Hindi did not work for this series. The Jupiter episode stays Hindi/Hinglish. Nothing is produced until the user says "start".

Format (same as the Jupiter episode, "जुपिटर में गिरे तो?"): 9:16 Short, Hinglish narration (common English words like temperature, pressure, depth, layer), dark glowing 3D style, layer-by-layer HUD with only sourced numbers, on-screen "estimate" labels where values are model-dependent, LIKE / SHARE / SUBSCRIBE end card, full upload package (title, description with sources, hashtags, hidden tags, pinned comment, one thumbnail). Runtime up to 180 s. "More informative" = 9 to 10 beats of facts per video instead of 8, each beat carrying one measured number plus one "what would you feel / see" line, and one mission-data beat ("what we actually measured").

## Episode list (order: from the middle of the solar system outwards)
| # | Video | Hook | Journey to the core |
|---|---|---|---|
| 1 | **Sun** | You can't land: where does "falling in" even end? | photosphere → chromosphere/corona (hotter than the surface) → convection zone → radiative zone → core |
| 2 | **Mercury** | Closest planet, yet one of the coldest nights | scorched day side / frozen night side → crust → mantle → liquid outer core → solid inner core |
| 3 | **Venus** | The hottest planet: even the lander lasted ~2 h | sulfuric-acid clouds → Earth-like layer at ~50-65 km → crushing surface → shaft through crust/mantle → core (unknown) |
| 4 | **Earth** | The planet we know: what is really under your feet | crust → mantle → liquid outer core → solid inner core |
| 5 | **Mars** | Smallest drop, lightest gravity, a surprise inside | thin air → crust → mantle → big liquid core (InSight) → possible solid inner core |
| 6 | **Jupiter** | DONE (jupiter-fall/) | already published |
| 7 | **Saturn** | The planet that would float: but not if you fall | cloud tops → hydrogen/helium → "helium rain" → fuzzy dilute core (ring seismology) |
| 8 | **Uranus** | Tilted on its side, only one flyby ever | cold cloud tops → "icy" water-rich mantle (superionic water?) → core |
| 9 | **Neptune** | Fastest winds in the solar system | methane clouds → winds ~2,000 km/h → icy mantle → core |
| bonus | Moon, Pluto (dwarf planet), asteroid belt | optional, only if the series does well | |

Run one at a time, only when the user says "continue with <episode>".

## Verified numbers (NASA NSSDC planetary fact sheets, fetched today)
| Body | Escape velocity (the speed a falling object arrives with, roughly) | Surface/1-bar conditions | Radius (km) |
|---|---|---|---|
| Sun | 617.6 km/s | photosphere 5,772 K effective (4,400 K top, 6,600 K bottom); chromosphere top ~30,000 K; centre 1.571e7 K and 2.477e11 bar | 695,700 |
| Mercury | 4.3 km/s | pressure <~5e-15 bar; mean 167 °C (day side 590-725 K) | 2,440 |
| Venus | 10.36 km/s | 92 bar, 464 °C (737 K), almost no day/night difference | 6,051.8 |
| Moon (bonus) | 2.38 km/s | | 1,738 |
| Mars | 5.03 km/s | 6.36 mbar, mean about -59 °C (-89 to -31 °C at Viking 1); core radius 1,830 km | 3,396 |
| Saturn | 35.5 km/s | 1 bar: 134 K (-139 °C); 274 moons | 60,268 |
| Uranus | 21.3 km/s | 1 bar: 76 K (-197 °C); 28 moons | 25,559 |
| Neptune | 23.5 km/s | 1 bar: 72 K (-201 °C); 16 moons | 24,764 |
| Pluto (bonus) | 1.21 km/s | | 1,188 |
(Earth's own row was not fetched; verify the 11.19 km/s value when we do episode 4.)

## Interior facts found (with confidence)
- **Sun:** layer order core → radiative zone → convection zone → photosphere (NASA). Radiative zone about 25% to ~70% of the radius (older NASA page: 25-71%); about 2 million °C at the base of the convection zone (NASA). Core temperature and pressure from the NASA NSSDC sheet above. TO VERIFY: the exact core fusion figure for the script (about 4,260 million kg of mass converted per second is on the NSSDC sheet).
- **Mercury:** liquid outer core from radar libration measurements (Earth-based); a 2019 NASA Goddard study of MESSENGER spin and gravity data estimates a solid inner core about 2,000 km wide inside a core nearly 4,000 km wide. Two NASA pages differ on "85% of the radius" versus "85% of the volume", so the script should use the 2019 Goddard figures only.
- **Venus:** surface 92 bar and 464 °C (NSSDC). Sulfuric-acid clouds, roughly 45-70 km altitude (sources vary, some say up to ~80 km at the top). Pressure and temperature around 50-65 km are close to Earth's. Lander lifetimes: sources conflict (about 23 minutes for Venera 7 in 1970; later landers just over 2 hours; a 2025 review says none lasted more than 2 hours). Script must say "up to about two hours". The interior of Venus is largely unmeasured (no seismometer has ever worked there): the core must be framed as a model, not data.
- **Earth:** four layers: crust, mantle, liquid outer core, solid inner core (USGS). Inner core boundary about 5,150 km deep, inner core radius about 1,221 km (Wikipedia/Space.com). Inner core temperature about 5,200 °C to 5,700 K (estimates up to 7,000 °C); pressure 330-360 GPa (about 3.6 million atmospheres). The USGS page itself did not give these exact numbers, so cross-check against a USGS or NASA page before scripting. TO VERIFY: the deepest drilling (Kola Superdeep Borehole, about 12 km) to show how little humans have dug.
- **Mars:** NASA InSight: liquid core radius 1,830 +/- 40 km, mantle extends 1,560 km below the surface. A later study prefers a slightly smaller core (1,780-1,810 km). A 2025 analysis reports a solid inner core of about 613 +/- 67 km, still a recent single result: say "a 2025 study suggests". Crust thickness was not found; get it from the NASA InSight page before scripting.
- **Saturn:** Cassini Grand Finale and ring seismology (Mankovich and Fuller): the core is "fuzzy" (dilute), extending to about 0.6 of Saturn's radius, central density about 6 g/cm3. "Helium rain" is a model, and the details are uncertain (the 2023 review by Fortney et al. says so). Diamond rain is NOT a Saturn fact; do not use it. TO VERIFY: the hexagon at the north pole and the wind speed from NASA's Saturn page.
- **Uranus:** the only visit was Voyager 2 (1986). Voyager showed a disorganised magnetic field, not a clean dipole. Ideas about the interior: superionic water, or a 2024 UC Berkeley model (Militzer) with separate non-mixing layers. These are models, to be labelled as estimates. "Diamond rain" is a hypothesis from lab experiments, say so if used.
- **Neptune:** only visited by Voyager 2 (1989). NASA says winds above 2,000 km/h (1,200 mph); Britannica gives a peak of about 2,520 km/h, so say "about 2,000 km/h or more". Interior structure is uncertain: Britannica says heavier materials are probably mixed through the fluid interior, other sources say layers of conductive ice. Label as models.

## Production notes
- Keep the Jupiter pipeline (voice generation with retries, timeline, glow renderer, segmented render, mix, mux, cover, upload sheet). Per episode: new palette stops, new layer table, new camera path, new HUD table. Estimated cost per episode: about 45 minutes of render plus voice.
- Rocky planets (Mercury, Venus, Earth, Mars): you can't "fall", so the hook is a drop to the surface and then an imagined shaft to the centre, labelled imaginary. Humans have never dug past about 12 km on Earth (verify).
- Sun: the script must be honest that the Sun has no surface to land on, so the "drop" ends in the photosphere; the rest is a "what if you were somehow protected" journey, labelled imagined.
- Every episode gets a FACTS.md (statement, status VERIFIED/ESTIMATE/SCHEMATIC, source) before any script is recorded, like Jupiter.
- Per-episode length budget: about 520 words at the current voice speed (the Jupiter script ran 180 s with about 480 words).

## Sources used (search/fetch results)
- NASA NSSDC planetary fact sheets (Sun, Mercury, Venus, Moon, Mars, Saturn, Uranus, Neptune, Pluto): https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- NASA Sun layers pages (solarscience.msfc.nasa.gov, science.nasa.gov "Layers of the Sun")
- NASA Goddard 2019 Mercury inner core; NASA MESSENGER core/landscape page
- Venus atmosphere reviews (Springer Space Science Reviews 2018 and 2025); IEEE Venera summary
- USGS "Inside the Earth"; Wikipedia inner core summary (pressure/temperature, to be cross-checked)
- NASA InSight "reveals the deep interior of Mars"; Science 2021 (Stahler et al.)
- Mankovich and Fuller 2021 (Saturn ring seismology); Fortney et al. 2023 "Saturn's Interior After the Cassini Grand Finale"
- UC Berkeley 2024 (Militzer) ice giant layers; Argonne APS superionic ice highlight
- NASA Neptune facts page; Britannica Neptune data

## Sun research notes added (NASA Science "Sun facts" page, fetched today)
- Sun = 99.8% of the solar system's mass; more than 330,000 Earths of mass; 1.3 million Earths would fit inside; about 150 million km from Earth.
- Core: about 15 million °C (27 million °F), hot enough for fusion. Radiative zone: light takes about 170,000 years to get from the core to the top of the convection zone (NASA). Convection zone: below 2 million °C, big bubbles of hot plasma rise. Photosphere (the "surface"): about 5,500 °C; the Sun has no solid surface, it is a ball of plasma. Above it: chromosphere, transition zone, corona; the corona is hotter than the layers below it, an unsolved puzzle (NASA).
- Parker Solar Probe: first spacecraft to fly through the corona (2021); about 700,000 km/h (430,000 mph) at closest approach (NASA).
- NSSDC numbers: escape speed 617.6 km/s; central temperature 1.571e7 K; central pressure 2.477e11 bar; effective temperature 5,772 K.

---
# Series 2 (added on request): "What if you kept travelling from Earth, all the way to the edge of what humanity knows"
Plan only; nothing produced. Assumed English like the solar-system series (tell me if you want Hindi). Same engine, same dark glowing 3D style, same full upload package. Each video is one leg of one continuous journey, with a distance gauge on screen (log scale) and the travel time at a stated speed (for example light speed, and Voyager 1's speed for contrast), so every episode is informative and the series feels like one trip.

| # | Leg | What the viewer sees | Key numbers to verify before scripting (all marked TO VERIFY) |
|---|---|---|---|
| 1 | Earth to the Moon and Earth orbit | satellites, ISS, the Moon, Earth shrinking | Moon distance about 384,400 km (NSSDC fact sheet), light time about 1.3 s |
| 2 | Inner solar system to the Sun | the planets we already covered, passing Mars orbit and the asteroid belt | 1 AU, light time about 8 min 20 s from the Sun (NASA) |
| 3 | The outer solar system to the Kuiper belt and Pluto | Neptune, Kuiper belt, New Horizons | Pluto distance range, New Horizons flyby 2015 |
| 4 | The edge of the Sun's reach: heliopause, then the Oort cloud | Voyager 1 and 2 as the only objects that crossed | Voyager 1 distance now, heliopause crossing dates (2012, 2018), Oort cloud estimated 2,000-100,000 AU (a hypothesis, no direct observation) |
| 5 | The nearest stars | Proxima and Alpha Centauri, exoplanet Proxima b | 4.24 light-years, travel time at Voyager speed (tens of thousands of years) |
| 6 | The Milky Way | spiral arms, our place in the Orion arm, the central black hole Sagittarius A* | galaxy diameter about 100,000 light-years, Sgr A* mass about 4 million Suns (EHT image 2022) |
| 7 | The Local Group and Andromeda | Andromeda galaxy, the future collision | about 2.5 million light-years, merger in billions of years |
| 8 | Galaxy clusters and superclusters | Virgo cluster, Laniakea | sizes from the 2014 Laniakea paper, label as a map definition |
| 9 | The cosmic web | filaments and voids | void and filament scales (to verify) |
| 10 | The edge of what we can see: the observable universe and the cosmic microwave background | the oldest light | about 13.8 billion years old, observable radius about 46 billion light-years (explain why it is larger than 13.8), CMB at 2.7 K (NASA/ESA Planck) |

Honesty rules for this series: "keep travelling" is imaginary, label speeds and travel times as calculations; say clearly what is measured (nearby stars, our galaxy, the CMB), what is mapped (large structure) and what is hypothesis (Oort cloud, anything beyond the observable universe). The edge of the observable universe is not the edge of the universe.

Order of production: tell me which series to start with; the planet series starts at the Sun, this one starts at Earth.

## Series 2 visual direction (user decision): the cockpit
- Language: English (confirmed).
- The viewer sits inside a spaceship cockpit, the travelling vessel for the whole series. The cockpit has NO roof: a dashboard, seats, side consoles and a floor in the foreground, and the whole sky above and around it open, so the outside (planets, stars, galaxies) is seen clearly overhead and ahead.
- Screens in the cockpit carry the information: a main distance gauge (log scale), speed and travel-time readout, a map screen showing our position, and a "target" screen for each leg (name, distance, key measured numbers, labelled as measured / mapped / hypothesis). Numbers only from the sourced list; no source text on screen.
- Build: a fixed 3D cockpit model in the foreground (dark glowing style, emissive screen panels rendered as canvas textures), with the outside world rendered behind and above it; the camera has a slight sway and a small "engine rumble" shake. Reuse the Jupiter engine (glow shaders, particles, bloom), add a cockpit mesh and screen textures.
- Each episode keeps the cockpit identical (same layout, same colours) so the series is recognisable; only the outside view and the screen contents change. A pilot silhouette or hands on the controls are optional (decide when production starts).
- The same cockpit could also be reused as an intro frame for the planet series if you want, but that is not planned unless you ask.

## Decision (user): Series 2 uses the roofless cockpit WITH a scale-zoom screen (option 1)
- The centre screen is the zoom instrument, in the grammar of the library's Microscope style (itself a nod to Powers of Ten): a scale bar that shortens and jumps in a 1-2-5 sequence, a rolling "field of view" readout (how wide the window outside is, in km / AU / light-years), and the current distance. The numbers are computed from the leg's distance (scale = distance), and the screen says "calculated".
- Outside the open cockpit, the view pulls back a notch on each jump; focus gives a short "breath" (slight blur) when the scale changes, and a quick focal sweep when we arrive at a leg's target.
- Ten legs stay as planned (Earth/Moon, inner solar system, outer solar system, heliopause/Oort, nearest stars, Milky Way, Local Group, clusters, cosmic web, observable universe). Every leg ends with the scale bar at its new magnitude, so the series reads as one continuous zoom-out.
- Facts file per leg (claim, source, status measured / mapped / hypothesis) before scripting, same as the planet series. Nothing is produced until the user says "start".

---
name: watercolor-map
description: Use to make a painted watercolor world-map video from two places (e.g. Bengaluru -> California): pin drop, plane on the real great-circle route, destination washes in with colour.
---

# /watercolor-map
Remotion watercolor route video. Input: two places, e.g. "Bengaluru -> California".

## Method
1. Set up Remotion: `npx create-video@latest` (blank TS) then `npm i d3-geo topojson-client world-atlas`. Check `node -v` and ffmpeg first.
2. Fit a projection (`geoNaturalEarth1`/`geoMercator().fitExtent`) around the route; paint every country (`world-atlas/countries-110m.json` via topojson-client) as an uneven watercolor wash: SVG `feTurbulence` + `feDisplacementMap` + edge-pooling (darker stroke blurred along borders), paper grain on top.
3. Route: `d3.geoInterpolate(a, b)` for the real great circle; fly a small plane along it turned to its heading, with a dashed red trail.
4. Camera: start close on the first city, zoom out to follow the plane, then zoom into the destination.
5. Handwritten labels for both places, a running km counter (`d3.geoDistance * 6371`), end title card.

## Rules
- Animate ONLY with `useCurrentFrame()` and `interpolate()`; never CSS animations/transitions.
- Real map data (world-atlas) and the real great-circle route; never a hand-drawn line.
- Show 5 stills across the video (`npx remotion still`) before the full render; ask before overwriting files.
- Render 1920x1080 at 30 fps (`npx remotion render`); a 1080x1920 version only if asked.

# Video-editing skills

101 skills, one folder each (`.claude/skills/<name>/SKILL.md`). Run one with `/<name>` and the inputs it lists.
Each skill carries its own `scripts/` copy of the helpers it uses. Sources live in `_shared/`; after editing them run `bash .claude/skills/_shared/sync_helpers.sh`.

| Helper | Does |
|---|---|
| `render_frames.js` | Headless-Chrome frame-by-frame render of a page exposing `window.renderFrame(t)`, piped to ffmpeg (video + audio, or `--stills`) |
| `align_words.py` | Forced word alignment, torchaudio MMS_FA (`pip install torch torchaudio uroman`) |
| `beats.py` | Beats / kicks / onsets (`pip install librosa`) |
| `transcribe.py` | Word-level whisper transcript (`pip install faster-whisper`) |
| `make_stills.sh` | Contact sheet from a video |
| `whatsapp_copy.sh` | 720p copy under 20 MB |
| `roblox-town/scripts/clean_voice.py` | Shorten pauses, <= 8% speed-up, -16 LUFS |

Machine needs: ffmpeg, Node (Playwright + Chromium), Python 3. Demucs / MediaPipe / rembg / Blender / Remotion are installed by the skills that need them.

## Environment
`bash .claude/skills/_shared/setup.sh` rebuilds everything in a fresh container (ffmpeg, Blender + xvfb, torch/torchaudio, whisper large-v3, demucs, rembg, MediaPipe models, India boundary data, 30 Google Font families). The container is ephemeral, so run it at the start of a new session. Blender needs `xvfb-run -a blender -b ...`. Rockwell/Optima are proprietary: Roboto Slab / Marcellus stand in. Remotion and three.js are installed per project with npm.

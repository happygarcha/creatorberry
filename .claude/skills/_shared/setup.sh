#!/usr/bin/env bash
# One-shot environment setup for all video skills (Linux, root). Safe to re-run. Usage: bash .claude/skills/_shared/setup.sh
set -u; H="$(cd "$(dirname "$0")" && pwd)"
apt-get update -qq; apt-get install -y -qq ffmpeg blender xvfb libegl1 libgl1 libgl1-mesa-dri libglx-mesa0 libgles2 libxi6 libxrender1 libxkbcommon0 libsm6 fontconfig
pip install -q torch torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install -q uroman librosa faster-whisper demucs mediapipe "rembg[cpu]" opencv-python-headless pillow yt-dlp soundfile
python3 "$H/install_fonts.py"
mkdir -p "$H/assets"; cd "$H/assets"
B=https://storage.googleapis.com/mediapipe-models
[ -f selfie_multiclass_256x256.tflite ] || curl -sLO $B/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite
[ -f face_landmarker.task ] || curl -sLO $B/face_landmarker/face_landmarker/float16/latest/face_landmarker.task
[ -f pose_landmarker_full.task ] || curl -sLO $B/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task
[ -f ne_10m_admin_0_countries_ind.geojson ] || curl -sLO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_ind.geojson
python3 - <<'PY'
from faster_whisper import WhisperModel; WhisperModel('large-v3',compute_type='int8')
from rembg import new_session
[new_session(m) for m in ('u2net','u2net_human_seg','isnet-anime')]
from demucs.pretrained import get_model; get_model('htdemucs')
import torchaudio; torchaudio.pipelines.MMS_FA.get_model()
PY
echo "per-project (npm): three | remotion @remotion/cli react react-dom d3-geo topojson-client world-atlas  -> then: npx remotion browser ensure"

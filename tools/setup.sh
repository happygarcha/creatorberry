#!/usr/bin/env bash
# Keyless voice + edit environment. Usage: bash tools/setup.sh   (creates .venv, downloads Kokoro ONNX model)
set -e
python3 -m venv .venv && . .venv/bin/activate
pip install -q kokoro-onnx soundfile numpy pillow
mkdir -p models && cd models
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f kokoro-v1.0.onnx ] || curl -sL -O $B/kokoro-v1.0.onnx
[ -f voices-v1.0.bin ] || curl -sL -O $B/voices-v1.0.bin
echo "ok: need ffmpeg on PATH. Footage: tools/footage.py (Wikimedia Commons, no key)."

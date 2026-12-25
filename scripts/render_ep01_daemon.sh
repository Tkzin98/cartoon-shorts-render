#!/usr/bin/env bash
set -euo pipefail
cd /home/antigravity/cartoon-shorts

export TMPDIR=/home/antigravity/remotion-tmp
export TEMP=/home/antigravity/remotion-tmp
export TMP=/home/antigravity/remotion-tmp
export REMOTION_GL=swangle
mkdir -p "$TMPDIR" out/ep01/parts

BUNDLE_DIR="/home/antigravity/cartoon-shorts/out/ep01/bundle"
if [ ! -f "$BUNDLE_DIR/index.html" ]; then
  echo "[BUNDLE] Bundling src/index.ts once..."
  npx remotion bundle src/index.ts --out-dir="$BUNDLE_DIR"
fi

# 10 resumable Full HD chunks (~171 frames each, total 0..1709 = 1710 frames)
CHUNKS=(
  "0-170"
  "171-341"
  "342-512"
  "513-683"
  "684-854"
  "855-1025"
  "1026-1196"
  "1197-1367"
  "1368-1538"
  "1539-1709"
)

rm -f out/ep01/parts/concat.txt
for range in "${CHUNKS[@]}"; do
  part="out/ep01/parts/part_${range}.mp4"
  if [ -s "$part" ]; then
    echo "[SKIP] $part already rendered."
  else
    echo "[RENDER] Chunk $range (1080x1920, 30fps, CRF 17)..."
    npx remotion render "$BUNDLE_DIR" Ep01Short "$part" \
      --frames="$range" \
      --codec=h264 \
      --crf=17 \
      --image-format=jpeg \
      --jpeg-quality=92 \
      --gl=swangle \
      --concurrency=3 \
      --timeout=180000
    echo "[DONE] $part"
  fi
  echo "file '/home/antigravity/cartoon-shorts/$part'" >> out/ep01/parts/concat.txt
done

echo "[CONCAT + MUX] Joining 10 Full HD chunks and muxing studio audio..."
ffmpeg -y -f concat -safe 0 -i out/ep01/parts/concat.txt \
  -i ep01/audio/mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest \
  out/ep01/ep01_a_chave_no_quintal.mp4

ART_DIR="/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/fa35b399-d135-4eb4-a3ec-64789e8c2bbb"
cp -f out/ep01/ep01_a_chave_no_quintal.mp4 "$ART_DIR/ep01_a_chave_no_quintal.mp4"

python3 - << 'PY'
import subprocess
from PIL import Image, ImageDraw
times = [5.3, 10.6, 13.7, 24.8, 35.3, 38.5, 43.1, 54.7]
imgs = []
for i, ts in enumerate(times):
    p = f"out/ep01/qa_{i}.jpg"
    subprocess.run(["ffmpeg", "-y", "-ss", str(ts), "-i", "out/ep01/ep01_a_chave_no_quintal.mp4", "-frames:v", "1", "-q:v", "3", p], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    im = Image.open(p).resize((360, 640), Image.LANCZOS)
    imgs.append((im, ts))
sheet = Image.new("RGB", (360 * 4, 640 * 2), (20, 18, 28))
draw = ImageDraw.Draw(sheet)
for idx, (im, ts) in enumerate(imgs):
    x, y = (idx % 4) * 360, (idx // 4) * 640
    sheet.paste(im, (x, y))
    draw.rectangle([x + 10, y + 10, x + 115, y + 40], fill=(20, 18, 28))
    draw.text((x + 18, y + 18), f"t={ts:.1f}s", fill=(255, 220, 110))
sheet.save("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/fa35b399-d135-4eb4-a3ec-64789e8c2bbb/ep01_final_sheet.jpg", quality=88)
print("Saved ep01_final_sheet.jpg")
PY

echo "[UPLOAD] Uploading ep01_a_chave_no_quintal.mp4 to Google Drive..."
for attempt in 1 2 3 4 5; do
  if gdrive mutate upload out/ep01/ep01_a_chave_no_quintal.mp4 --parent 19g1_bof46M5Z9lRqzQGlUKY6W_TrktR0; then
    echo "UPLOAD_SUCCESS"
    break
  else
    echo "Upload attempt $attempt failed, retrying in 15s..."
    sleep 15
  fi
done

rm -rf /home/antigravity/remotion-tmp/remotion-webpack-bundle-* /home/antigravity/remotion-tmp/puppeteer_dev_chrome_profile-* 2>/dev/null || true
echo "ALL_DONE"

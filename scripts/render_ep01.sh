#!/usr/bin/env bash
set -euo pipefail
cd /home/antigravity/cartoon-shorts

export TMPDIR=/home/antigravity/remotion-tmp
export TEMP=/home/antigravity/remotion-tmp
export TMP=/home/antigravity/remotion-tmp
export REMOTION_GL=swangle
mkdir -p "$TMPDIR" out/ep01

echo "[1/4] Rendering Ep01Short (1710 frames @ 1080x1920, 30fps, swangle, JPEG 92%)..."
npx remotion render src/index.ts Ep01Short out/ep01/video_silent.mp4 \
  --codec h264 \
  --crf 17 \
  --image-format jpeg \
  --jpeg-quality 92 \
  --gl swangle \
  --concurrency 3 \
  --timeout 180000

echo "[2/4] Muxing studio audio mix (ep01/audio/mix.wav)..."
ffmpeg -y -i out/ep01/video_silent.mp4 -i ep01/audio/mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest \
  out/ep01/ep01_a_chave_no_quintal.mp4

echo "[3/4] Copying to artifacts & generating final QA sheet..."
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

echo "[4/4] Uploading final MP4 to Google Drive..."
for attempt in 1 2 3 4; do
  if gdrive mutate upload out/ep01/ep01_a_chave_no_quintal.mp4 --parent 19g1_bof46M5Z9lRqzQGlUKY6W_TrktR0; then
    echo "UPLOAD_SUCCESS"
    break
  else
    echo "Upload attempt $attempt failed, retrying in 15s..."
    sleep 15
  fi
done

# Clean remotion temp bundle folders created during render
rm -rf /home/antigravity/remotion-tmp/remotion-webpack-bundle-* /home/antigravity/remotion-tmp/puppeteer_dev_chrome_profile-* 2>/dev/null || true
echo "ALL_DONE"

# cartoon-shorts (Remotion project for the `cartoon-3d-short` skill)

Layout (as SKILL.md expects):
- `src/videos/bridge/` – the bridge short template (composition `BridgeShort`, 1080x1920, 30 fps), registered in `src/Root.tsx`
- `public/bridge/kenney/` – Kenney CC0 GLBs (Nature Kit + Fantasy Town Kit, from the github.com/shorepine/kenney mirror)
- `scripts/` – stills, side-by-side sheets, merge, QA helpers
- `audio/` – synthesized SFX / music / mix (python: numpy, scipy)
- `voice/` – put `voice.wav` + `words.json` here (`faster-whisper` is installed for word timings)

This VM has no GPU, so use software WebGL (`REMOTION_GL=swangle`):

```bash
# look-check stills (~30 s each)
REMOTION_TMP=~/remotion-tmp REMOTION_GL=swangle node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5
# final 2K render
REMOTION_GL=swangle npx remotion render src/index.ts BridgeShort out/bridge/video.mp4 --codec h264 --crf 16 --scale 1.3333
# type check
npx tsc --noEmit
```

Word timings example:
```python
from faster_whisper import WhisperModel
m = WhisperModel("small", compute_type="int8")
segs, _ = m.transcribe("voice/voice.wav", word_timestamps=True)
```

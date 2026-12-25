import subprocess, json
import numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel

TEXT = (
    "A festa surpresa da sua mãe começa em cinco minutos, "
    "e esqueceram todos os refrigerantes fora da geladeira, fervendo de quentes! "
    "Você até corre pro congelador com as latinhas nos braços. "
    "Mas sua irmã bloqueia a porta: o ar frio rouba calor devagar demais, ia levar quase uma hora! "
    "Sem pânico. Você olha pra pia, vê o saleiro... e acende a ideia. "
    "Você enche uma bacia com água, bastante gelo, e joga um punhado de sal de cozinha. "
    "Parece estranho, mas o sal abaixa o ponto de congelamento da água, "
    "derrubando a mistura pra abaixo de zero grau! "
    "E como o líquido encosta em toda a latinha, suga o calor muito mais rápido do que o ar. "
    "Você gira as latas sem parar, o termômetro despenca... "
    "e em dois minutos elas saem trincando de geladas! "
    "A campainha toca! Luzes apagadas, velas acesas, sua mãe abre a porta "
    "e se emociona com a surpresa perfeita. "
    "Todo mundo brinda feliz... menos o seu pai, que dá um golão confiante "
    "e congela na pior careta da história. "
    "O Caramelo tinha derrubado o resto do saleiro bem dentro do copo dele!"
)

base = "/home/antigravity/cartoon-shorts/ep02/voice"
mp3_path = f"{base}/voice_raw.mp3"
wav_path = f"{base}/voice.wav"
wav16_path = f"{base}/voice_16k.wav"

subprocess.run([
    "edge-tts",
    "--voice", "pt-BR-AntonioNeural",
    "--rate=+12%",
    "--pitch=+4Hz",
    "--text", TEXT,
    "--write-media", mp3_path,
], check=True)

subprocess.run([
    "ffmpeg", "-y", "-i", mp3_path,
    "-af", "silenceremove=stop_periods=-1:stop_duration=0.33:stop_threshold=-42dB,adelay=220|220,apad=pad_dur=1.1,loudnorm=I=-16:TP=-1.5:LRA=11",
    "-ar", "48000", "-ac", "2", wav_path
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

subprocess.run([
    "ffmpeg", "-y", "-i", wav_path, "-ar", "16000", "-ac", "1", wav16_path
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

sr, data = wavfile.read(wav16_path)
audio_np = data.astype(np.float32) / 32768.0
dur = len(audio_np) / sr
frames = int(round(dur * 30))
print(f"Duration: {dur:.2f}s ({frames} frames @ 30fps)")

# Per-frame lip-sync speech envelope (0..1)
hop = sr // 30
env = []
for f_idx in range(frames):
    seg = audio_np[f_idx * hop : (f_idx + 1) * hop]
    rms = float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
    env.append(round(min(1.0, rms * 5.2), 3))

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio_np, language="pt", word_timestamps=True)
words = []
for seg in segments:
    for w in seg.words:
        words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})

with open(f"{base}/words.json", "w") as f:
    json.dump({"duration": round(dur, 3), "frames": frames, "text": TEXT, "words": words}, f, ensure_ascii=False, indent=2)

# Save compact TS array for instant frame-exact lip-sync!
with open("/home/antigravity/cartoon-shorts/src/videos/ep02/lipsync.ts", "w") as f:
    f.write("// Auto-generated per-frame speech envelope (0..1 @ 30 fps) for smooth lip-sync.\n")
    f.write(f"export const LIP_ENV: number[] = {json.dumps(env)};\n")

for w in words:
    if any(k in w["word"].lower() for k in ["festa", "5", "refriger", "quente", "congelador", "irmã", "hora", "pânico", "salero", "ideia", "bacia", "gelo", "sal", "abaixo", "zero", "latinha", "gira", "termômetro", "gelad", "campainha", "luzes", "velas", "mãe", "emociona", "brinda", "pai", "golão", "careta", "caramelo", "copo"]):
        print(f"  {w['start']:6.2f}s (f={int(round(w['start']*30)):4d}): {w['word']}")

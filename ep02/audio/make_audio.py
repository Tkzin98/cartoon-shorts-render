import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt
import subprocess

SR = 48000
DUR = 60.50  # 1815 frames @ 30fps
N = int(SR * DUR)
rng = np.random.default_rng(108)

def lowpass(sig, cut, order=3):
    b, a = butter(order, min(0.99, cut / (SR * 0.5)), btype="low")
    return filtfilt(b, a, sig)

def bandpass(sig, lo, hi, order=2):
    b, a = butter(order, [max(0.001, lo / (SR * 0.5)), min(0.99, hi / (SR * 0.5))], btype="band")
    return filtfilt(b, a, sig)

def mix_at(buf, sig, t_sec, gain=1.0, pan=0.0):
    i0 = int(t_sec * SR)
    if i0 >= len(buf):
        return
    if sig.ndim == 1:
        gl = gain * np.sqrt(0.5 * (1.0 - pan))
        gr = gain * np.sqrt(0.5 * (1.0 + pan))
        s2 = np.column_stack([sig * gl, sig * gr])
    else:
        s2 = sig * gain
    i1 = min(len(buf), i0 + len(s2))
    if i1 > i0:
        buf[i0:i1] += s2[:i1 - i0]

def pluck(freq, dur_s, bright=1.0):
    n = int(SR * dur_s)
    t = np.arange(n) / SR
    env = np.exp(-t * 8.2) * (1 - np.exp(-t * 220))
    return (np.sin(2 * np.pi * freq * t) + 0.42 * bright * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14) +
            0.16 * bright * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 20)) * env

def bass(freq, dur_s):
    n = int(SR * dur_s)
    t = np.arange(n) / SR
    env = np.exp(-t * 4.5) * (1 - np.exp(-t * 120))
    return (np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(2 * np.pi * freq * 2 * t)) * env

def warm_chord(freqs, dur_s):
    n = int(SR * dur_s)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur_s - t) / 0.45)
    sig = sum(np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t) for f in freqs) / len(freqs)
    return sig * env

# Distinct festive & heartwarming musical score (130 BPM, G major / E minor — completely distinct from Ep01!)
music = np.zeros((N, 2), dtype=np.float64)
beat = 60.0 / 130.0
ch_rush = [(392.0, 493.9, 587.3, 196.0), (329.6, 392.0, 493.9, 164.8), (261.6, 329.6, 392.0, 130.8), (293.7, 370.0, 440.0, 146.8)]
ch_sci  = [(329.6, 392.0, 493.9, 164.8), (261.6, 329.6, 392.0, 130.8), (293.7, 370.0, 440.0, 146.8), (392.0, 493.9, 587.3, 196.0)]

step = 0
t = 0.0
while t < 53.6:
    bar = (step // 4) % 4
    sub = step % 4
    if t < 16.6:
        # Kitchen panic bounce!
        ch = ch_rush[bar]
        if sub in (0, 2): mix_at(music, bass(ch[3], 0.34), t, 0.20, -0.1)
        mix_at(music, pluck(ch[sub % 3] * (1.5 if sub == 3 else 1.0), 0.24, 1.0), t, 0.14, 0.2 if sub % 2 else -0.2)
    elif t < 42.4:
        # Clever science groove + sparkling marimba!
        ch = ch_sci[bar]
        if sub == 0: mix_at(music, bass(ch[3], 0.34), t, 0.21, -0.12)
        elif sub == 2: mix_at(music, bass(ch[3] * 1.5, 0.24), t, 0.15, 0.12)
        if sub in (0, 1, 3):
            mix_at(music, pluck(ch[(step + bar) % 3] * 2.0, 0.22, 0.9), t, 0.13, 0.25 if sub == 1 else -0.25)
    elif t < 46.2:
        # Cozy candlelit hush right as Mom approaches!
        if sub == 0:
            mix_at(music, warm_chord((392.0, 493.9, 587.3, 740.0), beat * 4.0), t, 0.16, 0.0)
    else:
        # Warm joyful celebration chords!
        ch = ch_rush[bar]
        if sub == 0:
            mix_at(music, warm_chord((ch[0], ch[1], ch[2], ch[0] * 2.0), beat * 4.0), t, 0.17, 0.0)
        mix_at(music, pluck(ch[sub % 3] * 2.0, 0.30, 0.8), t, 0.10, 0.22 if sub % 2 else -0.22)
    t += beat
    step += 1

# Playful comedic trombone/pluck closing sting right after "...copo dele!" (t=58.85s)
mix_at(music, pluck(440.0, 0.18, 1.1), 58.85, 0.22, -0.2)
mix_at(music, pluck(370.0, 0.18, 1.1), 59.05, 0.22, 0.2)
mix_at(music, pluck(293.7, 0.65, 1.2), 59.28, 0.26, 0.0)
mix_at(music, bass(146.8, 0.65), 59.28, 0.26, 0.0)

# ---- Bespoke Episode 2 SFX ----
sfx = np.zeros((N, 2), dtype=np.float64)

def bell(f1=880, f2=659.25):
    n = int(SR * 0.95)
    t = np.arange(n) / SR
    s1 = (np.sin(2*np.pi*f1*t) + 0.35*np.sin(2*np.pi*f1*2*t)) * np.exp(-t*4.5) * (t < 0.38)
    t2 = np.maximum(0, t - 0.32)
    s2 = (np.sin(2*np.pi*f2*t2) + 0.35*np.sin(2*np.pi*f2*2*t2)) * np.exp(-t2*3.8) * (t >= 0.32)
    return s1 + s2

def sizzle(dur_s=0.6):
    n = int(SR * dur_s)
    t = np.arange(n) / SR
    return bandpass(rng.standard_normal(n), 2400, 7500) * np.sin(np.pi * t / dur_s) * 0.35

def ice_clink(freq=2800):
    n = int(SR * 0.25)
    t = np.arange(n) / SR
    return (np.sin(2*np.pi*freq*t)*np.exp(-t*18) + 0.6*np.sin(2*np.pi*freq*1.63*t)*np.exp(-t*22)) * (1 - np.exp(-t*600))

def salt_pour(dur_s=1.1):
    n = int(SR * dur_s)
    t = np.arange(n) / SR
    return bandpass(rng.standard_normal(n), 3200, 9500) * (np.sin(np.pi * t / dur_s) ** 0.7) * 0.38

def pop_burst():
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    th = np.sin(2*np.pi*180*np.exp(-t*22)*t) * np.exp(-t*26)
    cr = bandpass(rng.standard_normal(n), 1000, 6000) * np.exp(-t*22) * 0.6
    return th + cr

def slide_cringe():
    n = int(SR * 0.45)
    t = np.arange(n) / SR
    f = 420 - 240 * (t / 0.45) + 35 * np.sin(2 * np.pi * 24 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return lowpass(np.sin(ph) + 0.45 * np.sin(3 * ph), 1600) * np.exp(-t * 3.2)

def glass_clink():
    n = int(SR * 0.38)
    t = np.arange(n) / SR
    return (np.sin(2*np.pi*3200*t)*np.exp(-t*10) + 0.5*np.sin(2*np.pi*4950*t)*np.exp(-t*14)) * (1 - np.exp(-t*700))

# Place SFX precisely on Episode 2 beats!
for tk in [1.9, 2.35, 2.8, 3.25]: mix_at(sfx, pluck(1920, 0.04, 0.4), tk, 0.22, 0.2)
mix_at(sfx, sizzle(0.9), 6.75, 0.48, 0.0)             # "fervendo de quentes!"
mix_at(sfx, pop_burst(), 11.40, 0.42, 0.15)            # Sister blocks freezer door!
mix_at(sfx, pluck(2093, 0.45, 1.3), 20.22, 0.44, 0.0)  # Eureka idea chime!
for ic in [22.8, 23.02, 23.22, 23.45]:
    mix_at(sfx, ice_clink(2400 + (ic * 100) % 700), ic, 0.45, 0.0)  # Ice cubes clinking!
mix_at(sfx, salt_pour(1.2), 24.55, 0.58, 0.1)          # Pouring salt crystals!
for sp in [36.8, 37.3, 37.8, 38.3]:
    mix_at(sfx, ice_clink(3100), sp, 0.36, -0.15 if int(sp*10)%2 else 0.15)  # Swirling cans in ice!
mix_at(sfx, glass_clink(), 41.50, 0.55, 0.0)           # Freezing sparkle chime!
mix_at(sfx, bell(), 42.55, 0.58, 0.25)                 # "A campainha toca!" Ding-dong!
mix_at(sfx, pop_burst(), 47.05, 0.60, 0.0)             # Confetti SURPRESA pop!
mix_at(sfx, glass_clink(), 50.00, 0.52, 0.0)           # Family toast clink!
mix_at(sfx, slide_cringe(), 53.95, 0.58, 0.0)          # Dad's legendary salty cringe!

# Load voice & mix
sr_v, v_raw = wavfile.read("/home/antigravity/cartoon-shorts/ep02/voice/voice.wav")
voice = v_raw.astype(np.float64) / 32768.0
if voice.ndim == 1: voice = np.column_stack([voice, voice])
v_buf = np.zeros((N, 2), dtype=np.float64)
ln = min(N, len(voice))
v_buf[:ln] = voice[:ln]

v_mono = np.abs(v_buf).mean(axis=1)
env_v = np.convolve(v_mono, np.ones(int(SR * 0.16)) / int(SR * 0.16), mode="same")
duck = lowpass(np.where(env_v > 0.012, 0.48, 1.0), 6.0, order=2)
duck = np.clip(duck, 0.45, 1.0)[:, None]

mix = v_buf * 1.02 + music * duck * 0.56 + sfx * 0.62
peak = np.max(np.abs(mix))
if peak > 0.94: mix *= 0.94 / peak

wavfile.write("/home/antigravity/cartoon-shorts/ep02/audio/mix_raw.wav", SR, np.clip(mix * 32767, -32767, 32767).astype(np.int16))
subprocess.run([
    "ffmpeg", "-y", "-i", "/home/antigravity/cartoon-shorts/ep02/audio/mix_raw.wav",
    "-af", "loudnorm=I=-14.5:TP=-1.0:LRA=10", "-ar", "48000", "-ac", "2",
    "/home/antigravity/cartoon-shorts/ep02/audio/mix.wav"
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
# Also encode lightweight MP3 for inline HTML preview!
subprocess.run([
    "ffmpeg", "-y", "-i", "/home/antigravity/cartoon-shorts/ep02/audio/mix.wav",
    "-b:a", "128k", "/home/antigravity/cartoon-shorts/ep02/audio/mix_preview.mp3"
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print("Episode 2 studio audio mix ready (60.50s)!")

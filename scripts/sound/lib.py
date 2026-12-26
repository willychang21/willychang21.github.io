"""What the effects and the music share: a sampled orchestra, a room, and writing an MP3."""
import os, subprocess, tempfile, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
FONT = os.environ.get('SOUNDFONT', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
OUT = os.path.join(os.path.dirname(__file__), '../../src/world/assets/sound')


def cut(x, lo=None, hi=None, order=2):
    """Keeps what lies between two frequencies."""
    for f, kind in ((lo, 'high'), (hi, 'low')):
        if f:
            x = sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
    return x


def room(secs, seed, bright=6000, early=0.012):
    """The answer of a room to a clap: noise that dies away, the treble first."""
    r = np.random.default_rng(seed)
    n = int(secs * 1.3 * SR)
    t = np.arange(n) / SR
    hall = np.stack([cut(r.standard_normal(n), 180, bright * 0.45) * np.exp(-6.9 * t / secs) + cut(r.standard_normal(n), 900, bright) * np.exp(-6.9 * t / (secs * 0.55)) * 0.7 for _ in range(2)], 1)
    hall[: int(early * SR)] = 0
    return hall / np.sqrt((hall ** 2).sum(0))


def wet(x, much, secs=1.2, seed=1, bright=6000):
    """x (mono or stereo) with a room round it; longer than before by the room's tail."""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    ir = room(secs, seed, bright)
    out = np.stack([fftconvolve(x[:, k], ir[:, k]) for k in range(2)], 1) * much
    out[: len(x)] += x
    return out


def save(path, x, rate):
    """Writes x as an MP3. `rate` is what LAME takes: a number of kbit/s."""
    x = np.atleast_2d(x.T).T
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        with wave.open(f.name, 'wb') as w:
            w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-c:a', 'libmp3lame', '-b:a', f'{rate}k', '-map_metadata', '-1', path], check=True)


class Orchestra:
    """The sampled instruments of a General MIDI sound font."""

    def __init__(self):
        import fluidsynth
        self.fs = fluidsynth.Synth(samplerate=SR, gain=0.6)
        self.fs.setting('synth.reverb.active', 0)
        self.fs.setting('synth.chorus.active', 0)
        self.fs.setting('synth.polyphony', 512)
        self.font = self.fs.sfload(FONT)

    def play(self, prog, notes, secs, drums=False, bends=()):
        """notes: (when, key, velocity 0-1, how long), in seconds; bends: (when, semitones). Stereo, `secs` long."""
        fs = self.fs
        fs.system_reset()
        fs.program_select(9 if drums else 0, self.font, 128 if drums else 0, prog)
        ch = 9 if drums else 0
        events = []
        for when, key, vel, long in notes:
            events += [(max(0, when), 1, key, vel), (max(0, when) + long, 0, key, 0)]
        events += [(when, 2, semi, 0) for when, semi in bends]
        events.sort(key=lambda e: (e[0], e[1]))
        out, at = [], 0
        for when, kind, a, b in events:
            n = int(when * SR) - at
            if n > 0:
                out.append(fs.get_samples(n)); at += n
            if kind == 1:
                fs.noteon(ch, int(a), int(np.clip(b * 127, 1, 127)))
            elif kind == 0:
                fs.noteoff(ch, int(a))
            else:
                fs.pitch_bend(ch, int(np.clip(a / 2 * 8192, -8192, 8191)))
        n = int(secs * SR) - at
        if n > 0:
            out.append(fs.get_samples(n))
        return np.concatenate(out).reshape(-1, 2)[: int(secs * SR)] / 32768

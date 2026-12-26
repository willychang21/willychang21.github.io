"""Makes every sound effect of the island and writes them one after another into assets/sound/effects.mp3,
with where each begins in effects.json. Several takes of one sound are played in turn, so that it never
sounds like a machine. Needs numpy, scipy, pyfluidsynth, ffmpeg and the FluidR3 GM sound font.

    python3 scripts/sound/effects.py          all of them
"""
import json, os
import numpy as np
from lib import OUT, SR, Orchestra, cut, save, wet

R = np.random.default_rng(11)
band = Orchestra()
TAU = 2 * np.pi


# ——— what they are made of ———
def T(secs):
    return np.arange(int(secs * SR)) / SR


def line(secs, *points):
    """A value that goes through (when 0-1, value), smoothly."""
    k = np.linspace(0, 1, int(secs * SR))
    xs, ys = zip(*points)
    i = np.clip(np.searchsorted(xs, k, 'right') - 1, 0, len(xs) - 2)
    xs, ys = np.array(xs, float), np.array(ys, float)
    u = np.clip((k - xs[i]) / np.maximum(1e-9, xs[i + 1] - xs[i]), 0, 1)
    return ys[i] + (ys[i + 1] - ys[i]) * u * u * (3 - 2 * u)


def env(secs, attack=0.005, fall=5.0, hold=0.0):
    t = T(secs)
    e = np.minimum(1, t / max(attack, 1e-4)) * np.exp(-fall * np.maximum(0, t - attack - hold) / secs)
    n = min(len(e), int(0.012 * SR))
    e[-n:] *= np.linspace(1, 0, n)
    return e


def wind(secs, freq, width=0.5, seed=None):
    """Noise around a moving frequency (Hz, a number or a line), `width` octaves to each side."""
    n = int(secs * SR)
    r = np.random.default_rng(seed if seed is not None else R.integers(1 << 30))
    size, hop = 1024, 256
    x = r.standard_normal(n + 2 * size)
    f = np.full(n, freq, float) if np.isscalar(freq) else freq
    w = np.hanning(size)
    out = np.zeros(n + 2 * size)
    fr = np.maximum(np.fft.rfftfreq(size, 1 / SR), 20)
    for a in range(0, n + size, hop):
        c = f[min(n - 1, max(0, a - size // 2))]
        out[a : a + size] += np.fft.irfft(np.fft.rfft(x[a : a + size] * w) * np.exp(-0.5 * (np.log2(fr / c) / width) ** 2), size) * w
    out = out[size : size + n]
    return out / (np.sqrt((out ** 2).mean()) * 3.5 + 1e-9)


def tone(freq, secs=None, parts=((1, 1),), vibrato=0, rate=6):
    """Sines on multiples of a (moving) frequency."""
    f = np.full(int(secs * SR), freq, float) if np.isscalar(freq) else freq
    t = np.arange(len(f)) / SR
    ph = TAU * np.cumsum(f * (1 + vibrato * np.sin(TAU * rate * t))) / SR
    return sum(a * np.sin(ph * k) * (f * k < 15000) for k, a in parts)


def struck(freqs, secs, falls, amps=None):
    """Something solid that was hit: each of its notes dies in its own time."""
    t = T(secs)
    amps = amps or [1 / (i + 1) for i in range(len(freqs))]
    falls = falls if hasattr(falls, '__len__') else [falls * (1 + 0.5 * i) for i in range(len(freqs))]
    return sum(a * np.sin(TAU * f * t + i) * np.exp(-d * t) for i, (f, d, a) in enumerate(zip(freqs, falls, amps))) * np.minimum(1, t / 0.001)


VOWELS = {'a': (850, 1400, 2800), 'e': (520, 1950, 2700), 'i': (320, 2400, 3200), 'o': (480, 900, 2600), 'u': (330, 750, 2400)}


def voice(secs, pitch, vowels, size=1.0, breath=0.06, rough=0.0, tremble=0.0, rate=28, dark=1.1):
    """A throat: a pitch line, the vowels it goes through, and how small (`size` > 1) the animal is."""
    f = line(secs, *pitch)
    t = np.arange(len(f)) / SR
    r = np.random.default_rng(R.integers(1 << 30))
    wob = np.interp(t, np.arange(0, secs + 0.05, 0.012), np.cumsum(r.standard_normal(len(np.arange(0, secs + 0.05, 0.012)))) * 0.0025)
    f = f * (1 + 0.012 * np.sin(TAU * 6.5 * t) + wob - wob.mean() + tremble * np.sin(TAU * rate * t))
    ph = TAU * np.cumsum(f) / SR
    spots = [(k, VOWELS[v]) for k, v in vowels] if len(vowels) > 1 else [(0, VOWELS[vowels[0][1]]), (1, VOWELS[vowels[0][1]])]
    form = [line(secs, *[(k, v[i] * size) for k, v in spots]) for i in range(3)]
    shape = lambda g: sum(a * np.exp(-0.5 * ((g - c) / (w * size)) ** 2) for c, a, w in zip(form, (1, 0.6, 0.3), (110, 160, 240))) + 0.03
    out = np.zeros(len(f))
    for k in range(1, 40):
        g = f * k
        if g.min() > 12000:
            break
        out += np.sin(ph * k + k * k * 0.3) * shape(g) / k ** (dark - 0.5) * (g < 13000)
    if rough:
        out *= 1 - rough * (0.5 + 0.5 * np.sign(np.sin(TAU * rate * 1.7 * t)))
        out = cut(out, None, 7000)
    air = sum(wind(secs, c, 0.22) * a for c, a in zip(form, (1, 0.7, 0.4)))
    out = out / (np.abs(out).max() + 1e-9)
    return out + air * breath * 3


def mix(*parts):
    """(when, sound, how loud), laid over one another."""
    n = max(int(w * SR) + len(s) for w, s, _ in parts)
    out = np.zeros(n)
    for w, s, a in parts:
        i = int(w * SR)
        out[i : i + len(s)] += s * a
    return out


def click(freq=2500, secs=0.03, seed=None):
    return wind(secs, freq, 0.6, seed) * env(secs, 0.0008, 7)


def thump(freq=90, secs=0.3, drop=2.0, fall=6):
    return tone(line(secs, (0, freq * drop), (0.22, freq), (1, freq * 0.8))) * env(secs, 0.002, fall)


def drop(f0, f1, secs=0.09):
    """A bubble or a drop of water: a sine that slides up."""
    return tone(line(secs, (0, f0), (1, f1))) * env(secs, 0.004, 4.5)


def whoosh(secs, lo, hi, peak=0.45, width=0.55):
    k = np.linspace(0, 1, int(secs * SR))
    shape = np.where(k < peak, (k / peak) ** 2, np.exp(-4.2 * (k - peak) / (1 - peak)))
    return wind(secs, line(secs, (0, lo), (peak, hi), (1, lo * 0.7)), width) * shape * np.minimum(1, (1 - k) * 20)


def tune(prog, notes, secs, drums=False):
    """Real instruments, in mono: notes are (when, key, velocity, how long)."""
    x = band.play(prog, notes, secs, drums).mean(1)
    return x / (np.abs(x).max() + 1e-9)


def space(x, much=0.22, secs=0.9):
    return wet(x, much, secs, 5).mean(1)


def scatter(n, secs, make, crowd=1.0):
    """n small sounds at random times, more of them early if crowd > 1."""
    return mix(*[(secs * R.random() ** crowd, make(i), 0.4 + 0.6 * R.random()) for i in range(n)])


SOUNDS = {}


def sound(name, loud, takes=1):
    """`loud` in dB: how loud the loudest twentieth of a second is."""
    def keep(f):
        SOUNDS[name] = (f, loud, takes)
        return f
    return keep


# ——— his feet and his body ———
@sound('step-grass', -30, 4)
def _(i):
    return mix((0, wind(0.13, 1500 + 250 * i, 0.9) * env(0.13, 0.012, 5), 0.8), (0, thump(75 + 6 * i, 0.1, 1.5), 0.6), (0.02, scatter(5, 0.07, lambda k: click(4200, 0.012)), 0.4))


@sound('step-stone', -29, 4)
def _(i):
    return mix((0, wind(0.05, 1900 + 300 * i, 0.7) * env(0.05, 0.001, 6), 1), (0, thump(130 + 9 * i, 0.08, 1.8), 0.8), (0.028, wind(0.07, 3200, 0.6) * env(0.07, 0.01, 6), 0.35))


@sound('step-sand', -31, 3)
def _(i):
    return mix((0, wind(0.18, 2600 + 300 * i, 0.8) * env(0.18, 0.03, 5), 1), (0, thump(65, 0.1, 1.3), 0.5))


@sound('jump', -25)
def _(i):
    return mix((0, whoosh(0.28, 500, 1500, 0.25), 1), (0, wind(0.1, 1300, 0.8) * env(0.1, 0.003, 6), 0.6))


@sound('land', -24, 2)
def _(i):
    return mix((0, thump(70 + 8 * i, 0.2, 1.8), 1), (0, wind(0.2, 1100, 0.9) * env(0.2, 0.003, 6), 0.7))


@sound('fall', -19)
def _(i):
    return space(mix((0, thump(52, 0.45, 2.2, 5), 1.2), (0, wind(0.4, 500, 1) * env(0.4, 0.003, 6), 0.8), (0.03, scatter(9, 0.3, lambda k: click(2400, 0.03), 1.6), 0.4)), 0.15)


@sound('dash', -22, 2)
def _(i):
    return mix((0, whoosh(0.38, 500, 2700 + 300 * i, 0.22), 1), (0, whoosh(0.3, 1500, 6000, 0.2, 0.4), 0.35))


@sound('dodge', -19)
def _(i):
    return space(mix((0, whoosh(0.5, 700, 3600, 0.2), 0.9), (0.04, tune(11, [(0, 86, 0.7, 0.5), (0.05, 93, 0.7, 0.6)], 1.0), 0.5)), 0.35, 1.4)


@sound('open', -20)
def _(i):
    # the paper wing snaps open
    return mix((0, wind(0.06, 2200, 0.9) * env(0.06, 0.001, 5), 1.3), (0.01, thump(140, 0.16, 1.7), 0.7), (0.02, whoosh(0.55, 400, 1100, 0.15, 0.7), 0.8), (0.05, scatter(6, 0.2, lambda k: click(3400, 0.02), 1.5), 0.4))


@sound('launch', -22)
def _(i):
    return mix((0, wind(1.25, line(1.25, (0, 260), (1, 1700)), 0.6) * line(1.25, (0, 0), (0.85, 1), (1, 0.25)), 1), (0.1, tone(line(1.1, (0, 180), (1, 540)), vibrato=0.01) * line(1.1, (0, 0), (0.8, 0.5), (1, 0)), 0.3))


@sound('soar', -17)
def _(i):
    return space(mix((0, thump(58, 0.6, 2.4, 5), 1.1), (0, whoosh(1.3, 500, 2600, 0.12, 0.8), 1.1), (0.03, tune(46, [(k * 0.035, 62 + n, 0.6, 1.2) for k, n in enumerate((0, 4, 7, 9, 12, 16, 19, 21, 24))], 1.8), 0.35)), 0.25, 1.3)


@sound('arrive', -20)
def _(i):
    keys = (62, 66, 69, 74, 76, 81, 86, 90)
    return space(mix((0, tune(46, [(k * 0.05, n, 0.65, 1.6) for k, n in enumerate(keys)], 2.2), 0.9), (0.18, tune(8, [(k * 0.09, n + 12, 0.6, 1) for k, n in enumerate((74, 81, 78))], 1.8), 0.5), (0, whoosh(1.2, 700, 4200, 0.35, 0.5), 0.35)), 0.45, 1.9)


# ——— blows he takes ———
@sound('struck', -17, 2)
def _(i):
    return mix((0, thump(105 - 12 * i, 0.22, 2), 1), (0, wind(0.12, 1500 + 400 * i, 0.9) * env(0.12, 0.001, 6), 0.9), (0.005, struck([420, 1130, 1870], 0.12, 30), 0.25))


@sound('struck-hard', -14)
def _(i):
    return space(mix((0, thump(62, 0.5, 2.6, 5), 1.3), (0, wind(0.24, 900, 1.1) * env(0.24, 0.001, 6), 1.1), (0.01, struck([260, 610, 1240], 0.25, 18), 0.35)), 0.18)


@sound('faint', -19)
def _(i):
    return space(mix((0, tune(48, [(0, 57, 0.6, 0.5), (0.4, 53, 0.55, 0.5), (0.8, 50, 0.6, 1.4), (0.8, 45, 0.6, 1.4)], 2.6), 1), (0.55, thump(60, 0.4), 0.7)), 0.4, 1.8)


@sound('block', -17, 2)
def _(i):
    return space(mix((0, struck([1310 + 160 * i, 2090, 3370, 4710], 0.6, 7, [1, 0.6, 0.5, 0.3]), 0.7), (0, wind(0.09, 3500, 0.8) * env(0.09, 0.001, 6), 0.8), (0.01, whoosh(0.35, 1400, 3800, 0.2), 0.5)), 0.3)


@sound('won', -21)
def _(i):
    # a short flourish
    lead = [(0, 74), (0.13, 78), (0.26, 81), (0.42, 86)]
    return space(mix((0, tune(46, [(t, n, 0.75, 1) for t, n in lead] + [(0.42, 62, 0.7, 1.4), (0.42, 69, 0.7, 1.4)], 2), 1), (0, tune(73, [(t, n, 0.6, 0.2 if t < 0.4 else 0.9) for t, n in lead], 2), 0.55)), 0.4, 1.6)


@sound('gain', -26)
def _(i):
    return space(tune(9, [(k * 0.055, n, 0.6, 0.4) for k, n in enumerate((86, 90, 93, 98))], 1.0), 0.35, 1)


# ——— the bow ———
@sound('draw', -31, 2)
def _(i):
    # wood that bends and a string that tightens
    s = 0.24
    return mix((0, wind(s, line(s, (0, 700), (1, 1700)), 0.4) * line(s, (0, 0), (0.7, 1), (1, 0)), 0.8), (0.02, scatter(7, 0.18, lambda k: struck([620 + 40 * k, 1480], 0.03, 90), 1), 0.7))


def shot(i, deep=1.0, air=1.0):
    pluck = struck([196 * deep * (1 + 0.04 * i), 393 * deep, 588 * deep, 1010 * deep], 0.22, [16, 22, 30, 45], [1, 0.6, 0.35, 0.3])
    return mix((0, pluck, 0.9), (0, click(3200, 0.02), 0.9), (0.004, whoosh(0.34, 1300, 4600 + 500 * i, 0.1, 0.45) * air, 1), (0.02, tone(line(0.3, (0, 2300 + 150 * i), (1, 1100))) * env(0.3, 0.01, 7), 0.1))


@sound('loose', -20, 4)
def _(i):
    return shot(i)


@sound('loose-pair', -19, 2)
def _(i):
    return mix((0, shot(i), 1), (0.035, shot(i + 2), 0.9))


@sound('loose-great', -16)
def _(i):
    return space(mix((0, shot(0, 0.7), 1.1), (0.02, shot(2, 0.9), 0.8), (0.045, shot(3), 0.8), (0, thump(80, 0.3), 0.8), (0.02, tune(46, [(k * 0.02, n, 0.6, 0.6) for k, n in enumerate((74, 81, 86))], 0.9), 0.25)), 0.2)


@sound('loose-light', -26, 2)
def _(i):
    return space(mix((0, shot(i + 2, 1.5, 0.8), 0.7), (0, tone(1760 + 220 * i, 0.4, ((1, 1), (2.01, 0.4))) * env(0.4, 0.003, 8), 0.25)), 0.3)


@sound('leap', -24)
def _(i):
    return whoosh(0.5, 450, 2100, 0.55, 0.6)


@sound('hit', -17, 4)
def _(i):
    # a feather that goes in, and the wind that comes after it
    return mix((0, thump(150 + 14 * i, 0.12, 2.2), 1), (0, wind(0.06, 2600 + 350 * i, 0.8) * env(0.06, 0.001, 5), 1.1), (0.012, struck([880 + 70 * i, 1770, 2930], 0.16, 26), 0.22), (0.02, whoosh(0.22, 1200, 3400, 0.12, 0.5), 0.45))


@sound('stick', -28, 3)
def _(i):
    return mix((0, thump(170 + 18 * i, 0.08, 1.8), 1), (0, wind(0.05, 1700, 0.8) * env(0.05, 0.001, 5), 0.8), (0.01, tone(340 + 40 * i, 0.2, ((1, 1), (2.7, 0.4)), 0.03, 24) * env(0.2, 0.002, 7), 0.35))


@sound('clack', -25, 2)
def _(i):
    return mix((0, struck([1150 + 130 * i, 2480, 3900], 0.09, 48), 0.8), (0, click(3600, 0.025), 0.9))


@sound('cut', -17, 3)
def _(i):
    return mix((0, whoosh(0.26, 1500, 5600 + 400 * i, 0.18, 0.45), 1), (0.03, thump(120 + 10 * i, 0.14), 0.8), (0.02, struck([1660 + 90 * i, 2790, 4200], 0.22, 22), 0.2))


# ——— Q: two swallows ———
def chirp(f, secs=0.09, k=1.7):
    return tone(line(secs, (0, f), (0.3, f * k), (1, f * 0.8)), parts=((1, 1), (2, 0.16))) * env(secs, 0.006, 3.5)


@sound('swallows-call', -23)
def _(i):
    return space(mix((0, chirp(2300), 0.6), (0.1, chirp(2700, 0.07), 0.6), (0.19, chirp(2500, 0.14, 1.5), 0.8), (0, wind(0.5, line(0.5, (0, 500), (1, 1900)), 0.5) * line(0.5, (0, 0), (0.85, 1), (1, 0)), 0.8)), 0.3)


@sound('swallows', -17)
def _(i):
    return space(mix((0, shot(1, 0.75), 1.1), (0.02, whoosh(0.9, 700, 3300, 0.18, 0.6), 1), *[(0.1 + k * 0.085, chirp(2500 + 350 * (k % 3), 0.07, 1.6), 0.3) for k in range(6)], *[(0.12 + k * 0.05, wind(0.04, 900, 0.7) * env(0.04, 0.006, 4), 0.5 - k * 0.04) for k in range(9)]), 0.25)


@sound('swallows-turn', -23)
def _(i):
    return space(mix((0, chirp(3000, 0.08), 0.5), (0.07, chirp(2600, 0.12, 1.4), 0.6), (0, whoosh(0.8, 600, 2700, 0.35), 0.9)), 0.3)


# ——— W: doubles of light ———
@sound('doubles', -18)
def _(i):
    return space(mix((0, whoosh(0.5, 500, 3000, 0.2, 0.6), 1), (0.08, tune(8, [(0, 81, 0.6, 0.8), (0.1, 88, 0.6, 0.9)], 1.3), 0.45), (0.05, tone(line(0.7, (0, 440), (0.5, 880), (1, 890)), parts=((1, 1), (1.5, 0.5), (2.01, 0.3)), vibrato=0.008) * line(0.7, (0, 0), (0.3, 1), (1, 0)), 0.22)), 0.4, 1.4)


@sound('fade', -27)
def _(i):
    return space(mix((0, tune(8, [(0, 88, 0.5, 0.5), (0.08, 81, 0.5, 0.6)], 1), 0.6), (0, whoosh(0.6, 1500, 3800, 0.2, 0.5), 0.6)), 0.4, 1.3)


# ——— E: the feathers come home ———
@sound('recall', -18)
def _(i):
    s = 1.15
    pull = wind(s, line(s, (0, 500), (0.35, 800), (1, 4200)), 0.5) * line(s, (0, 0.0), (0.36, 0.25), (0.92, 1), (1, 0))
    return space(mix((0, pull, 1.1), (0.42, struck([740, 1480, 2230], 0.4, 9), 0.35), *[(0.55 + k * 0.06, whoosh(0.2, 1700, 5200 + 300 * (k % 4), 0.4, 0.4), 0.55) for k in range(9)], *[(0.9 + k * 0.035, click(2600 + 200 * k, 0.03), 0.4) for k in range(7)]), 0.2)


@sound('ward', -20)
def _(i):
    return space(mix((0, tune(46, [(k * 0.03, n, 0.6, 1.2) for k, n in enumerate((69, 74, 76, 81, 86))], 1.8), 0.8), (0, whoosh(0.9, 700, 2300, 0.2, 0.6), 0.8), (0.05, tone(587, 1.1, ((1, 1), (1.5, 0.6), (2, 0.4)), 0.01, 5) * line(1.1, (0, 0), (0.2, 1), (1, 0)), 0.16)), 0.35, 1.5)


# ——— R: wings of the sky ———
@sound('sky-gather', -20)
def _(i):
    s = 1.05
    return space(mix((0, wind(s, line(s, (0, 220), (1, 1900)), 0.6) * line(s, (0, 0), (0.95, 1), (1, 0.3)), 1), (0, tune(48, [(0, 50, 0.7, 1), (0, 57, 0.7, 1), (0.3, 62, 0.7, 0.8), (0.6, 66, 0.75, 0.5)], 1.2) * line(1.2, (0, 0.2), (0.85, 1), (1, 0)), 0.7), *[(0.1 + k * 0.1, tune(8, [(0, 74 + n, 0.5, 0.5)], 0.6), 0.16) for k, n in enumerate((0, 4, 7, 12, 14, 16, 19, 24))]), 0.3, 1.4)


@sound('sky-rise', -14)
def _(i):
    return space(mix((0, thump(46, 0.9, 2.6, 4.5), 1.3), (0, whoosh(1.2, 400, 2900, 0.1, 0.9), 1.1), (0, tune(47, [(0, 38, 0.9, 1), (0.02, 45, 0.8, 1)], 1.6), 0.6), (0.02, tune(49, [(0, 62, 0.8, 1), (0, 69, 0.8, 1), (0, 74, 0.8, 1.1)], 1.8), 0.4)), 0.3, 1.8)


@sound('sky-wings', -18)
def _(i):
    return space(mix((0, wind(0.12, 1100, 0.9) * env(0.12, 0.004, 5), 1.2), (0.02, whoosh(0.9, 350, 1500, 0.14, 0.8), 1.1), (0.04, tune(46, [(k * 0.028, n, 0.7, 1.4) for k, n in enumerate((62, 66, 69, 74, 78, 81, 86, 90, 93))], 2), 0.7), (0.05, tune(52, [(0, 74, 0.6, 1.2), (0, 78, 0.6, 1.2), (0, 81, 0.6, 1.2)], 2), 0.4)), 0.45, 2)


@sound('sky-draw', -21)
def _(i):
    s = 0.85
    return space(mix((0, tone(line(s, (0, 294), (1, 588)), parts=((1, 1), (2, 0.5), (3, 0.3)), vibrato=0.006) * line(s, (0, 0), (0.9, 1), (1, 0)), 0.35), (0, wind(s, line(s, (0, 900), (1, 3600)), 0.4) * line(s, (0, 0), (0.95, 1), (1, 0)), 0.9), (0.18, struck([1180, 2370], 0.5, 8), 0.2), (0.3, struck([1480, 2960], 0.5, 8), 0.2), (0.42, struck([1760, 3530], 0.5, 8), 0.25)), 0.3)


@sound('sky-loose', -13)
def _(i):
    return space(mix((0, shot(0, 0.5), 1.3), (0, thump(55, 0.7, 3, 5), 1.2), (0.01, whoosh(1.0, 900, 5200, 0.08, 0.7), 1.1), (0.0, tune(49, [(0, 57, 0.9, 0.5), (0, 62, 0.9, 0.5), (0, 69, 0.9, 0.5)], 1.2), 0.35)), 0.3, 1.6)


@sound('sky-rain', -16)
def _(i):
    fall = lambda k: mix((0, whoosh(0.3, 5200, 2000, 0.6, 0.4), 0.8), (0.18, thump(120 + R.random() * 80, 0.12), 0.8), (0.18, click(2600 + 900 * R.random(), 0.04), 0.7))
    return space(mix((0, scatter(30, 1.0, fall), 1), (0, wind(1.3, 2600, 0.8) * line(1.3, (0, 0), (0.4, 1), (1, 0)), 0.5)), 0.2)


@sound('sky-end', -12)
def _(i):
    return space(mix((0, thump(40, 1.3, 3, 4.5), 1.5), (0, wind(0.9, line(0.9, (0, 1800), (1, 300)), 1.1) * env(0.9, 0.002, 5), 1.1), (0.02, tune(47, [(0, 38, 1, 1.2), (0.0, 50, 0.9, 1)], 1.8), 0.5), (0.05, tune(48, [(0, n, 0.85, 1.2) for n in (50, 57, 62, 66, 69, 74)], 2.4), 0.45), (0.06, tune(46, [(k * 0.04, n, 0.6, 1.5) for k, n in enumerate((93, 90, 86, 81, 78, 74, 69))], 2.4), 0.3)), 0.35, 2.2)


# ——— all the critters ———
@sound('burst', -17, 2)
def _(i):
    return space(mix((0, wind(0.09, 1500, 1) * env(0.09, 0.001, 5), 1.1), (0, tone(line(0.18, (0, 240), (0.3, 620), (1, 200))) * env(0.18, 0.002, 4), 0.8), (0.03, tune(9, [(k * 0.045, 81 + n, 0.6, 0.4) for k, n in enumerate((0, 5, 9, 12, 17)[i:])], 0.9), 0.4), (0.03, scatter(9, 0.25, lambda k: drop(600 + 90 * k, 1300 + 120 * k, 0.05), 1.5), 0.3)), 0.25)


@sound('splat', -20, 3)
def _(i):
    return mix((0, wind(0.16, line(0.16, (0, 1700), (1, 450)), 0.8) * env(0.16, 0.002, 5), 1), (0, thump(110 + 15 * i, 0.12), 0.8), (0.03, scatter(6, 0.16, lambda k: drop(350 + 80 * k, 900 + 100 * k, 0.05), 1.3), 0.55))


@sound('flop', -15)
def _(i):
    s = 0.4
    return mix((0, thump(68, 0.4, 2.2, 5), 1.2), (0, wind(0.3, line(0.3, (0, 1200), (1, 260)), 0.9) * env(0.3, 0.002, 5), 1), (0.06, tone(line(s, (0, 130), (0.5, 190), (1, 120)), vibrato=0.18, rate=17) * env(s, 0.01, 5), 0.6))


@sound('water', -17, 2)
def _(i):
    return space(mix((0, wind(0.5, line(0.5, (0, 3000), (1, 700)), 1) * env(0.5, 0.004, 5), 1.1), (0, thump(85, 0.2), 0.6), (0.04, scatter(14, 0.4, lambda k: drop(700 + 160 * (k % 6), 1700 + 200 * (k % 5), 0.05), 1.4), 0.4)), 0.15)


@sound('pop', -21, 4)
def _(i):
    return mix((0, tone(line(0.05, (0, 420 + 90 * i), (1, 1250 + 120 * i))) * env(0.05, 0.001, 4), 1), (0, click(3000, 0.02), 0.8), (0.05 + 0.01 * i, click(2100 + 300 * i, 0.02), 0.4))


@sound('blast', -18, 2)
def _(i):
    return mix((0, thump(75, 0.35, 2.4), 1), (0, wind(0.35, line(0.35, (0, 2600), (1, 300)), 0.9) * env(0.35, 0.002, 6), 1), (0, tone(line(0.25, (0, 900 + 100 * i), (1, 160)), parts=((1, 1), (2, 0.6), (3, 0.4))) * env(0.25, 0.002, 6), 0.35))


@sound('slam', -15)
def _(i):
    return space(mix((0, thump(50, 0.6, 2.4, 5), 1.4), (0, wind(0.3, 700, 1) * env(0.3, 0.002, 6), 0.9), (0.04, scatter(12, 0.35, lambda k: struck([500 + 130 * (k % 5), 1300], 0.05, 60), 1.5), 0.4)), 0.15)


@sound('zap', -17, 3)
def _(i):
    s = 0.32
    t = T(s)
    buzz = np.sign(np.sin(TAU * 118 * t)) * np.repeat(R.random(int(s * 90) + 1), SR // 90 + 1)[: len(t)]
    return space(mix((0, cut(buzz, 700, 7000) * env(s, 0.001, 5), 0.9), (0, wind(0.14, 5200, 0.7) * env(0.14, 0.001, 5), 1), (0, tone(line(0.18, (0, 3400 + 300 * i), (1, 260))) * env(0.18, 0.001, 4), 0.5), (0, thump(70, 0.25), 0.7)), 0.15)


@sound('ring', -19, 2)
def _(i):
    s = 0.95
    return space(mix((0, tone(line(s, (0, 392 - 40 * i), (1, 131)), parts=((1, 1), (2, 0.6), (3.01, 0.35), (4.98, 0.15))) * env(s, 0.006, 5), 0.8), (0, whoosh(s, 300, 1300, 0.2, 0.7), 0.8), (0, thump(64, 0.3), 0.8)), 0.25)


@sound('crescent', -20, 3)
def _(i):
    return mix((0, whoosh(0.42, 1000, 3600 + 350 * i, 0.22, 0.4), 1), (0, tone(line(0.35, (0, 1500 + 90 * i), (1, 640))) * env(0.35, 0.02, 5), 0.18))


@sound('bonk', -17)
def _(i):
    return mix((0, struck([310, 760, 1330], 0.3, 16), 0.9), (0, thump(90, 0.2), 0.8), *[(0.16 + 0.14 * k, tone(1500 + 260 * (k % 2), 0.12, ((1, 1), (2.76, 0.3))) * env(0.12, 0.004, 4), 0.16) for k in range(5)])


@sound('snore', -33, 2)
def _(i):
    return voice(0.9, [(0, 120), (0.5, 160), (1, 105)], [(0, 'o'), (0.6, 'e'), (1, 'u')], 1.5, 0.35, 0.35, 0, 22) * line(0.9, (0, 0), (0.4, 1), (1, 0))


@sound('friend', -22)
def _(i):
    return space(tune(9, [(0, 81, 0.6, 0.3), (0.12, 85, 0.6, 0.3), (0.24, 88, 0.65, 0.6)], 1.2) + 0, 0.4, 1.4)


# ——— each critter's own voice: call, tell (it draws back), a and b (its two attacks), hurt, die ———
def shaped(x, attack=0.02, out=0.35):
    k = np.linspace(0, 1, len(x))
    return x * np.minimum(1, k / attack) * np.minimum(1, (1 - k) / out)


def say(name, call, tell, a, b, hurt, die, loud=(-20, -23, -18, -18, -18, -17)):
    for what, f, n, takes in zip(('call', 'tell', 'a', 'b', 'hurt', 'die'), (call, tell, a, b, hurt, die), loud, (2, 1, 1, 1, 2, 1)):
        sound(f'{name}-{what}', n, takes)(f)


# a jellyfish of milk tea: round, wet, a bubble in every word
def bubbles(n, secs, lo=300, hi=900):
    return scatter(n, secs, lambda k: drop(lo + (hi - lo) * R.random(), (lo + (hi - lo) * R.random()) * 1.9, 0.07))


jelly = lambda s, p, v, br=0.05: shaped(voice(s, p, v, 1.5, br, 0, 0.03, 12))
say('jelly',
    lambda i: mix((0, jelly(0.34, [(0, 330), (0.35, 620 + 40 * i), (1, 480)], [(0, 'u'), (0.5, 'o'), (1, 'u')]), 1), (0.24, jelly(0.22, [(0, 520), (1, 760 + 50 * i)], [(0, 'u'), (1, 'i')]), 0.8), (0, bubbles(5, 0.35), 0.35)),
    lambda i: mix((0, jelly(0.62, [(0, 260), (1, 560)], [(0, 'u'), (1, 'o')], 0.12) * np.linspace(0.3, 1, int(0.62 * SR)), 0.8), (0.05, bubbles(12, 0.5), 0.5)),
    lambda i: mix(*[(k * 0.22, mix((0, drop(260 + 40 * k, 900 + 90 * k, 0.12), 1), (0, whoosh(0.3, 600, 1700, 0.2), 0.6), (0, jelly(0.16, [(0, 560 + 60 * k), (1, 420)], [(0, 'o'), (1, 'u')]), 0.6)), 0.9) for k in range(3)]),
    lambda i: mix((0, tone(line(0.5, (0, 170), (0.3, 520), (1, 640)), vibrato=0.1, rate=14) * env(0.5, 0.01, 4), 0.8), (0.02, jelly(0.8, [(0, 420), (0.4, 880), (1, 330)], [(0, 'u'), (0.4, 'i'), (1, 'o')]), 0.8), (0.1, whoosh(0.8, 400, 1500, 0.4), 0.4)),
    lambda i: mix((0, jelly(0.24, [(0, 900 + 90 * i), (0.2, 1000), (1, 480)], [(0, 'i'), (1, 'u')]), 1), (0.02, bubbles(5, 0.15), 0.5)),
    lambda i: mix((0, jelly(0.75, [(0, 880), (0.3, 700), (1, 210)], [(0, 'i'), (0.4, 'o'), (1, 'u')]), 1), (0.15, bubbles(16, 0.6, 350, 1100), 0.55)))


# a hermit crab in a cup: claws that click, a drink that gurgles in the straw
def snips(n, gap, f=2100):
    return mix(*[(k * gap, mix((0, struck([f + 170 * (k % 2), f * 2.3], 0.05, 70), 0.9), (0, click(4200, 0.015), 0.7)), 1 - 0.05 * k) for k in range(n)])


def straw(secs, lo=300, hi=700):
    t = T(secs)
    return wind(secs, line(secs, (0, lo), (1, hi)), 0.35) * (0.5 + 0.5 * np.sin(TAU * 21 * t + 3 * np.sin(TAU * 5 * t))) ** 2


crab = lambda s, p, v: shaped(voice(s, p, v, 1.15, 0.08, 0.15, 0.02, 25))
say('crab',
    lambda i: mix((0, snips(3, 0.07, 2000 + 150 * i), 0.8), (0.16, crab(0.28, [(0, 290), (0.4, 400 + 30 * i), (1, 330)], [(0, 'o'), (1, 'a')]), 0.9)),
    lambda i: mix((0, straw(0.68, 260, 900) * np.linspace(0.4, 1, int(0.68 * SR)), 1.1), (0.1, bubbles(9, 0.5, 250, 600), 0.4), (0.0, snips(2, 0.2), 0.3)),
    lambda i: mix((0, tone(line(0.2, (0, 520), (1, 130))) * env(0.2, 0.002, 4), 1.1), (0, wind(0.2, 900, 0.9) * env(0.2, 0.001, 5), 0.9), (0.02, whoosh(0.6, 500, 1500, 0.2), 0.6), (0.02, crab(0.25, [(0, 420), (1, 250)], [(0, 'a'), (1, 'o')]), 0.5)),
    lambda i: mix(*[(k * 0.08, mix((0, drop(380 + 60 * k, 1000 + 80 * k, 0.07), 1), (0, click(1900, 0.03), 0.8)), 0.9) for k in range(5)]),
    lambda i: mix((0, crab(0.2, [(0, 520 + 50 * i), (1, 300)], [(0, 'a'), (1, 'o')]), 1), (0, snips(2, 0.05, 2500), 0.6)),
    lambda i: mix((0, crab(0.6, [(0, 480), (0.4, 360), (1, 130)], [(0, 'a'), (1, 'u')]), 1), (0.1, straw(0.6, 700, 200), 0.6), (0.1, snips(5, 0.09, 1700), 0.35)))

# a lizard with an umbrella: a gecko's dry little laugh
lizard = lambda s, p, v: shaped(voice(s, p, v, 1.75, 0.1, 0.0, 0.05, 34), 0.03, 0.4)
chk = lambda f: mix((0, lizard(0.07, [(0, f), (1, f * 0.72)], [(0, 'e'), (1, 'a')]), 1), (0, click(3000, 0.012), 0.5))
flap = lambda: mix((0, wind(0.07, 1500, 0.8) * env(0.07, 0.001, 5), 1.2), (0.0, thump(170, 0.1), 0.7))
say('lizard',
    lambda i: mix(*[(k * 0.095, chk(1150 + 60 * i - 50 * k), 0.95 - 0.12 * k) for k in range(4)]),
    lambda i: mix((0, lizard(0.6, [(0, 500), (1, 1050)], [(0, 'u'), (1, 'e')]) * np.linspace(0.3, 1, int(0.6 * SR)), 0.8), (0.1, scatter(10, 0.5, lambda k: drop(900, 2100, 0.04)), 0.4)),
    lambda i: mix((0, flap(), 1), (0.05, whoosh(0.45, 600, 2700, 0.5), 0.7), (0.02, chk(1300), 0.6), (0.1, chk(1200), 0.5)),
    lambda i: mix((0, flap(), 0.8), *[(0.08 + k * 0.105, whoosh(0.16, 900, 2300 + 60 * k, 0.4, 0.45), 0.9) for k in range(8)], (0.1, scatter(12, 0.8, lambda k: drop(900 + 60 * k, 2000, 0.04)), 0.3)),
    lambda i: mix((0, lizard(0.18, [(0, 1500 + 120 * i), (1, 800)], [(0, 'i'), (1, 'e')]), 1), (0, click(2600, 0.02), 0.5)),
    lambda i: mix((0, lizard(0.65, [(0, 1450), (0.3, 1100), (1, 380)], [(0, 'i'), (0.5, 'e'), (1, 'u')]), 1), (0.3, flap(), 0.4), (0.2, scatter(8, 0.4, lambda k: drop(800, 1900, 0.04)), 0.3)))

# a bat with an umbrella for wings: thin and high
bat = lambda s, p, v: shaped(voice(s, p, v, 2.3, 0.05, 0.0, 0.04, 40), 0.03, 0.4)
beats = lambda n, gap: mix(*[(k * gap, wind(0.07, 700, 0.8) * env(0.07, 0.015, 4), 1) for k in range(n)])
say('bat',
    lambda i: mix((0, bat(0.11, [(0, 1900), (0.4, 2500 + 120 * i), (1, 2200)], [(0, 'i')]), 0.9), (0.14, bat(0.16, [(0, 2100), (0.3, 2800), (1, 1900)], [(0, 'i'), (1, 'e')]), 1), (0, beats(4, 0.08), 0.5)),
    lambda i: mix((0, bat(0.6, [(0, 1300), (1, 2500)], [(0, 'e'), (1, 'i')]) * np.linspace(0.2, 0.9, int(0.6 * SR)), 0.6), (0, beats(9, 0.068), 0.7)),
    lambda i: mix((0, tone(line(0.85, (0, 2600), (1, 700)), vibrato=0.01, rate=22) * line(0.85, (0, 0), (0.2, 0.5), (0.95, 1), (1, 0)), 0.35), (0, whoosh(0.85, 600, 3200, 0.85, 0.5), 1), (0, bat(0.2, [(0, 2400), (1, 2900)], [(0, 'i')]), 0.6)),
    lambda i: mix(*[(0.05 + k * 0.26, bat(0.14, [(0, 2300 + 150 * k), (1, 1700)], [(0, 'i'), (1, 'e')]), 0.7) for k in range(3)], (0, beats(8, 0.1), 0.6)),
    lambda i: bat(0.17, [(0, 2900 + 150 * i), (0.3, 3100), (1, 1900)], [(0, 'i'), (1, 'e')]),
    lambda i: mix((0, bat(0.7, [(0, 2900), (0.2, 2700), (1, 800)], [(0, 'i'), (1, 'u')]), 1), (0.1, beats(5, 0.11), 0.4)))

# corn that would like to be a flower: a giggle, and corn in a hot pan
kernel = lambda k=0: mix((0, tone(line(0.04, (0, 480 + 50 * (k % 5)), (1, 1300))) * env(0.04, 0.001, 4), 0.9), (0, click(2800, 0.018), 0.7))
corn = lambda s, p, v: shaped(voice(s, p, v, 1.45, 0.07, 0, 0.02, 20), 0.03, 0.4)
say('flower',
    lambda i: mix(*[(k * 0.12, corn(0.12, [(0, 640 + 60 * i + 70 * k), (1, 540 + 60 * k)], [(0, 'e'), (1, 'a')]), 0.9) for k in range(3)], (0, scatter(3, 0.3, kernel), 0.4)),
    lambda i: mix((0, corn(0.62, [(0, 380), (1, 820)], [(0, 'o'), (1, 'a')]) * np.linspace(0.3, 1, int(0.62 * SR)), 0.7), (0.05, mix(*[(0.55 * (k / 14) ** 0.6, kernel(k), 0.5 + 0.03 * k) for k in range(14)]), 0.7)),
    lambda i: mix((0, corn(0.26, [(0, 620), (0.5, 940), (1, 780)], [(0, 'a'), (1, 'e')]), 0.8), (0.1, whoosh(0.5, 600, 1900, 0.2), 0.8), (0.12, scatter(8, 0.2, kernel), 0.7)),
    lambda i: mix((0, scatter(26, 0.7, kernel, 1.4), 1.1), (0, corn(0.5, [(0, 560), (0.6, 1050), (1, 900)], [(0, 'a'), (1, 'i')]), 0.6), (0.3, thump(110, 0.15), 0.5)),
    lambda i: mix((0, corn(0.2, [(0, 980 + 80 * i), (1, 560)], [(0, 'a'), (1, 'o')]), 1), (0.02, scatter(3, 0.1, kernel), 0.6)),
    lambda i: mix((0, corn(0.6, [(0, 900), (0.3, 760), (1, 240)], [(0, 'a'), (0.5, 'o'), (1, 'u')]), 1), (0.15, scatter(16, 0.6, kernel, 1.3), 0.7)))

# a pangolin with kernels for scales: small grunts, and a rattle when it rolls
pango = lambda s, p, v, b=0.14: shaped(voice(s, p, v, 1.05, b, 0.3, 0.03, 30), 0.03, 0.4)
rattle = lambda secs, n: scatter(n, secs, lambda k: struck([1500 + 130 * (k % 7), 3200], 0.03, 95), 1)
say('pango',
    lambda i: mix((0, pango(0.17, [(0, 210), (0.5, 270 + 20 * i), (1, 220)], [(0, 'o'), (1, 'a')]), 1), (0.2, pango(0.22, [(0, 240), (0.4, 330), (1, 250)], [(0, 'o'), (1, 'e')]), 1), (0.1, rattle(0.3, 7), 0.4)),
    lambda i: mix((0, pango(0.62, [(0, 150), (1, 290)], [(0, 'u'), (1, 'o')], 0.3) * np.linspace(0.3, 1, int(0.62 * SR)), 0.9), (0, rattle(0.6, 22), 0.6)),
    lambda i: mix((0, wind(1.1, 260, 0.7) * line(1.1, (0, 0.3), (0.3, 1), (0.8, 0.9), (1, 0)) * (0.65 + 0.35 * np.sin(TAU * 9 * T(1.1))), 1.3), (0, rattle(1.05, 40), 0.7), (0, pango(0.2, [(0, 330), (1, 200)], [(0, 'a'), (1, 'o')]), 0.6)),
    lambda i: mix((0, pango(0.3, [(0, 200), (0.6, 360), (1, 300)], [(0, 'o'), (1, 'a')]), 0.8), (0.05, whoosh(0.3, 400, 1400, 0.75), 0.8), (0.52, whoosh(0.25, 400, 1500, 0.75), 0.8), (0, rattle(0.4, 9), 0.4)),
    lambda i: mix((0, pango(0.2, [(0, 420 + 40 * i), (1, 210)], [(0, 'a'), (1, 'o')]), 1), (0, rattle(0.15, 8), 0.7)),
    lambda i: mix((0, pango(0.65, [(0, 400), (0.35, 300), (1, 95)], [(0, 'a'), (1, 'u')]), 1), (0.15, rattle(0.6, 26), 0.7)))


# a beetle that is a chip: notes in square waves, a hum of current
def bits(notes, each, soft=5200):
    x = np.concatenate([np.sign(np.sin(TAU * f * T(each))) * env(each, 0.002, 2.2) for f in notes])
    return cut(x, 180, soft) * 0.6


def hum(secs, f0, f1, wob=31):
    t = T(secs)
    f = line(secs, (0, f0), (1, f1))
    ph = TAU * np.cumsum(f) / SR
    return cut(sum(np.sin(ph * k) / k for k in range(1, 14)) * (0.7 + 0.3 * np.sin(TAU * wob * t)), 90, 4200)


say('beetle',
    lambda i: mix((0, bits([988, 1319, 1175 + 143 * i, 1568], 0.06), 0.8), (0, hum(0.3, 140, 170), 0.35)),
    lambda i: mix((0, hum(0.66, 90, 420) * np.linspace(0.3, 1, int(0.66 * SR)), 0.9), (0.1, bits([659, 784, 880, 988, 1175, 1319, 1568, 1760], 0.065), 0.35)),
    lambda i: mix((0, hum(0.95, 420, 230, 47) * line(0.95, (0, 0.5), (0.15, 1), (0.8, 0.9), (1, 0)), 0.9), (0, whoosh(0.8, 700, 3000, 0.2), 0.7)),
    lambda i: mix((0, bits([1760, 1319] * 4, 0.05), 0.5), (0, hum(0.5, 300, 520, 60) * line(0.5, (0, 0), (0.3, 1), (1, 0)), 0.8), (0.05, scatter(8, 0.4, lambda k: click(6000, 0.012)), 0.6)),
    lambda i: mix((0, bits([1976 - 150 * i, 1175, 784], 0.045), 0.9), (0, click(5200, 0.03), 0.8)),
    lambda i: mix((0, bits([1568, 1319, 1047, 784, 587, 392, 262], 0.075, 4200), 0.9), (0.1, hum(0.6, 380, 55) * line(0.6, (0, 1), (1, 0)), 0.8), (0.1, scatter(9, 0.5, lambda k: click(5500, 0.015)), 0.5)))


# a machine out of a ruin: stone that turns, and something deep that wakes
def stone(secs, f=150):
    return wind(secs, f * 3, 0.7) * (0.55 + 0.45 * np.sign(np.sin(TAU * 13 * T(secs)))) * 0.8


deep = lambda secs, f0, f1: tone(line(secs, (0, f0), (1, f1)), parts=((1, 1), (2, 0.7), (3, 0.5), (4.02, 0.35), (5.98, 0.2), (8.1, 0.12)), vibrato=0.012, rate=7)
say('ruin',
    lambda i: space(mix((0, deep(0.5, 110, 165 + 10 * i) * line(0.5, (0, 0), (0.2, 1), (1, 0)), 0.9), (0.08, struck([523, 1240, 1980], 0.5, 9), 0.4), (0, stone(0.35), 0.5)), 0.2),
    lambda i: mix((0, deep(0.68, 82, 247) * np.linspace(0.2, 1, int(0.68 * SR)), 0.8), (0, tone(line(0.68, (0, 400), (1, 1600))) * line(0.68, (0, 0), (0.95, 0.5), (1, 0)), 0.4), (0, stone(0.6), 0.5)),
    lambda i: mix((0, tone(line(0.62, (0, 700), (1, 1500)), vibrato=0.02, rate=30) * line(0.62, (0, 0.1), (0.9, 1), (1, 0)), 0.45), (0, deep(0.65, 130, 260) * line(0.65, (0, 0.3), (0.9, 1), (1, 0)), 0.6)),
    lambda i: mix((0, stone(0.5), 0.8), (0, struck([131, 312, 540, 905], 1.0, 4), 0.9), (0.02, deep(0.8, 98, 131) * line(0.8, (0, 0), (0.2, 1), (1, 0)), 0.5)),
    lambda i: mix((0, struck([392 + 50 * i, 930, 1660, 2510], 0.3, 13), 0.8), (0, wind(0.12, 1200, 0.9) * env(0.12, 0.001, 5), 0.9), (0.01, deep(0.18, 220, 140) * env(0.18, 0.004, 4), 0.6)),
    lambda i: space(mix((0, deep(1.0, 220, 41) * line(1.0, (0, 1), (0.6, 0.8), (1, 0)), 0.9), (0.1, stone(0.7), 0.7), (0.3, scatter(10, 0.5, lambda k: struck([330 + 90 * (k % 6), 1210], 0.12, 30)), 0.5)), 0.15))


# ——— the page ———
@sound('lock', -24)
def _(i):
    return space(mix((0, struck([1760, 3520], 0.12, 26), 0.6), (0.07, struck([2637, 5274], 0.25, 16), 0.7), (0, click(4200, 0.015), 0.4)), 0.2)


@sound('ui-open', -28)
def _(i):
    return space(mix((0, whoosh(0.25, 900, 2800, 0.3, 0.5), 0.7), (0.02, tune(46, [(0, 81, 0.5, 0.5), (0.06, 88, 0.5, 0.6)], 0.9), 0.6)), 0.25)


@sound('ui-close', -29)
def _(i):
    return space(mix((0, whoosh(0.22, 2400, 900, 0.2, 0.5), 0.7), (0.0, tune(46, [(0, 88, 0.5, 0.4), (0.06, 81, 0.5, 0.5)], 0.8), 0.6)), 0.25)


@sound('ui-press', -31)
def _(i):
    return mix((0, struck([1320, 2640], 0.08, 45), 0.7), (0, click(3200, 0.012), 0.5))


@sound('ui-no', -28)
def _(i):
    return mix((0, tone(233, 0.09, ((1, 1), (2, 0.4), (3, 0.2))) * env(0.09, 0.004, 3), 0.8), (0.1, tone(196, 0.13, ((1, 1), (2, 0.4), (3, 0.2))) * env(0.13, 0.004, 3), 0.8))


@sound('ready', -29)
def _(i):
    return space(tune(9, [(0, 93, 0.5, 0.3), (0.06, 98, 0.5, 0.5)], 0.8), 0.3)


@sound('star', -21)
def _(i):
    return space(mix((0, tune(8, [(k * 0.08, n, 0.7, 0.9) for k, n in enumerate((74, 78, 81, 86, 90))], 1.8), 1), (0, tune(46, [(0.32, 62, 0.6, 1.2), (0.32, 69, 0.6, 1.2), (0.32, 74, 0.6, 1.2)], 1.8), 0.6)), 0.45, 1.9)


@sound('city', -21)
def _(i):
    # a new place: a broad, quiet chord with bells
    return space(mix((0, tune(48, [(0, 50, 0.6, 1.8), (0, 57, 0.6, 1.8), (0.1, 66, 0.6, 1.7), (0.2, 74, 0.6, 1.6)], 3), 0.8), (0.1, tune(46, [(k * 0.09, n, 0.6, 1.6) for k, n in enumerate((62, 69, 74, 78, 81, 86))], 3), 0.7), (0.55, tune(14, [(0, 74, 0.4, 1.5)], 2.4), 0.25)), 0.4, 2.2)


@sound('wind-loop', -24)
def _(i):
    # goes round for as long as he glides
    s, x = 4.0, None
    raw = wind(s + 1, line(s + 1, (0, 520), (0.3, 760), (0.6, 480), (1, 560)), 0.75)
    n, e = int(s * SR), SR
    k = np.linspace(0, 1, e)
    x = raw[:n].copy()
    x[:e] = x[:e] * np.sqrt(k) + raw[n : n + e] * np.sqrt(1 - k)
    return x


def level(x, db):
    """Trims the silence at the end and sets the loudest twentieth of a second to `db`."""
    x = cut(x, 35)
    n = SR // 20
    e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same'))
    top = e.max()
    last = np.nonzero(e > top * 0.004)[0][-1]
    x = x[: last + 1] * 10 ** (db / 20) / top
    # peaks are rounded off, not cut
    return np.where(np.abs(x) > 0.7, np.sign(x) * (0.7 + 0.28 * np.tanh((np.abs(x) - 0.7) / 0.28)), x)


def main():
    # a click to begin with: decoders differ in how much silence they put before the first sample
    out, where, at = [np.zeros(int(0.1 * SR))], {}, 0.1
    out[0][int(0.05 * SR)] = 0.9
    out[0][int(0.05 * SR) + 1] = -0.9
    for name, (f, db, takes) in SOUNDS.items():
        where[name] = []
        for i in range(takes):
            # all of them a good deal louder than named, together
            x = level(f(i), db + 7)
            if name != 'wind-loop':
                n = min(len(x), int(0.02 * SR))
                x[-n:] *= np.linspace(1, 0, n)
            where[name].append([round(at, 4), round(len(x) / SR, 4)])
            out += [x, np.zeros(int(0.06 * SR))]
            at += len(x) / SR + int(0.06 * SR) / SR
    x = np.concatenate(out)
    os.makedirs(OUT, exist_ok=True)
    save(os.path.join(OUT, 'effects.mp3'), x, 80)
    with open(os.path.join(OUT, 'effects.json'), 'w') as f:
        f.write('{\n' + ',\n'.join(f'\t"{k}": {json.dumps(v)}' for k, v in where.items()) + '\n}\n')
    print(f'{len(SOUNDS)} sounds, {sum(map(len, where.values()))} takes, {len(x) / SR:.0f} s')
    return x, where


if __name__ == '__main__':
    main()

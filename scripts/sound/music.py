"""Plays the island's music, one piece for each city, and writes assets/sound/<city>.mp3 and, for when
critters attack, <city>-fight.mp3: drums and low strings that lie over the same piece, bar for bar.
All of it is written for this page. Needs what effects.py needs.

    python3 scripts/sound/music.py TPE SEA     some of them (all without a name)

A tune is a line of notes: `A4:1.5` is an A for a beat and a half, `-` is a rest.
Each piece goes round: its last echo is laid over its beginning, and LAP seconds before and after the
loop are kept, so that a player can jump back anywhere inside them without a seam.
"""
import os, sys
import numpy as np
from lib import OUT, SR, Orchestra, cut, save, wet

LAP = 0.4
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def key(name):
    n = NAMES[name[0]] + 12 * (int(name[-1]) + 1)
    return n + name.count('#') - name[1:].count('b')


def tune(text, start=0.0):
    """[(beat, key, how many beats)]"""
    out, at = [], start
    for word in text.replace('|', ' ').split():
        name, long = word.split(':')
        if name != '-':
            out += [(at, key(n), float(long)) for n in name.split('+')]
        at += float(long)
    return out


class Piece:
    def __init__(self, name, bpm, bars, beats=4, swing=0.0):
        self.name, self.beat, self.bars, self.beats, self.swing = name, 60 / bpm, bars, beats, swing
        self.secs = bars * beats * self.beat
        self.r = np.random.default_rng(sum(map(ord, name)))
        self.dry = np.zeros((int((self.secs + 8) * SR), 2))
        self.send = self.dry.copy()

    def when(self, b):
        # the second half of a beat comes a little late
        frac = b % 1
        if self.swing and abs(frac - 0.5) < 0.01:
            b += self.swing
        return b * self.beat

    def add(self, prog, notes, db, pan=0.0, room=0.3, vel=0.6, legato=0.96, loose=0.008, lo=None, hi=None, drums=False, glide=False, swell=0.0):
        """notes: (beat, key, beats) or (beat, key, beats, velocity). `db` is its place in the balance. `glide` slides into some of them, as a bowed string does."""
        play, bends = [], []
        last = None
        for n in sorted(notes):
            b, k, long = n[:3]
            v = n[3] if len(n) > 3 else vel
            # the first beat of a bar leans in; a long line rises and falls over four bars
            v *= 1.08 if b % self.beats < 0.01 else 1.0 if b % 1 < 0.01 else 0.9
            v *= 1 + swell * np.sin(np.pi * ((b / self.beats) % 4) / 4)
            t = max(0, self.when(b) + self.r.normal(0, loose))
            play.append((t, k, min(1, v * self.r.uniform(0.93, 1.05)), long * self.beat * legato))
            if glide and last is not None and 0 < abs(k - last) <= 5 and long >= 1:
                step = -0.7 if k > last else 0.7
                bends += [(t + 0.09 * q / 6, step * (1 - q / 6) ** 1.5) for q in range(7)]
            last = k
        x = self.band.play(prog, play, len(self.dry) / SR, drums, bends)
        x = cut(x, lo, hi)
        # as loud as it is asked to be while it sounds, whatever the instrument was sampled at
        n = SR // 20
        e = (x[: len(x) // n * n] ** 2).mean(1).reshape(-1, n).mean(1)
        x *= 10 ** (db / 20) / np.sqrt(e[e > e.max() * 0.003].mean())
        # the instrument in its place: the sample's own width, moved to one side
        a = (pan + 1) * np.pi / 4
        mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * 0.6
        x = np.stack([(mid + side) * np.cos(a), (mid - side) * np.sin(a)], 1) * np.sqrt(2)
        self.dry += x
        self.send += x * room

    def chords(self, prog, line, shape, **how):
        """`shape(chord, bar)` gives the notes of a bar, with beats counted from its start."""
        notes = []
        for bar, chord in enumerate(line):
            if chord:
                notes += [(bar * self.beats + n[0], *n[1:]) for n in shape([key(k) for k in chord.split()], bar)]
        self.add(prog, notes, **how)

    def loop(self, secs=2.6, bright=5500):
        x = self.dry + wet(self.send, 1, secs, 9, bright)[: len(self.dry)] - self.send
        n = int(round(self.secs * SR))
        out = x[:n].copy()
        tail = x[n:]
        out[: len(tail)] += tail[:n]
        return out


def master(x, db):
    """A gentle hand on the loud places, then the level: `db` is the loudness over the whole piece."""
    x = cut(x, 32)
    n = int(0.12 * SR)
    loop = np.concatenate([x[-n:], x, x[:n]])
    e = np.sqrt(np.convolve((loop ** 2).mean(1), np.ones(n) / n, 'same'))[n:-n]
    mean = np.sqrt((x ** 2).mean())
    x = x * np.minimum(1, (1.5 * mean / np.maximum(e, 1e-9)) ** 0.4)[:, None]
    x *= 10 ** (db / 20) / np.sqrt((x ** 2).mean())
    return np.where(np.abs(x) > 0.75, np.sign(x) * (0.75 + 0.22 * np.tanh((np.abs(x) - 0.75) / 0.22)), x)


def write(name, x, db, rate, mono=False):
    x = master(x, db)
    n = int(LAP * SR)
    x = np.concatenate([x[-n:], x, x[:n]])
    if mono:
        x = x.mean(1)
    save(os.path.join(OUT, f'{name}.mp3'), x, rate)


# ——— Taipei: evening at the night market. A bamboo flute, a zither, a fiddle that slides ———
def taipei(band):
    p = Piece('TPE', 80, 28)
    p.band = band
    a = ['D3 A3 D4 F#4', 'B2 F#3 B3 D4', 'G2 D3 B3 D4', 'A2 E3 A3 C#4', 'D3 A3 D4 F#4', 'B2 F#3 B3 D4', 'G2 D3 G3 B3', 'A2 E3 A3 D4']
    b = ['G2 D3 B3 D4', 'A2 E3 A3 C#4', 'F#2 C#3 A3 C#4', 'B2 F#3 B3 D4', 'G2 D3 G3 B3', 'E3 B3 D4 G4', 'G2 D3 B3 E4', 'A2 E3 A3 C#4']
    line = a[:4] + a + b + a[:6] + ['G2 D3 B3 D4', 'A2 E3 A3 C#4']
    # the zither runs up and down each chord
    def zither(c, bar):
        up = [c[0] + 12, c[1] + 12, c[2] + 12, c[3] + 12, c[1] + 24, c[3] + 12, c[2] + 12, c[1] + 12]
        return [(i * 0.5, k, min(1.6, 4.1 - i * 0.5), 0.62 if i % 4 == 0 else 0.46) for i, k in enumerate(up)]
    p.chords(107, line, zither, db=-28, pan=-0.35, room=0.35, hi=7000)
    p.chords(46, line, lambda c, bar: [(0, c[0] + 12, 3, 0.5), (0.04, c[2] + 12, 3, 0.4), (2, c[3] + 12, 2, 0.4)], db=-33, pan=0.3, room=0.45)
    p.chords(48, line, lambda c, bar: [(0, k, 4.05, 0.34) for k in c[1:]], db=-34, room=0.6, hi=4200, legato=1.02, swell=0.25)
    p.chords(45, line, lambda c, bar: [(0, c[0], 0.7, 0.6), (1.5, c[1], 0.5, 0.42), (2, c[0] + 12, 0.6, 0.5), (3, c[1], 0.6, 0.44)] if bar > 3 else [(0, c[0], 0.7, 0.5)], db=-28, room=0.3)
    song = 'F#5:1.5 E5:.5 D5:1 B4:1 | D5:.5 E5:.5 F#5:1 A5:2 | B5:1 A5:.5 F#5:.5 E5:1 D5:1 | E5:3 -:1 | F#5:1.5 E5:.5 D5:1 B4:1 | A4:.5 B4:.5 D5:1 F#5:2 | E5:.5 D5:.5 B4:1 D5:1 G5:1 | E5:3 -:1'
    home = 'F#5:1.5 E5:.5 D5:1 B4:1 | D5:.5 E5:.5 F#5:1 A5:2 | B5:1 D6:.5 B5:.5 A5:1 F#5:1 | E5:2 F#5:.5 E5:1.5 | D5:1.5 E5:.5 F#5:1 A5:1 | B4:.5 D5:.5 F#5:1 D5:2 | G5:.5 F#5:.5 D5:1 B4:1 D5:1 | E5:1 D5:.5 B4:.5 A4:2'
    p.add(73, tune(song, 16), db=-24, pan=0.12, room=0.5, vel=0.66, legato=0.92, swell=0.12, hi=6500)
    p.add(73, tune(home, 80), db=-24, pan=0.12, room=0.5, vel=0.7, legato=0.92, swell=0.12, hi=6500)
    fiddle = 'B4:2 D5:.5 E5:.5 G5:1 | E5:2 A4:.5 B4:.5 C#5:1 | F#5:1.5 E5:.5 C#5:1 A4:1 | B4:1 D5:1 F#5:2 | G5:1.5 F#5:.5 D5:1 B4:1 | E5:1 G5:.5 F#5:.5 E5:1 B4:1 | D5:1.5 E5:.5 G5:1 B5:1 | A5:3 -:1'
    p.add(40, tune(fiddle, 48), db=-25, pan=-0.12, room=0.55, vel=0.62, legato=1.0, glide=True, swell=0.2, lo=220, hi=5200)
    # the fiddle answers under the flute when it comes back
    p.add(40, tune('A4:3 B4:1 | F#4:4 | G4:2 B4:2 | C#5:4 | A4:4 | B4:4 | B4:2 G4:2 | A4:4', 80), db=-32, pan=-0.3, room=0.6, vel=0.5, legato=1.02, hi=4200)
    p.add(8, [(b, k, 1, 0.4) for bar in (3, 7, 11, 15, 19, 23, 27) for b, k in ((bar * 4 + 2.5, 93), (bar * 4 + 3, 90), (bar * 4 + 3.5, 98))], db=-35, pan=0.5, room=0.7)
    # wood blocks and a shaker, very lightly
    wood = [(bar * 4 + b, k, 0.2, v) for bar in range(4, 28) for b, k, v in ((0, 77, 0.4), (1.5, 76, 0.28), (2.5, 77, 0.3), (3, 76, 0.34))]
    shake = [(bar * 4 + i * 0.5, 82, 0.2, 0.34 if i % 2 else 0.22) for bar in range(4, 28) for i in range(8)]
    p.add(0, wood + shake + [(bar * 4, 81, 1, 0.3) for bar in range(4, 28, 4)], db=-31, pan=0.2, room=0.4, drums=True)
    write('TPE', p.loop(), -19, 96)

    f = Piece('TPE-fight', 80, 4)
    f.band = band
    f.add(116, [(bar * 4 + b, k, 0.5, v) for bar in range(4) for b, k, v in ((0, 45, 1), (0.75, 45, 0.6), (1.5, 50, 0.75), (2, 45, 0.9), (2.75, 50, 0.6), (3, 50, 0.8), (3.5, 45 if bar % 2 else 52, 0.75))], db=-23, room=0.3)
    f.add(0, [(bar * 4 + i * 0.25, 76 if i % 4 else 77, 0.1, 0.62 if i % 4 == 0 else 0.42 if i % 2 == 0 else 0.3) for bar in range(4) for i in range(16)] + [(0, 52, 2, 0.55), (15, 47, 0.3, 0.7), (15.25, 47, 0.3, 0.75), (15.5, 45, 0.3, 0.8), (15.75, 43, 0.3, 0.9)], db=-28, pan=0.2, room=0.35, drums=True)
    low = [0, 0, 12, 0, 7, 0, 12, 7, 0, 0, 12, 0, 7, 12, 7, 5]
    f.add(45, [(bar * 4 + i * 0.25, 38 + n - (12 if n == 12 and i % 8 == 6 else 0), 0.2, 0.72 if i % 4 == 0 else 0.5) for bar in range(4) for i, n in enumerate(low) if n != 5 or bar == 3], db=-27, room=0.25)
    f.add(44, [(bar * 4 + b, k, 0.24, 0.6) for bar in range(4) for b in (0, 0.5, 0.75, 1.5, 2, 2.5, 2.75, 3.5) for k in (50, 57)], db=-34, room=0.3, hi=3800)
    return f


# ——— Seattle: rain on a window, and then the sun on the Sound. Piano, cello, warm strings ———
def seattle(band):
    p = Piece('SEA', 72, 24)
    p.band = band
    a = ['Eb2 Bb2 G3 D4', 'C2 G2 Eb3 Bb3', 'Ab2 Eb3 C4 G4', 'Bb2 F3 Bb3 Eb4']
    b = ['Ab2 Eb3 C4 G4', 'G2 D3 Bb3 F4', 'F2 C3 Ab3 Eb4', 'Bb2 F3 Ab3 D4', 'Ab2 Eb3 C4 G4', 'G2 D3 Bb3 F4', 'C2 G2 Eb3 Bb3', 'Bb2 F3 Bb3 D4']
    line = a + a + b + a + ['Ab2 Eb3 C4 G4', 'G2 D3 Bb3 F4', 'F2 C3 Ab3 Eb4', 'Bb2 F3 Bb3 D4']
    def piano(c, bar):
        figure = [c[0], c[1], c[2], c[3], c[2] + 12, c[3], c[2], c[1]]
        return [(i * 0.5, k, 2.2 if i == 0 else 1.1, 0.5 if i == 0 else 0.34 + 0.06 * (i % 4 == 0)) for i, k in enumerate(figure)]
    p.chords(0, line, piano, db=-28, room=0.35, hi=5200, loose=0.012)
    p.chords(89, line, lambda c, bar: [(0, k + 12, 4.1, 0.4) for k in c[1:]], db=-35, room=0.6, hi=2600, legato=1.03)
    p.chords(48, line, lambda c, bar: [(0, k, 4.1, 0.36) for k in (c[1], c[2], c[3])] if bar >= 8 else [], db=-34, room=0.6, hi=3600, legato=1.03, swell=0.3)
    # drops: high notes of the chord, here and there
    p.chords(11, line, lambda c, bar: [(0.75 + 0.5 * (bar % 3), c[3] + 24, 1, 0.42), (2.25, c[2] + 24, 1, 0.34), (3.5 - 0.5 * (bar % 2), c[1] + 36, 1, 0.3)], db=-35, pan=0.45, room=0.75, loose=0.02)
    song = '-:1 G5:1 F5:.5 Eb5:.5 D5:1 | Eb5:1.5 D5:.5 Bb4:2 | C5:1 Eb5:1 G5:1.5 F5:.5 | F5:3 -:1'
    p.add(0, tune(song, 16), db=-26, pan=0.08, room=0.45, vel=0.56, legato=1.1, loose=0.014)
    cello = 'C4:2 Eb4:1 G4:1 | F4:3 D4:1 | Eb4:1.5 D4:.5 C4:1 Ab3:1 | Bb3:3 D4:1 | Eb4:2 G4:1 C5:1 | Bb4:2 F4:1 D4:1 | Eb4:2 C4:1 G3:1 | D4:3 -:1'
    p.add(42, tune(cello, 32), db=-25, pan=-0.2, room=0.5, vel=0.62, legato=1.02, glide=True, swell=0.2, hi=4500)
    p.add(0, tune('G5:1.5 F5:.5 D5:1 Bb4:1 | Eb5:1.5 F5:.5 G5:2 | C6:1 Bb5:.5 G5:.5 Eb5:1 F5:1 | F5:3 -:1 | G5:1 Eb5:1 C5:1 Eb5:1 | F5:1.5 D5:.5 Bb4:2 | Ab4:1 C5:1 Eb5:1 F5:1 | D5:4', 64), db=-26, pan=0.08, room=0.45, vel=0.62, legato=1.1, loose=0.014)
    p.add(42, tune('Bb3:4 | G3:4 | C4:3 Eb4:1 | F4:4 | C4:4 | Bb3:4 | Ab3:2 C4:2 | Bb3:4', 64), db=-31, pan=-0.25, room=0.55, vel=0.5, legato=1.02, hi=3600)
    p.chords(32, line, lambda c, bar: [(0, c[0], 1.9, 0.55), (2.5, c[0] + 12, 1, 0.4)] if bar >= 8 else [], db=-29, room=0.15, hi=1800)
    brush = [(bar * 4 + b, k, 0.3, v) for bar in range(8, 24) for b, k, v in ((0, 35, 0.36), (1, 42, 0.2), (1.5, 42, 0.14), (2, 37, 0.24), (2.5, 35, 0.24), (3, 42, 0.2), (3.5, 42, 0.14))]
    p.add(0, brush + [(b * 4, 51, 1, 0.22) for b in range(8, 24, 2)], db=-33, pan=0.1, room=0.4, drums=True, hi=7500)
    write('SEA', p.loop(3.0, 5000), -20, 96)

    f = Piece('SEA-fight', 72, 4)
    f.band = band
    f.add(116, [(bar * 4 + b, k, 0.5, v) for bar in range(4) for b, k, v in ((0, 39, 1), (1, 46, 0.6), (1.5, 39, 0.7), (2, 39, 0.9), (2.5, 46, 0.6), (3.25, 46, 0.7), (3.5, 39, 0.8))], db=-23, room=0.35)
    f.add(0, [(bar * 4 + i * 0.25, 42, 0.1, 0.5 if i % 4 == 0 else 0.3) for bar in range(4) for i in range(16)] + [(bar * 4 + b, 38, 0.2, 0.6) for bar in range(4) for b in (1, 3)] + [(0, 49, 2, 0.5), (15, 45, 0.3, 0.7), (15.33, 43, 0.3, 0.75), (15.66, 41, 0.3, 0.85)], db=-28, pan=0.1, room=0.4, drums=True)
    f.add(44, [(bar * 4 + i * 0.25, k, 0.2, 0.75 if i % 3 == 0 else 0.5) for bar in range(4) for i in range(16) for k in (39, 46)], db=-29, room=0.3, hi=3200)
    f.add(43, [(bar * 4 + b, 27, 0.7, 0.7) for bar in range(4) for b in (0, 1.5, 2.5)], db=-28, room=0.2)
    return f


# ——— Champaign: corn to the horizon. A waltz for guitar, fiddle and clarinet ———
def champaign(band):
    p = Piece('CMI', 108, 48, 3)
    p.band = band
    a = ['G2 D3 G3 B3', 'G2 D3 G3 B3', 'C3 G3 C4 E4', 'G2 D3 G3 B3', 'E2 B2 G3 B3', 'C3 G3 C4 E4', 'D3 A3 D4 F#4', 'D3 A3 C4 F#4']
    a2 = a[:4] + ['E2 B2 G3 B3', 'C3 G3 C4 E4', 'D3 A3 C4 F#4', 'G2 D3 G3 B3']
    b = ['C3 G3 C4 E4', 'D3 A3 D4 F#4', 'B2 F#3 B3 D4', 'E2 B2 G3 B3', 'C3 G3 C4 E4', 'G2 D3 G3 B3', 'A2 E3 A3 C4', 'D3 A3 C4 F#4']
    line = a + a2 + b + b + a + a2
    pick = lambda c, bar: [(0, c[0], 2.6, 0.62), (0.5, c[2], 1.5, 0.42), (1, c[3], 1.5, 0.48), (1.5, c[1] + 12, 1.2, 0.4), (2, c[3], 1, 0.46), (2.5, c[2], 0.8, 0.38)]
    p.chords(25, line, pick, db=-27, pan=-0.3, room=0.25, loose=0.007)
    p.chords(24, line, lambda c, bar: [(1, k, 0.8, 0.36) for k in c[1:]] + [(2, k, 0.8, 0.32) for k in c[1:]] if bar >= 8 else [], db=-34, pan=0.35, room=0.3)
    p.chords(32, line, lambda c, bar: [(0, c[0] if c[0] < 46 else c[0] - 12, 1.6, 0.6)] + ([(2, c[1] - 12, 0.8, 0.42)] if bar % 2 else []) if bar >= 8 else [], db=-28, room=0.12, hi=2200)
    p.chords(48, line, lambda c, bar: [(0, k, 3.1, 0.34) for k in c[1:]] if bar >= 16 else [], db=-33, room=0.55, hi=3800, legato=1.03, swell=0.25)
    air = 'D5:2 B4:1 | G4:1 A4:1 B4:1 | C5:2 E5:1 | D5:3 | B4:1 D5:1 G5:1 | E5:2 C5:1 | A4:2 B4:1 | A4:3'
    air2 = 'D5:2 B4:1 | G4:1 A4:1 B4:1 | C5:1 E5:1 G5:1 | D5:3 | B4:1 G4:1 B4:1 | C5:2 E5:1 | D5:1 A4:1 B4:1 | G4:3'
    p.add(71, tune(air, 0), db=-26, pan=0.15, room=0.45, vel=0.55, legato=0.98, swell=0.15)
    p.add(40, tune(air2, 24), db=-26, pan=-0.08, room=0.45, vel=0.64, legato=0.99, glide=True, swell=0.15, lo=200, hi=6000)
    high = 'E5:1 G5:1 E5:1 | F#5:2 D5:1 | B4:1 D5:1 F#5:1 | G5:2 E5:1 | E5:1 D5:1 C5:1 | B4:2 G4:1 | A4:1 C5:1 E5:1 | D5:3'
    high2 = 'G5:1.5 E5:.5 G5:1 | A5:2 F#5:1 | F#5:1 D5:1 B4:1 | E5:2 G5:1 | G5:1 E5:1 C5:1 | D5:2 B4:1 | C5:1 B4:1 A4:1 | D5:3'
    p.add(71, tune(high, 48), db=-26, pan=0.15, room=0.45, vel=0.62, legato=0.98, swell=0.2)
    p.add(40, tune(high2, 72), db=-26, pan=-0.08, room=0.45, vel=0.7, legato=0.99, glide=True, swell=0.2, lo=200, hi=6000)
    p.add(71, tune('E4:3 | F#4:3 | D4:3 | G4:3 | E4:3 | D4:3 | E4:3 | F#4:3', 72), db=-33, pan=0.25, room=0.5, vel=0.46, legato=1.0)
    # both together, a third apart, to end with
    p.add(40, tune(air, 96) + tune(air2, 120), db=-26, pan=-0.12, room=0.45, vel=0.68, legato=0.99, swell=0.18, lo=200, hi=6000)
    p.add(71, tune('B4:2 G4:1 | D4:1 F#4:1 G4:1 | E4:2 G4:1 | G4:3 | G4:1 B4:1 D5:1 | C5:2 G4:1 | F#4:2 A4:1 | F#4:3 | B4:2 G4:1 | D4:1 F#4:1 G4:1 | G4:1 C5:1 E5:1 | B4:3 | G4:1 E4:1 G4:1 | G4:2 C5:1 | A4:1 F#4:1 F#4:1 | D4:3', 96), db=-31, pan=0.2, room=0.5, vel=0.55, legato=0.98)
    p.add(60, tune('G3+D4:6 | E3+C4:3 G3+D4:3 | G3+B3:3 E3+C4:3 | F#3+D4:6 | G3+D4:6 | E3+C4:3 G3+D4:3 | G3+B3:3 E3+C4:3 | F#3+D4:3 G3+B3:3', 96), db=-34, room=0.7, vel=0.45, hi=2600)
    p.add(0, [(bar * 3 + b, k, 0.2, v) for bar in range(16, 48) for b, k, v in ((0, 70, 0.3), (1, 70, 0.42), (2, 70, 0.36))], db=-35, pan=0.3, room=0.3, drums=True)
    write('CMI', p.loop(2.0, 6000), -19.5, 96)

    f = Piece('CMI-fight', 108, 8, 3)
    f.band = band
    f.add(116, [(bar * 3 + b, k, 0.5, v) for bar in range(8) for b, k, v in ((0, 43, 1), (1, 50, 0.6), (1.5, 50, 0.55), (2, 43, 0.75), (2.5, 50, 0.65))], db=-23, room=0.3)
    f.add(0, [(bar * 3 + i * 0.5, 38, 0.1, 0.55 if i in (2, 4) else 0.26) for bar in range(8) for i in range(6)] + [(0, 49, 2, 0.5), (12, 57, 2, 0.4)] + [(22 + i / 3, 47 - i, 0.3, 0.6 + 0.05 * i) for i in range(6)], db=-29, pan=0.1, room=0.35, drums=True)
    f.add(105, [(bar * 3 + i * 0.5, k, 0.4, 0.62 if i == 0 else 0.45) for bar in range(8) for i, k in enumerate((55, 62, 67, 62, 74, 62))], db=-33, pan=-0.3, room=0.2)
    f.add(44, [(bar * 3 + i * 0.5, k, 0.3, 0.75 if i % 3 == 0 else 0.5) for bar in range(8) for i in range(6) for k in (43, 50)], db=-30, room=0.3, hi=3400)
    return f


# ——— San Jose: a clear morning on the campus. Marimba, electric piano, a guitar in the sun ———
def san_jose(band):
    p = Piece('SJC', 100, 36, 4, swing=0.04)
    p.band = band
    a = ['D3 A3 C#4 F#4', 'E3 B3 D4 G#4', 'C#3 G#3 B3 E4', 'F#2 C#3 A3 E4']
    b = ['B2 F#3 A3 D4', 'E3 B3 D4 G#4', 'A2 E3 G#3 C#4', 'F#2 C#3 A3 E4', 'B2 F#3 A3 D4', 'C#3 G#3 B3 E4', 'D3 A3 C#4 F#4', 'E3 B3 D4 G#4']
    line = a + a + a + b + a + a + b
    p.chords(12, line, lambda c, bar: [(i * 0.5, k, 0.4, v) for i, k, v in ((0, c[2] + 12, 0.62), (1, c[3] + 12, 0.45), (3, c[1] + 12, 0.5), (4, c[3] + 12, 0.56), (6, c[2] + 12, 0.48), (7, c[1] + 24, 0.42))], db=-29, pan=-0.35, room=0.3)
    p.chords(4, line, lambda c, bar: [(b, k, l, v) for b, l, v in ((0, 1.4, 0.46), (1.5, 0.9, 0.36), (2.5, 1.4, 0.42)) for k in c[1:]], db=-32, pan=0.2, room=0.3, hi=5000)
    p.chords(33, line, lambda c, bar: [(0, c[0] if c[0] < 45 else c[0] - 12, 1.2, 0.72), (1.5, c[0] if c[0] < 45 else c[0] - 12, 0.4, 0.5), (2, c[1] - 12, 0.9, 0.6), (3.5, (c[0] if c[0] < 45 else c[0] - 12) + 12, 0.4, 0.45)] if bar >= 4 else [], db=-28, room=0.08, hi=2600)
    p.chords(48, line, lambda c, bar: [(0, k + 12, 4.05, 0.32) for k in c[1:]] if bar >= 12 else [], db=-34, room=0.6, hi=4500, legato=1.02, swell=0.25)
    song = 'F#5:.5 E5:.5 C#5:1 E5:1 A5:1 | G#5:1.5 E5:.5 B4:2 | E5:.5 F#5:.5 G#5:1 E5:1 B4:1 | C#5:3 -:1'
    song2 = 'F#5:.5 E5:.5 C#5:1 E5:1 A5:1 | B5:1.5 G#5:.5 E5:2 | E5:.5 F#5:.5 G#5:1 B5:1 G#5:1 | A5:3 -:1'
    p.add(24, tune(song, 16) + tune(song2, 32), db=-26, pan=0.05, room=0.35, vel=0.68, legato=1.0)
    lift = 'D5:1 F#5:1 A5:1 F#5:1 | G#5:1.5 F#5:.5 E5:2 | C#5:1 E5:1 G#5:1 B5:1 | A5:3 -:1 | B5:1.5 A5:.5 F#5:1 D5:1 | E5:1 G#5:1 B5:2 | A5:.5 F#5:.5 E5:1 F#5:1 A5:1 | B5:2 G#5:1 E5:1'
    p.add(73, tune(lift, 48), db=-26, pan=0.15, room=0.45, vel=0.64, legato=0.94, swell=0.15, hi=7000)
    p.add(24, tune(song, 80) + tune(song2, 96), db=-26, pan=0.05, room=0.35, vel=0.72, legato=1.0)
    p.add(11, tune('-:3 E6:.5 C#6:.5 | -:3 B5:.5 E6:.5 | -:3 G#5:.5 B5:.5 | -:2 E6:.5 C#6:.5 A5:1', 80) + tune('-:3 E6:.5 C#6:.5 | -:3 B5:.5 E6:.5 | -:3 G#5:.5 B5:.5 | -:2 E6:.5 C#6:.5 A5:1', 96), db=-33, pan=0.45, room=0.6, vel=0.5)
    p.add(73, tune(lift, 112), db=-28, pan=0.2, room=0.45, vel=0.66, legato=0.94, swell=0.15, hi=7000)
    p.add(24, tune(lift.replace('5:', '4:').replace('6:', '5:'), 112), db=-29, pan=-0.05, room=0.35, vel=0.6)
    kit = []
    for bar in range(4, 36):
        kit += [(bar * 4 + x, 36, 0.2, v) for x, v in ((0, 0.62), (1.5, 0.42), (2.5, 0.5))]
        kit += [(bar * 4 + x, 37, 0.2, 0.44) for x in (1, 3)]
        kit += [(bar * 4 + i * 0.5, 42, 0.1, 0.34 if i % 2 else 0.24) for i in range(8)]
        kit += [(bar * 4 + i * 0.25, 70, 0.1, 0.24 if i % 4 == 2 else 0.13) for i in range(16)]
    p.add(0, kit + [(bar * 4, 51, 1, 0.3) for bar in range(12, 36, 4)], db=-30, pan=0.08, room=0.18, drums=True)
    write('SJC', p.loop(1.8, 6500), -19.5, 96)

    f = Piece('SJC-fight', 100, 4, 4)
    f.band = band
    f.add(0, [(bar * 4 + x, 36, 0.2, 0.9) for bar in range(4) for x in (0, 0.75, 1.5, 2.25, 2.5, 3.5)] + [(bar * 4 + x, 38, 0.2, 0.8) for bar in range(4) for x in (1, 3)] + [(bar * 4 + i * 0.25, 42, 0.1, 0.5 if i % 2 == 0 else 0.32) for bar in range(4) for i in range(16)] + [(0, 49, 2, 0.6)] + [(15 + i * 0.25, 48 - 2 * i, 0.2, 0.8) for i in range(4)], db=-25, room=0.2, drums=True)
    f.add(38, [(bar * 4 + i * 0.25, 33 + n, 0.22, 0.72 if i % 4 == 0 else 0.52) for bar in range(4) for i, n in enumerate((0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 7, 0, 12, 7))], db=-29, room=0.06, hi=1800)
    f.add(44, [(bar * 4 + b, k, 0.24, 0.62) for bar in range(4) for b in (0, 0.75, 1.5, 2, 2.75, 3.5) for k in (57, 64)], db=-34, room=0.35, hi=4200)
    f.add(116, [(bar * 4 + b, 45, 0.5, v) for bar in range(4) for b, v in ((0, 0.9), (1.5, 0.6), (2.5, 0.7))], db=-27, room=0.3)
    return f


ALL = {'TPE': taipei, 'SEA': seattle, 'CMI': champaign, 'SJC': san_jose}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    band = Orchestra()
    for name in sys.argv[1:] or ALL:
        f = ALL[name](band)
        write(f'{name}-fight', f.loop(1.4, 5000), -21, 64, mono=True)
        print(name, 'done')

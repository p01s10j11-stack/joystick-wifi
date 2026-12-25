"""Imersão: ouve o som do PC, reconhece explosão, batida, tiro e motor, e avisa o celular."""
import asyncio, ctypes, sys, threading, time

RATE, N = 48000, 1024  # blocos de ~21 ms

class Detector:
    def __init__(self, sens=5):
        self.floor = .006 * (11 - max(1, min(10, int(sens))))
        self.avg = self.floor / 2
        self.last = self.motor = -9.0
        self.tail = None  # impacto grave aguardando confirmar se é explosão

    def feed(self, x, now):
        import numpy as np
        vol = float(np.sqrt(np.mean(x * x)))
        p = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
        total = float(p[1:].sum()) + 1e-12
        low, high = float(p[1:6].sum()) / total, float(p[43:].sum()) / total  # <260 Hz e >2 kHz
        out = None
        if self.tail:
            start, peak, loud = self.tail
            loud += vol > peak * .35 and low > .35
            self.tail = (start, peak, loud)
            if now - start >= .2:  # som grave que continua forte = explosão
                self.tail = None
                if loud >= 6: out = ("explosao", min(1, peak * 3))
        if not out and vol > max(self.floor, self.avg * 2) and now - self.last > .12:
            self.last = now
            if high > .45: out = ("tiro", min(1, vol * 4))
            else:
                out = ("batida", min(1, vol * 3))
                if low > .5: self.tail = (now, vol, 0)
        elif not out and low > .6 and vol > self.floor and now - self.motor > .25 and now - self.last > .4:
            self.motor = now
            out = ("motor", min(1, vol * 4))
        self.avg += (vol - self.avg) * .08
        return out

def start(ws, sens):
    stop, loop = threading.Event(), asyncio.get_running_loop()
    def send(**d):
        if not ws.closed: asyncio.run_coroutine_threadsafe(ws.send_json({"t": "rumble", **d}), loop)
    def run():
        try:
            if sys.platform == "win32": ctypes.windll.ole32.CoInitialize(None)
            import soundcard as sc
            mic = sc.get_microphone(str(sc.default_speaker().name), include_loopback=True)
            det = Detector(sens)
            with mic.recorder(samplerate=RATE, channels=1, blocksize=N) as rec:
                while not stop.is_set() and not ws.closed:
                    hit = det.feed(rec.record(numframes=N)[:, 0], time.monotonic())
                    if hit: send(kind=hit[0], p=hit[1])
        except Exception as e:
            send(error=str(e))
    threading.Thread(target=run, daemon=True).start()
    return stop

def absolute(mouse, x, y):
    x, y = max(0, min(1, float(x))), max(0, min(1, float(y)))
    if sys.platform == "win32":
        u = ctypes.windll.user32
        u.SetCursorPos(int(x * (u.GetSystemMetrics(0) - 1)), int(y * (u.GetSystemMetrics(1) - 1)))

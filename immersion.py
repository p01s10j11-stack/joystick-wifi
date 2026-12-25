"""Imersão: ouve o som do PC (loopback) e manda pulsos de vibração. Também o toque direto na tela."""
import asyncio, ctypes, sys, threading, time

def start(ws, sens):
    stop, loop = threading.Event(), asyncio.get_running_loop()
    def send(**d):
        if not ws.closed: asyncio.run_coroutine_threadsafe(ws.send_json({"t": "rumble", **d}), loop)
    def run():
        try:
            if sys.platform == "win32": ctypes.windll.ole32.CoInitialize(None)
            import numpy as np, soundcard as sc
            mic = sc.get_microphone(str(sc.default_speaker().name), include_loopback=True)
            k = 11 - max(1, min(10, int(sens)))  # sensível = limite menor
            bass_avg = vol_avg = last = 0.0
            with mic.recorder(samplerate=48000, channels=1, blocksize=1024) as rec:
                while not stop.is_set() and not ws.closed:
                    x = rec.record(numframes=1024)[:, 0]
                    bass = float(np.linalg.norm(np.abs(np.fft.rfft(x))[1:5]) / 512)  # ~47 a 190 Hz
                    vol = float(np.sqrt(np.mean(x * x)))
                    now = time.monotonic()
                    if now - last > .11:
                        if bass > max(.012 * k, bass_avg * 1.6):
                            send(kind="grave", p=min(1, bass * 4)); last = now
                        elif vol > max(.025 * k, vol_avg * 1.8):
                            send(kind="alto", p=min(1, vol * 3)); last = now
                    bass_avg += (bass - bass_avg) * .05
                    vol_avg += (vol - vol_avg) * .05
        except Exception as e:
            send(error=str(e))
    threading.Thread(target=run, daemon=True).start()
    return stop

def absolute(mouse, x, y):
    x, y = max(0, min(1, float(x))), max(0, min(1, float(y)))
    if sys.platform == "win32":
        u = ctypes.windll.user32
        u.SetCursorPos(int(x * (u.GetSystemMetrics(0) - 1)), int(y * (u.GetSystemMetrics(1) - 1)))

"""Extras do PC: volume, saída de som, janela ativa, microfone e câmera (Windows)."""
import ctypes, io, json, sys

def audio(d):
    try:
        from pycaw.pycaw import AudioUtilities as A
        speakers = A.GetSpeakers()
        vol = speakers.EndpointVolume
        if d["t"] == "vol": vol.SetMasterVolumeLevelScalar(max(0, min(1, d["v"] / 100)), None)
        if d["t"] == "out": A.SetDefaultDevice(d["id"])
        speakers = A.GetSpeakers()
        outs = [{"id": x.id, "name": x.FriendlyName, "on": x.id == speakers.id} for x in A.GetAllDevices(0, 1)]
        return {"t": "audio", "v": round(speakers.EndpointVolume.GetMasterVolumeLevelScalar() * 100), "outs": outs}
    except Exception as e:
        return {"t": "audio", "error": str(e)}

def window():
    title = ""
    if sys.platform == "win32":
        u = ctypes.windll.user32
        buf = ctypes.create_unicode_buffer(200)
        u.GetWindowTextW(u.GetForegroundWindow(), buf, 200)
        title = buf.value
    return {"t": "win", "title": title}

class Mic:  # toca no cabo virtual, que vira microfone no Windows
    def __init__(self):
        import sounddevice as sd
        dev = next((i for i, d in enumerate(sd.query_devices())
                    if "CABLE Input" in d["name"] and d["max_output_channels"]), None)
        if dev is None: raise RuntimeError("Instale o VB-Cable no PC")
        info = sd.query_devices(dev)
        self.s = sd.RawOutputStream(samplerate=16000, channels=1, dtype="int16", device=dev, latency="low",
            extra_settings=sd.WasapiSettings(auto_convert=True) if "WASAPI" in sd.query_hostapis(info["hostapi"])["name"] else None)
        self.s.start()
    def send(self, data): self.s.write(data)
    def close(self): self.s.close()

class Cam:  # precisa da câmera virtual do OBS
    def __init__(self):
        import numpy, pyvirtualcam
        from PIL import Image
        self.np, self.img = numpy, Image
        self.c = pyvirtualcam.Camera(width=640, height=480, fps=15)
    def send(self, data):
        frame = self.img.open(io.BytesIO(data)).convert("RGB").resize((640, 480))
        self.c.send(self.np.asarray(frame))
    def close(self): self.c.close()

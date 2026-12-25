"""Joystick WiFi: rode no PC ->  python server.py
Instale antes:  pip install aiohttp pynput cryptography qrcode"""
import asyncio, ctypes, datetime, json, os, random, socket, ssl, subprocess, sys, time, webbrowser
import psutil
import server_media as sm
import update as up
import immersion
import screen
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from aiohttp import web
from pynput.keyboard import Controller as KB, Key
from pynput.mouse import Controller as MS, Button

BASE = Path(__file__).parent
PORT, BEACON = 8765, 8766
NAME = socket.gethostname()
kb, ms, peers, fails = KB(), MS(), {}, {}

pin_file = BASE / "pin.txt"
if not pin_file.exists():
    pin_file.write_text(str(random.SystemRandom().randint(100000, 999999)))
PIN = pin_file.read_text().strip()

def my_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()

def make_cert():
    cert, key = BASE / "cert.pem", BASE / "key.pem"
    if not cert.exists():
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        k = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        n = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "joystick")])
        now = datetime.datetime.now(datetime.timezone.utc)
        c = (x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(k.public_key())
             .serial_number(x509.random_serial_number()).not_valid_before(now)
             .not_valid_after(now + datetime.timedelta(days=365)).sign(k, hashes.SHA256()))
        cert.write_bytes(c.public_bytes(serialization.Encoding.PEM))
        key.write_bytes(k.private_bytes(serialization.Encoding.PEM,
            serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(cert, key)
    return ctx

def key_of(name):
    if len(name) == 1:
        return name.lower()
    return getattr(Key, name, None)

def press(name, down, held):
    if name.startswith("mouse_"):
        obj, k = ms, getattr(Button, name[6:], None)
    elif name.startswith("wheel_"):
        if down: ms.scroll(0, 1 if name.endswith("up") else -1)
        return
    else:
        obj, k = kb, key_of(name)
    if k is None: return
    if down:
        obj.press(k); held[name] = (obj, k)
    elif held.pop(name, None):
        obj.release(k)

def move(dx, dy):
    if sys.platform == "win32":  # movimento relativo, funciona em jogos
        ctypes.windll.user32.mouse_event(1, dx, dy, 0, 0)
    else:
        ms.move(dx, dy)

def system(a):  # somente ações desta lista
    if a == "browser": return webbrowser.open("https://www.google.com")
    if sys.platform != "win32": return
    if a == "lock": ctypes.windll.user32.LockWorkStation()
    elif a == "sleep": ctypes.windll.powrprof.SetSuspendState(0, 0, 0)
    elif a == "shutdown": subprocess.run(["shutdown", "/s", "/t", "60"])
    elif a == "restart": subprocess.run(["shutdown", "/r", "/t", "60"])
    elif a == "cancel": subprocess.run(["shutdown", "/a"])
    elif a in ("explorer", "calc", "taskmgr", "notepad"): os.startfile(a + ".exe")

def stats():
    b = psutil.sensors_battery()
    return {"t": "stats", "cpu": psutil.cpu_percent(), "ram": psutil.virtual_memory().percent,
            "bat": round(b.percent) if b else None}

def com():
    try:
        import comtypes; comtypes.CoInitialize()
    except (ImportError, OSError): pass
audio_thread = ThreadPoolExecutor(1, initializer=com)
async def sound(ws, d):
    r = await asyncio.get_running_loop().run_in_executor(audio_thread, sm.audio, d)
    if d["t"] != "vol" and not ws.closed: await ws.send_json(r)

async def ws_handler(req):
    ws = web.WebSocketResponse(heartbeat=10, max_msg_size=16384, compress=False)
    await ws.prepare(req)
    held, ok, ip = {}, False, req.remote
    rumble = None
    try:
        async for msg in ws:
            d = json.loads(msg.data)
            t = d.get("t")
            if not ok:
                if fails.get(ip, 0) >= 10: break
                ok = t == "auth" and str(d.get("pin")) == PIN
                if not ok:
                    fails[ip] = fails.get(ip, 0) + 1
                    await asyncio.sleep(1)
                if ok: fails.pop(ip, None)
                await ws.send_json({"t": "auth", "ok": ok, "name": NAME})
                continue
            if t == "rumble":
                if rumble: rumble.set()
                rumble = immersion.start(ws, d.get("s", 5)) if d.get("on") else None
            elif t == "abs": immersion.absolute(ms, d["x"], d["y"])
            elif t == "k": press(d["k"], d["d"], held)
            elif t == "m": move(int(d["x"]), int(d["y"]))
            elif t == "s": ms.scroll(0, d["y"])
            elif t == "text": kb.type(d["v"][:2000])
            elif t == "edit":  # corretor: apaga e reescreve em ordem
                for _ in range(min(int(d["del"]), 2000)):
                    kb.tap(Key.backspace)
                kb.type(d["ins"][:2000])
            elif t == "sys":
                try: system(d["a"])
                except OSError as e: print("Falha:", e)
            elif t == "stats": await ws.send_json(stats())
            elif t in ("audio", "vol", "out"): asyncio.create_task(sound(ws, d))
            elif t == "win": await ws.send_json(sm.window())
            elif t == "ping": await ws.send_json({"t": "pong", "at": d["at"]})
    finally:  # solta tudo se a conexão cair
        if rumble: rumble.set()
        for obj, k in held.values():
            obj.release(k)
    return ws

async def media_handler(req):  # microfone e câmera
    ws = web.WebSocketResponse(heartbeat=10, max_msg_size=512 * 1024)
    await ws.prepare(req)
    ip, dev = req.remote, None
    try:
        first = await ws.receive(timeout=10)
        if fails.get(ip, 0) >= 10 or first.data != PIN:
            fails[ip] = fails.get(ip, 0) + 1
            await asyncio.sleep(1)
            await ws.send_str("PIN incorreto")
            return ws
        try:
            dev = sm.Mic() if req.query.get("kind") == "mic" else sm.Cam()
        except Exception as e:
            await ws.send_str(f"Não foi possível iniciar: {e}")
            return ws
        await ws.send_str("ok")
        loop = asyncio.get_running_loop()
        async for msg in ws:
            if msg.type == web.WSMsgType.BINARY:
                await loop.run_in_executor(None, dev.send, msg.data)
    finally:
        if dev: dev.close()
        await ws.close()
    return ws

async def screen_handler(req):
    ws = web.WebSocketResponse(heartbeat=10, max_msg_size=1024, compress=False)
    await ws.prepare(req)
    ip = req.remote
    first = await ws.receive(timeout=10)
    if fails.get(ip, 0) >= 10 or first.data != PIN:
        fails[ip] = fails.get(ip, 0) + 1
        await asyncio.sleep(1)
        await ws.close()
        return ws
    async for _ in ws:
        try:
            await ws.send_bytes(await asyncio.get_running_loop().run_in_executor(None, screen.grab))
        except Exception as e:
            if not ws.closed: await ws.send_str(f"Tela indisponível: {e}")
    return ws

async def update_handler(req):
    ip = req.remote
    if fails.get(ip, 0) >= 10 or req.headers.get("X-PIN") != PIN:
        fails[ip] = fails.get(ip, 0) + 1
        await asyncio.sleep(1)
        return web.json_response({"error": "PIN incorreto"}, status=403)
    loop = asyncio.get_running_loop()
    try:
        if req.path == "/update/check":
            return web.json_response(await loop.run_in_executor(None, up.check))
        if req.path == "/update/github":
            data = await loop.run_in_executor(None, up.download)
            source = "GitHub " + up.repo()
        else:
            data, source = await req.read(), f"zip enviado por {ip}"
        await loop.run_in_executor(None, up.install, data, source)
    except Exception as e:
        return web.json_response({"error": str(e)}, status=400)
    loop.call_later(1, os._exit, 42)  # iniciar.bat abre de novo
    return web.json_response({"installed": True})

async def devices(req):
    now = time.time()
    found = [{"ip": i, "name": n} for i, (n, at) in peers.items() if now - at < 8]
    return web.json_response({"name": NAME, "others": found})

class Beacon(asyncio.DatagramProtocol):
    def datagram_received(self, data, addr):
        if data.startswith(b"JOY:") and addr[0] != my_ip():
            peers[addr[0]] = (data[4:64].decode(errors="ignore"), time.time())

async def announce(app):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
    s.bind(("", BEACON))
    s.setblocking(False)
    tr, _ = await asyncio.get_running_loop().create_datagram_endpoint(Beacon, sock=s)
    async def loop():
        while True:
            try: tr.sendto(f"JOY:{NAME}".encode(), ("255.255.255.255", BEACON))
            except OSError: pass
            await asyncio.sleep(3)
    app["task"] = asyncio.create_task(loop())

async def index(r): return web.FileResponse(BASE / "web" / "index.html")
app = web.Application(client_max_size=up.LIMIT)
app.add_routes([web.get("/", index), web.get("/ws", ws_handler), web.get("/devices", devices), web.get("/media", media_handler), web.get("/screen", screen_handler), web.post("/update", update_handler),
                web.get("/update/check", update_handler), web.post("/update/github", update_handler),
                web.static("/web", BASE / "web")])
async def no_cache(req, resp):  # o celular sempre carrega a versão nova
    resp.headers["Cache-Control"] = "no-cache"
    resp.headers["X-Frame-Options"] = "DENY"  # impede o app dentro de outro site
    resp.headers["X-Content-Type-Options"] = "nosniff"
app.on_response_prepare.append(no_cache)
app.on_startup.append(announce)

url = f"https://{my_ip()}:{PORT}/#{PIN}"
print(f"\nLink fixo (salve este):\n  https://{NAME.lower()}.local:{PORT}/\nSe ele não abrir, use o QR code ou:\n  {url}\nPIN: {PIN}\n")
try:
    import qrcode
    q = qrcode.QRCode(border=2); q.add_data(url); q.print_ascii(invert=True)
except Exception:
    print("(instale qrcode para ver o QR)")
web.run_app(app, port=PORT, ssl_context=make_cert(), print=None)

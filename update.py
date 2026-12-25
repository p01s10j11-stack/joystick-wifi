"""Atualização por zip ou GitHub. Toda instalação exige confirmação no PC."""
import ctypes, io, json, shutil, sys, urllib.request, zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).parent
FILES = {"server.py", "server_media.py", "update.py", "requirements.txt",
         "requirements-extras.txt", "VERSION", "README.md", "LEIA-ME.txt"}
LIMIT = 20 * 1024 * 1024

def version(): return (ROOT / "VERSION").read_text().strip()
def repo():
    try: return json.loads((ROOT / "update.json").read_text())["repo"].strip()
    except (OSError, ValueError, KeyError): return ""

def fetch(url):
    with urllib.request.urlopen(url, timeout=20) as r:
        data = r.read(LIMIT + 1)
    if len(data) > LIMIT: raise ValueError("Arquivo grande demais")
    return data

def check():
    if not repo(): raise ValueError("Preencha o repositório em update.json no PC")
    new = fetch(f"https://raw.githubusercontent.com/{repo()}/main/VERSION").decode().strip()
    return {"current": version(), "latest": new, "newer": new != version()}

def download(): return fetch(f"https://github.com/{repo()}/archive/refs/heads/main.zip")

def confirm(source):
    text = f"Instalar atualização do Joystick WiFi?\nOrigem: {source}\nSó aceite se foi você que pediu."
    if sys.platform == "win32":  # padrão é "Não"
        return ctypes.windll.user32.MessageBoxW(0, text, "Joystick WiFi", 0x4 | 0x30 | 0x100 | 0x40000) == 6
    return input(text + " (s/N) ").lower() == "s"

def install(data, source):
    z = zipfile.ZipFile(io.BytesIO(data))
    roots = [n[:-len("server.py")] for n in z.namelist() if n.endswith("server.py")]
    if not roots: raise ValueError("Esse zip não é do Joystick WiFi")
    base, files = min(roots, key=len), {}
    if sum(i.file_size for i in z.infolist()) > LIMIT: raise ValueError("Arquivo grande demais")
    for name in z.namelist():
        if not name.startswith(base) or name.endswith("/"): continue
        rel = name[len(base):]
        parts = PurePosixPath(rel).parts
        safe = ".." not in parts and "\\" not in rel and ":" not in rel
        if safe and (rel in FILES or (len(parts) > 1 and parts[0] == "web")):
            files[rel] = z.read(name)
    if "web/index.html" not in files: raise ValueError("Faltam os arquivos do app")
    for rel, content in files.items():
        if rel.endswith(".py"): compile(content, rel, "exec")
    if not confirm(source): raise ValueError("Atualização recusada no PC")
    for rel, content in files.items():
        target = ROOT / rel
        if target.exists():
            old = ROOT / "backup" / rel
            old.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(target, old)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)

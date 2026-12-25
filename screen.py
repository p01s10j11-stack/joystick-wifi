"""Tela do PC ao vivo: envia um quadro JPEG só quando o celular pede (não acumula atraso)."""
import asyncio, io

def grab():
    from PIL import ImageGrab
    img = ImageGrab.grab().convert("RGB")
    img.thumbnail((1100, 1100))
    out = io.BytesIO()
    img.save(out, "JPEG", quality=55)
    return out.getvalue()

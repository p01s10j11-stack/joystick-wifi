# Joystick WiFi

O celular vira controle, teclado e touchpad do PC pela rede local.

## Instalar
1. Instale o Python no PC.
2. Baixe o projeto e abra `iniciar.bat` (Windows).
3. Leia o QR code com o celular, no mesmo WiFi.

## Atualizações
Em `update.json`, escreva `usuario/repositorio`. A cada versão nova, mude o número em `VERSION` na branch `main`.
O PC sempre pede confirmação antes de instalar.

## Extras (Windows)
Microfone: VB-Cable. Câmera: OBS Studio.

Nunca publique `pin.txt`, `key.pem` ou `cert.pem`.

## Modo de teste na web
No GitHub, em Settings > Pages, escolha "GitHub Actions" como origem.
O endereço publicado abre o app para configurar e testar sem PC. Ele não controla o computador,
e o que você salvar nele fica separado do app aberto pelo PC.

@echo off
cd /d "%~dp0"
:inicio
python -m pip install -q -r requirements.txt
python -m pip install -q -r requirements-extras.txt
python server.py
if %errorlevel%==42 goto inicio
pause

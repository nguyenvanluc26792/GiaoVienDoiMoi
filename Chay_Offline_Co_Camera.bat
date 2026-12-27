@echo off
title Giao Vien Doi Moi Offline (Co Camera & AI)
cd /d "%~dp0"
echo Dang khoi dong may chu cuc bo tai http://localhost:8080 ...
start "" "http://localhost:8080"
python -m http.server 8080 --bind 127.0.0.1
pause

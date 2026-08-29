@echo off
title DataLab OS
cd /d "%~dp0docs"
echo.
echo   DataLab OS - servidor local
echo   ---------------------------
echo   Abra no navegador:  http://localhost:5599
echo.
echo   Para instalar como app: menu do Chrome  ^>  Instalar aplicativo
echo   Feche esta janela para desligar o servidor.
echo.
start "" http://localhost:5599
npx --yes http-server . -p 5599 -c-1

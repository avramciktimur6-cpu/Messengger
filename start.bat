@echo off
title Messenger
:start
cd /d "%~dp0"
echo Starting Messenger...
npm run dev
echo.
echo Server stopped. Restarting in 5 seconds...
timeout /t 5 /nobreak >nul
goto start

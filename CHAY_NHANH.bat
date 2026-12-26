@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   HE THONG QUAN LY NHA TRO BAY HANH - KHOI CHAY
echo ====================================================
if not exist "node_modules" (
  echo Dang cai dat thu vien Node.js lan dau...
  call npm install
)
echo Dang khoi chay server tai http://localhost:3000 ...
start "" http://localhost:3000
node server.js
pause

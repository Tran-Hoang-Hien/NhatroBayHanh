@echo off
cd /d "%~dp0"
echo ======================================================
echo   HE THONG QUAN LY NHA TRO BAY HANH - CHAY NHANH
echo ======================================================
if not exist "server.js" (
  echo [LOI] Khong tim thay server.js!
  echo Vui long GIAI NEN ^(Extract All^) file .zip ra thu muc truoc khi bam CHAY_NHANH.bat.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] May chua cai Node.js. Vui long tai Node.js tai https://nodejs.org/
  pause
  exit /b 1
)
if not exist "node_modules\express" (
  echo Dang cai dat thu vien ^(npm install^)...
  call npm install
  if errorlevel 1 (
    echo [LOI] Khong cai duoc thu vien npm. Kiem tra ket noi mang!
    pause
    exit /b 1
  )
)
echo.
echo Dang khoi dong server tai http://localhost:3000 ...
echo Tai khoan Chu tro:    CT001 / 123456
echo Tai khoan Khach thue: KH001 / 123456
echo ^(Khong tat cua so den nay khi dang su dung web^)
echo.
start /b "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000/MHDangNhap.html"
node server.js
echo.
echo Server da dung. Neu bi bao loi cong 3000 dang ban, hay tat cua so server cu roi chay lai.
pause

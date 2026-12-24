@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
call npm install
if errorlevel 1 ( pause & exit /b 1 )
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run dev
pause

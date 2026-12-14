@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo   Little Wildling - Windows Installer Build
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the current LTS from https://nodejs.org/ then run this file again.
  pause
  exit /b 1
)
echo Installing build dependencies (first run requires internet)...
call npm install
if errorlevel 1 goto failed
echo Building the Windows installer...
call npm run dist:win
if errorlevel 1 goto failed
echo.
echo SUCCESS! Installer created in the release folder.
start "" "%~dp0release"
pause
exit /b 0
:failed
echo.
echo BUILD FAILED. Please check the error messages above.
pause
exit /b 1

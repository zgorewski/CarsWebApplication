@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Brak Node.js - zainstaluj wersje LTS z https://nodejs.org & start https://nodejs.org & pause & exit /b 1)
echo Start Cars.API (http://localhost:5050) w osobnym oknie...
call ..\scripts\ensure-secrets.cmd
start "Cars.API" cmd /k dotnet run --project ..\Cars.API --launch-profile http
if not exist node_modules call npm install
echo Frontend: http://localhost:5173
call npm start
pause

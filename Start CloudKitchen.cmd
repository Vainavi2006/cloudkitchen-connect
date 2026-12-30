@echo off
cd /d "%~dp0"
echo Starting CloudKitchen Connect on this Windows laptop...
docker start cloudkitchen-connect-db >nul 2>&1
if errorlevel 1 (
  echo PostgreSQL container could not start. Open Docker Desktop and retry.
  pause
  exit /b 1
)
curl.exe -fsS http://localhost:5178/api/health >nul 2>&1
if not errorlevel 1 goto open
echo Keep the CloudKitchen server window open while using the application.
start "CloudKitchen server" cmd /k "npm.cmd run dev"
for /l %%I in (1,1,20) do (
  timeout /t 1 /nobreak >nul
  curl.exe -fsS http://localhost:5178/api/health >nul 2>&1
  if not errorlevel 1 goto open
)
echo The web server is not ready yet. Check the CloudKitchen server window.
pause
exit /b 1
:open
start "" http://localhost:5178/

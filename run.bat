@echo off
setlocal
title SPEN Launcher
cd /d "%~dp0"

echo.
echo  ================================================
echo    SPEN - Global Intelligence Dashboard
echo    "Securing Tomorrow's World, Today"
echo  ================================================
echo.

:: ---- Check Node.js ----
where node >nul 2>nul
if errorlevel 1 (
    echo  [ERROR] Node.js is not installed or not on PATH.
    echo          Install Node.js 20+ from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: ---- First-run dependency install ----
if not exist "server\node_modules" (
    echo  [SETUP] Installing server dependencies ^(first run only^)...
    pushd server
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        popd
        echo  [ERROR] Server npm install failed.
        pause
        exit /b 1
    )
    popd
)

if not exist "client\node_modules" (
    echo  [SETUP] Installing client dependencies ^(first run only^)...
    pushd client
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        popd
        echo  [ERROR] Client npm install failed.
        pause
        exit /b 1
    )
    popd
)

:: ---- Optional: check for Ollama (AI assistant) ----
where ollama >nul 2>nul
if errorlevel 1 (
    echo  [INFO]  Ollama not found - the AI assistant will show a setup message.
    echo          Optional: install from https://ollama.com then run: ollama pull llama3.2
) else (
    echo  [OK]    Ollama detected - AI assistant enabled ^(model: llama3.2^).
)

:: ---- Launch both servers in their own windows ----
echo  [START] API server      - http://localhost:5000
start "SPEN - API Server (port 5000)" /d "%~dp0server" cmd /k "npm run dev"

echo  [START] Client          - http://localhost:5173
start "SPEN - Client (port 5173)" /d "%~dp0client" cmd /k "npm run dev"

:: ---- Open the app in the default browser ----
echo  [WAIT]  Opening browser in 8 seconds...
timeout /t 8 /nobreak >nul
start "" http://localhost:5173

echo.
echo  SPEN Dashboard is running.
echo    - App:  http://localhost:5173
echo    - API:  http://localhost:5000/api/health
echo.
echo  To stop: close the two "SPEN" windows.
echo  This launcher window can be closed now.
echo.
pause

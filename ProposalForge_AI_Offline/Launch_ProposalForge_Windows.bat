@echo off
setlocal EnableExtensions
title ProposalForge AI — Offline Launcher

set "BASE_DIR=%~dp0"
set "APP_FILE=%BASE_DIR%app\index.html"

if not exist "%APP_FILE%" (
    powershell -NoProfile -Command "Add-Type -AssemblyName PresentationFramework;[System.Windows.MessageBox]::Show('Could not find app\index.html. Please extract the entire ZIP folder before launching.','ProposalForge AI')" 2>nul
    if errorlevel 1 echo ERROR: Could not find app\index.html & pause
    exit /b 1
)

set "APP_URL=file:///%APP_FILE:\=/%"
set "APP_URL=%APP_URL: =%%20%"

:: Prefer clean standalone Desktop App window (--app) via Edge or Chrome
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%" --window-size=1480,920
    exit /b 0
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%" --window-size=1480,920
    exit /b 0
)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%APP_URL%" --window-size=1480,920
    exit /b 0
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app="%APP_URL%" --window-size=1480,920
    exit /b 0
)
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --app="%APP_URL%" --window-size=1480,920
    exit /b 0
)

:: Fallback to default Windows web browser
start "" "%APP_FILE%"
exit /b 0

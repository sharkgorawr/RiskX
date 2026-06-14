@echo off
setlocal

set "SITE_DIR=%~dp0"
set "SITE_FILE=%SITE_DIR%index.html"

if not exist "%SITE_FILE%" (
  echo index.html file was not found.
  echo Please keep run_site.bat in the same folder as index.html.
  pause
  exit /b 1
)

start "" "%SITE_FILE%"

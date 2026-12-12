@echo off
setlocal DisableDelayedExpansion
if "%~1"=="" goto picker
node "%~dp0tools\upscale\cli.mjs" -- %*
goto done
:picker
powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0tools\upscale\Pick-Media.ps1"
:done
set "result=%errorlevel%"
if "%result%"=="0" if not defined SINE_NO_PAUSE if exist "%~dp0.asset-pipeline\upscaled\" start "" explorer.exe "%~dp0.asset-pipeline\upscaled"
echo.
if not defined SINE_NO_PAUSE pause
exit /b %result%

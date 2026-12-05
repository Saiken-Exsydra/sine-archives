@echo off
setlocal
cd /d "%~dp0"
if exist node_modules\.bin\vite.cmd if exist node_modules\motion\package.json goto serve
call npm.cmd ci
if errorlevel 1 goto failed
:serve
node tools\start-local.mjs
if errorlevel 1 goto failed
pause
exit /b 0
:failed
pause
exit /b 1

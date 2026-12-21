@echo off
setlocal
cd /d "%~dp0"
if not exist frontend\node_modules call npm ci --prefix frontend
if errorlevel 1 exit /b 1
if not exist backend\target\jobportal.jar (
  pushd backend
  call mvnw.cmd package
  if errorlevel 1 exit /b 1
  popd
)
start "Job Portal API" pwsh -NoExit -File "%~dp0start-api.ps1"
call npm run dev --prefix frontend -- --open

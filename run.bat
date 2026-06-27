@echo off
setlocal enabledelayedexpansion
REM run.bat — one-shot setup + start script for the Next Window MERN app (Windows).
REM
REM Usage:
REM   run.bat            full setup + start
REM   run.bat --no-seed   setup + start, but skip seeding even on first run

cd /d "%~dp0"

set SKIP_SEED=0
for %%A in (%*) do (
  if "%%A"=="--no-seed" set SKIP_SEED=1
)

echo ==> Checking Node.js...
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install Node 18+ from https://nodejs.org and re-run.
  exit /b 1
)

if exist "server\node_modules" (
  echo ==> Server dependencies already installed, skipping.
) else (
  echo ==> Installing server dependencies...
  pushd server
  call npm install
  popd
  if errorlevel 1 exit /b 1
)

if exist "client\node_modules" (
  echo ==> Client dependencies already installed, skipping.
) else (
  echo ==> Installing client dependencies ^(this can take a couple minutes^)...
  pushd client
  call npm install
  popd
  if errorlevel 1 exit /b 1
)

if not exist "server\.env" (
  echo ==> Creating server\.env from .env.example...
  copy /Y "server\.env.example" "server\.env" >nul
  echo IMPORTANT: open server\.env and set MONGODB_URI before continuing.
  echo   - Easiest option: free MongoDB Atlas cluster -^> https://www.mongodb.com/cloud/atlas/register
  echo   - Or local MongoDB: install it and use mongodb://localhost:27017/next-window
)
if not exist "client\.env" (
  echo ==> Creating client\.env from .env.example...
  copy /Y "client\.env.example" "client\.env" >nul
)

if "%SKIP_SEED%"=="1" (
  echo ==> Skipping seed step ^(--no-seed passed^).
) else (
  if exist ".seeded" (
    echo ==> Demo data already seeded previously, skipping.
    goto afterseed
  )
  echo ==> Seeding demo neighborhood and users...
  pushd server
  call npm run seed
  set SEED_RESULT=!errorlevel!
  popd
  if !SEED_RESULT! neq 0 (
    echo Seeding failed — check the MongoDB connection error above, fix server\.env, then re-run run.bat
    exit /b 1
  )
  echo seeded > .seeded
)
:afterseed

echo ==> Starting API ^(http://localhost:5000^) and React app ^(http://localhost:3000^)...
echo.
echo Demo login ^(password: password123 for all^):
echo   admin@example.com   ^(society admin^)
echo   priya@example.com   ^(verified resident^)
echo   arjun@example.com   ^(claimed, not yet verified^)
echo.
echo Two new windows will open for the server and client. Close them to stop.
echo.

start "Next Window - API server" cmd /k "cd server && npm run dev"
start "Next Window - React app" cmd /k "cd client && npm start"

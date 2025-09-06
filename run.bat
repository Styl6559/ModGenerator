@echo off
REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b
)

REM Run mod_generator.js with Node.js
pushd JScomponents
node mod_generator.js
popd
REM Move all XML files from JScomponents to Your_mod(N) in main directory
setlocal enabledelayedexpansion
set "modfolder=Your_mod"
set "n=2"
if exist "!modfolder!" (
    :findnext
    if exist "!modfolder!(%n%)" (
        set /a n+=1
        goto findnext
    )
    set "modfolder=!modfolder!(%n%)"
)
mkdir "!modfolder!"
move JScomponents\*.xml "!modfolder!" >nul 2>nul
endlocal
pause

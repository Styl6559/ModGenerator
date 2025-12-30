@echo off
REM Run script for ModGenerator (Windows)
REM This script builds and runs the ModGenerator application

setlocal enabledelayedexpansion

echo.
echo ========================================
echo ModGenerator - Mod Generator Tool (C++)
echo ========================================
echo.

REM Check if CMake is installed
where cmake >nul 2>nul
if %ERRORLEVEL% neq 0 (
echo Error: CMake is not installed or not in PATH
echo Please install CMake from https://cmake.org/download/
pause
exit /b 1
)

REM Create and navigate to build directory
if not exist "build" (
echo Creating build directory...
mkdir build
)

cd build

REM Configure the project if not already configured
if not exist "CMakeCache.txt" (
echo Configuring project with CMake...
cmake .. -G "Visual Studio 17 2022" -A x64

if !ERRORLEVEL! neq 0 (
echo Error: CMake configuration failed
pause
exit /b 1
)
)

REM Build the project
echo Building project...
cmake --build . --config Release

if !ERRORLEVEL! neq 0 (
echo Error: Build failed
pause
exit /b 1
)

echo.
echo Build completed successfully!
echo Running ModGenerator...
echo.

REM Run the executable
.\bin\Release\ModGenerator.exe

echo.
echo Application closed.
echo.

REM Return to original directory
cd ..
pause

@echo off
REM Build script for ModGenerator (Windows)
REM This script uses CMake to configure and build the project

setlocal enabledelayedexpansion

echo.
echo ========================================
echo ModGenerator C++ Build Script (Windows)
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

REM Display CMake version
echo CMake version:
cmake --version
echo.

REM Create build directory if it doesn't exist
if not exist "build" (
echo Creating build directory...
mkdir build
)

REM Navigate to build directory
cd build

REM Configure the project with CMake
echo Configuring project with CMake...
cmake .. -G "Visual Studio 17 2022" -A x64

if %ERRORLEVEL% neq 0 (
echo Error: CMake configuration failed
pause
exit /b 1
)

REM Build the project
echo.
echo Building project...
cmake --build . --config Release

if %ERRORLEVEL% neq 0 (
echo Error: Build failed
pause
exit /b 1
)

echo.
echo ========================================
echo Build completed successfully!
echo ========================================
echo.
echo Executable location: build\bin\Release\ModGenerator.exe
echo.
cd ..
pause

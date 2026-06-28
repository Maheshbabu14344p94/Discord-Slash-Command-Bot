@echo off
echo ===================================================
echo Building Nebula Command Center for Production...
echo ===================================================
call npm run build
if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Build failed. Please verify dependencies and try again.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ===================================================
echo Starting Nebula Production Servers...
echo ===================================================
call npm run start

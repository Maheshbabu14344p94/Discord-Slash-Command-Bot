@echo off
echo ===================================================
echo Push Nebula Command Center to GitHub
echo ===================================================
echo.

:: Check if git is installed
where git >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Git is not installed or not in your PATH.
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit /b 1
)

:: Check if repository URL is provided
set /p REPO_URL="Enter your GitHub Repository URL (e.g., https://github.com/username/repo.git): "
if "%REPO_URL%"=="" (
    echo [ERROR] Repository URL is required.
    pause
    exit /b 1
)

:: Initialize git repository if not already done
if not exist .git (
    echo.
    echo [1/5] Initializing Git repository...
    git init
    git branch -M main
) else (
    echo.
    echo [1/5] Git repository already initialized.
)

:: Add remote origin
git remote remove origin >nul 2>nul
git remote add origin %REPO_URL%
echo [2/5] Remote origin set to: %REPO_URL%

:: Add files
echo [3/5] Staging files...
git add .

:: Commit files
echo [4/5] Committing files...
git commit -m "Initial commit - Nebula Command Center"

:: Push to main branch
echo [5/5] Pushing to GitHub main branch...
git push -u origin main

if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Failed to push to GitHub. Please verify your repository permissions and try again.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ===================================================
echo [SUCCESS] Repository successfully pushed to GitHub!
echo ===================================================
pause

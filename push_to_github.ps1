Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Push Nebula Command Center to GitHub" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Git is not installed or not in your PATH." -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/ and try again." -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit 1
}

# Prompt for repo URL
$repoUrl = Read-Host "Enter your GitHub Repository URL (e.g., https://github.com/username/repo.git)"
if ([string]::IsNullOrWhiteSpace($repoUrl)) {
    Write-Host "[ERROR] Repository URL is required." -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit 1
}

# Initialize Git
if (!(Test-Path .git)) {
    Write-Host ""
    Write-Host "[1/5] Initializing Git repository..." -ForegroundColor Yellow
    git init
    git branch -M main
} else {
    Write-Host ""
    Write-Host "[1/5] Git repository already initialized." -ForegroundColor Yellow
}

# Add remote origin
git remote remove origin 2>$null
git remote add origin $repoUrl
Write-Host "[2/5] Remote origin set to: $repoUrl" -ForegroundColor Yellow

# Add files
Write-Host "[3/5] Staging files..." -ForegroundColor Yellow
git add .

# Commit
Write-Host "[4/5] Committing files..." -ForegroundColor Yellow
git commit -m "Initial commit - Nebula Command Center"

# Push
Write-Host "[5/5] Pushing to GitHub main branch..." -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[ERROR] Failed to push to GitHub. Please verify your repository permissions and try again." -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "===================================================" -ForegroundColor Green
Write-Host "[SUCCESS] Repository successfully pushed to GitHub!" -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Green
Read-Host "Press Enter to exit..."

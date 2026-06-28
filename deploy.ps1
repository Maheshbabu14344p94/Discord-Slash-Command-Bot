Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Building Nebula Command Center for Production..." -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[ERROR] Build failed. Please verify dependencies and try again." -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "===================================================" -ForegroundColor Green
Write-Host "Starting Nebula Production Servers..." -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Green
npm run start

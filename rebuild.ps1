# Smart Home Mobile - Rebuild Script for Windows
# This script cleans and rebuilds the Android app

Write-Host "=== Smart Home Mobile Rebuild Script ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop Metro if running
Write-Host "Step 1: Checking for running Metro bundler..." -ForegroundColor Yellow
$metroProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*react-native*start*" }
if ($metroProcess) {
    Write-Host "Stopping Metro bundler..." -ForegroundColor Yellow
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

# Step 2: Clean Metro cache
Write-Host ""
Write-Host "Step 2: Cleaning Metro cache..." -ForegroundColor Yellow
if (Test-Path "$env:TEMP\metro-*") {
    Remove-Item "$env:TEMP\metro-*" -Recurse -Force -ErrorAction SilentlyContinue
}
if (Test-Path "$env:TEMP\haste-map-*") {
    Remove-Item "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue
}

# Step 3: Clean Android build
Write-Host ""
Write-Host "Step 3: Cleaning Android build..." -ForegroundColor Yellow
Set-Location android
.\gradlew.bat clean
if ($LASTEXITCODE -ne 0) {
    Write-Host "Gradle clean failed!" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Set-Location ..

# Step 4: Clean node_modules cache (optional)
Write-Host ""
Write-Host "Step 4: Cleaning watchman and npm cache..." -ForegroundColor Yellow
npm cache clean --force 2>$null

# Step 5: Start Metro with reset cache
Write-Host ""
Write-Host "Step 5: Starting Metro bundler with reset cache..." -ForegroundColor Yellow
Write-Host "Metro will start in a new window. Wait for 'Loading...' to complete." -ForegroundColor Cyan
Write-Host ""
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start -- --reset-cache"

# Wait for Metro to start
Write-Host "Waiting 10 seconds for Metro to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Step 6: Build and install
Write-Host ""
Write-Host "Step 6: Building and installing app..." -ForegroundColor Yellow
Write-Host "Make sure your emulator is running!" -ForegroundColor Cyan
Write-Host ""
npm run android

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=== Build Successful! ===" -ForegroundColor Green
    Write-Host "The app should now be running on your emulator." -ForegroundColor Green
    Write-Host ""
    Write-Host "If the app crashes, check the Metro bundler window for errors." -ForegroundColor Yellow
    Write-Host "You can also run: adb logcat -s ReactNativeJS:V" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "=== Build Failed! ===" -ForegroundColor Red
    Write-Host "Check the error messages above." -ForegroundColor Red
}

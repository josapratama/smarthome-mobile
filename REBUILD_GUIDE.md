# Rebuild Guide - Fixing the Crash

## What Was Fixed

The app was crashing due to:

1. NativeWind babel plugin still configured (but we removed NativeWind)
2. Vector icons fonts not properly linked
3. Gesture handler not initialized at entry point

## Quick Rebuild (Automated)

Run the PowerShell script:

```powershell
.\rebuild.ps1
```

## Manual Rebuild Steps

### Terminal 1 - Metro Bundler

```powershell
# Navigate to project
cd smarthome-mobile

# Start Metro with cache reset
npm start -- --reset-cache
```

Wait for Metro to show "Loading..." complete.

### Terminal 2 - Build & Install

```powershell
# Navigate to project
cd smarthome-mobile

# Clean Android build
cd android
.\gradlew.bat clean
cd ..

# Build and install
npm run android
```

## Verify the Fix

After installation, the app should:

1. Show the Smart Home logo
2. Load to the login screen (not crash)
3. Allow you to login with: `user` / `user123`

## If Still Crashing

### Check Metro Bundler Logs

Look at Terminal 1 for JavaScript errors in red.

### Check Android Logs

```powershell
adb logcat -s ReactNativeJS:V
```

### Check Native Logs

```powershell
adb logcat | Select-String "SmartHome|ReactNative|AndroidRuntime"
```

### Common Issues

1. **Metro not running**: Make sure Terminal 1 is still running Metro
2. **Port 8081 in use**: Kill the process using port 8081
3. **Emulator not connected**: Run `adb devices` to verify
4. **Cache issues**: Delete `node_modules` and run `npm install` again

## Backend Connection

Make sure the backend is running on `http://localhost:3000`

The app uses `http://10.0.2.2:3000/api/v1` to connect from the Android emulator.

## Test Credentials

- Username: `user`
- Password: `user123`

Or:

- Username: `admin`
- Password: `admin123`

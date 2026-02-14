# Quick Commands Reference

## Rebuild App (After Crash Fix)

### Automated Rebuild

```powershell
.\rebuild.ps1
```

### Manual Rebuild

**Terminal 1:**

```powershell
npm start -- --reset-cache
```

**Terminal 2:**

```powershell
cd android
.\gradlew.bat clean
cd ..
npm run android
```

## Development Commands

### Start Metro Bundler

```powershell
npm start
```

### Start with Cache Reset

```powershell
npm start -- --reset-cache
```

### Build and Install Android

```powershell
npm run android
```

### Type Check

```powershell
npm run type-check
```

### Lint Code

```powershell
npm run lint
```

## Android Debug Commands

### View React Native Logs

```powershell
adb logcat -s ReactNativeJS:V
```

### View All Logs (Filtered)

```powershell
adb logcat | Select-String "SmartHome|ReactNative|AndroidRuntime"
```

### List Connected Devices

```powershell
adb devices
```

### Restart ADB Server

```powershell
adb kill-server
adb start-server
```

### Clear App Data

```powershell
adb shell pm clear com.smarthomemobile
```

### Uninstall App

```powershell
adb uninstall com.smarthomemobile
```

## Gradle Commands

### Clean Build

```powershell
cd android
.\gradlew.bat clean
cd ..
```

### Build Debug APK

```powershell
cd android
.\gradlew.bat assembleDebug
cd ..
```

### Build Release APK

```powershell
cd android
.\gradlew.bat assembleRelease
cd ..
```

### List Gradle Tasks

```powershell
cd android
.\gradlew.bat tasks
cd ..
```

## Cache Cleaning

### Clean Metro Cache

```powershell
npm start -- --reset-cache
```

### Clean npm Cache

```powershell
npm cache clean --force
```

### Clean All Caches

```powershell
# Metro cache
Remove-Item $env:TEMP\metro-* -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $env:TEMP\haste-map-* -Recurse -Force -ErrorAction SilentlyContinue

# Gradle cache
cd android
.\gradlew.bat clean
cd ..

# npm cache
npm cache clean --force
```

## Reinstall Dependencies

### Clean Install

```powershell
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install
npx react-native-asset
```

## Port Management

### Check Port 8081 (Metro)

```powershell
netstat -ano | Select-String ":8081"
```

### Kill Process on Port 8081

```powershell
$port = 8081
$processId = (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue).OwningProcess
if ($processId) {
    Stop-Process -Id $processId -Force
}
```

## Backend Connection

### Test Backend Connection (from host)

```powershell
curl http://localhost:3000/api/v1/health
```

### Test Backend Connection (from emulator)

```powershell
adb shell
curl http://10.0.2.2:3000/api/v1/health
```

## Emulator Management

### List AVDs

```powershell
emulator -list-avds
```

### Start Emulator

```powershell
emulator -avd Medium_Phone_API_35
```

### Start Emulator (No Audio)

```powershell
emulator -avd Medium_Phone_API_35 -no-audio
```

## Useful Shortcuts

### Open Dev Menu (in emulator)

- Press `Ctrl + M` (Windows)
- Or shake the device
- Or run: `adb shell input keyevent 82`

### Reload App

- Press `R` twice in Metro terminal
- Or press `Ctrl + M` and select "Reload"
- Or run: `adb shell input text "RR"`

### Enable Hot Reload

- Press `Ctrl + M` → Enable Hot Reloading

### Enable Fast Refresh

- Press `Ctrl + M` → Enable Fast Refresh

## Troubleshooting Commands

### Check React Native Version

```powershell
npx react-native --version
```

### Check Node Version

```powershell
node --version
```

### Check npm Version

```powershell
npm --version
```

### Check Java Version

```powershell
java -version
```

### Check Android SDK

```powershell
$env:ANDROID_HOME
```

### Doctor Check

```powershell
npx react-native doctor
```

## Production Build

### Generate Release APK

```powershell
cd android
.\gradlew.bat assembleRelease
cd ..
```

APK location: `android\app\build\outputs\apk\release\app-release.apk`

### Generate Release AAB (Play Store)

```powershell
cd android
.\gradlew.bat bundleRelease
cd ..
```

AAB location: `android\app\build\outputs\bundle\release\app-release.aab`

## Quick Test Credentials

- **User**: `user` / `user123`
- **Admin**: `admin` / `admin123`

## API Endpoints

- **Emulator**: `http://10.0.2.2:3000/api/v1`
- **Physical Device**: `http://YOUR_COMPUTER_IP:3000/api/v1`
- **Localhost**: `http://localhost:3000/api/v1`

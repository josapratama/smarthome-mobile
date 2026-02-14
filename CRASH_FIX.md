# App Crash Fix

## Issues Found and Fixed

### 1. NativeWind Plugin in Babel Config

**Problem**: babel.config.js still had `nativewind/babel` plugin even though we removed NativeWind from the code.
**Fix**: Removed the NativeWind babel plugin.

### 2. Missing Vector Icons Font Configuration

**Problem**: react-native-vector-icons fonts were not properly linked to Android.
**Fix**:

- Added `apply from: file("../../node_modules/react-native-vector-icons/fonts.gradle")` to `android/app/build.gradle`
- Updated `react-native.config.js` to include vector icons fonts in assets
- Ran `npx react-native-asset` to link the fonts

### 3. Missing Gesture Handler Import

**Problem**: react-native-gesture-handler requires initialization at the entry point.
**Fix**: Added `import "react-native-gesture-handler";` at the top of `index.js`

## Files Modified

1. `babel.config.js` - Removed NativeWind plugin
2. `android/app/build.gradle` - Added vector icons font configuration
3. `react-native.config.js` - Added vector icons fonts to assets
4. `index.js` - Added gesture handler import

## Next Steps

1. Stop Metro bundler if running (Ctrl+C)
2. Clear Metro cache: `npm start -- --reset-cache`
3. Clean Android build: `cd android && .\gradlew.bat clean && cd ..`
4. Rebuild and install: `npm run android`

## Commands to Run

```powershell
# In smarthome-mobile directory
npm start -- --reset-cache

# In another terminal
npm run android
```

The app should now start without crashing.

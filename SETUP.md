# Setup Guide for Smart Home Mobile App

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js 18+**
   - Download from https://nodejs.org/

2. **Bun**

   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

3. **Java JDK 11+**
   - Download from https://adoptium.net/
   - Set JAVA_HOME environment variable

4. **Android Studio**
   - Download from https://developer.android.com/studio
   - Install Android SDK (API 33)
   - Install Android SDK Build-Tools 33.0.0
   - Set ANDROID_HOME environment variable

5. **Watchman** (optional but recommended for macOS/Linux)

   ```bash
   # macOS
   brew install watchman

   # Linux
   # Follow instructions at https://facebook.github.io/watchman/docs/install
   ```

## Initial Setup

### 1. Install Dependencies

```bash
cd smarthome-mobile
bun install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and update the API URL:

- For Android Emulator: `API_BASE_URL=http://10.0.2.2:3000`
- For Physical Device: `API_BASE_URL=http://YOUR_COMPUTER_IP:3000`

### 3. Setup Android

#### Set Environment Variables

Add to your `~/.bashrc`, `~/.zshrc`, or Windows Environment Variables:

```bash
# Android SDK
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Java
export JAVA_HOME=/path/to/your/jdk
export PATH=$PATH:$JAVA_HOME/bin
```

#### Create Debug Keystore

```bash
cd android/app
keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000
cd ../..
```

### 4. Start Backend Server

Make sure the backend server is running:

```bash
cd ../smarthome-backend
bun dev
```

The backend should be running on `http://localhost:3000`

## Running the App

### Option 1: Using Android Emulator

1. Open Android Studio
2. Go to Tools > Device Manager
3. Create a new Virtual Device (recommended: Pixel 5, API 33)
4. Start the emulator

Then run:

```bash
bun start
# In another terminal
bun android
```

### Option 2: Using Physical Device

1. Enable Developer Options on your Android device:
   - Go to Settings > About Phone
   - Tap "Build Number" 7 times

2. Enable USB Debugging:
   - Go to Settings > Developer Options
   - Enable "USB Debugging"

3. Connect device via USB

4. Verify device is connected:

   ```bash
   adb devices
   ```

5. Update `.env` with your computer's IP address:

   ```
   API_BASE_URL=http://192.168.1.100:3000
   ```

6. Run the app:
   ```bash
   bun start
   # In another terminal
   bun android
   ```

## Development Workflow

### Start Metro Bundler

```bash
bun start
```

### Run on Android

```bash
bun android
```

### Clear Cache

```bash
bun start --reset-cache
```

### Type Checking

```bash
bun type-check
```

### Linting

```bash
bun lint
```

## Building for Production

### Debug APK

```bash
cd android
./gradlew assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`

### Release APK

1. Generate a release keystore:

```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. Update `android/gradle.properties`:

```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=*****
MYAPP_RELEASE_KEY_PASSWORD=*****
```

3. Build release APK:

```bash
cd android
./gradlew assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

### Android App Bundle (for Play Store)

```bash
cd android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## Troubleshooting

### Port 8081 already in use

```bash
# Kill the process using port 8081
# macOS/Linux
lsof -ti:8081 | xargs kill -9

# Windows
netstat -ano | findstr :8081
taskkill /PID <PID> /F
```

### Metro bundler issues

```bash
# Clear Metro cache
bun start --reset-cache

# Clear watchman cache (if installed)
watchman watch-del-all
```

### Android build issues

```bash
# Clean Gradle cache
cd android
./gradlew clean
cd ..

# Clear node_modules and reinstall
rm -rf node_modules
bun install
```

### Cannot connect to backend

1. Verify backend is running on port 3000
2. Check API_BASE_URL in `.env`
3. For physical device, ensure device and computer are on same network
4. Check firewall settings
5. Test backend URL in browser: `http://YOUR_IP:3000/api/v1/health`

### App crashes on startup

1. Check Metro bundler logs
2. Check Android logcat:
   ```bash
   adb logcat | grep ReactNative
   ```
3. Rebuild the app:
   ```bash
   cd android
   ./gradlew clean
   cd ..
   bun android
   ```

## Default Login Credentials

- Admin: `admin` / `admin123`
- User: `user` / `user123`

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [React Navigation Documentation](https://reactnavigation.org/docs/getting-started)
- [TanStack Query Documentation](https://tanstack.com/query/latest)

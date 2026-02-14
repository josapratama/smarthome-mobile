# Installation Guide for Windows

## Step 1: Install Prerequisites

### 1.1 Install Node.js

1. Download Node.js 18+ from https://nodejs.org/
2. Run the installer
3. Verify installation:

```cmd
node --version
npm --version
```

### 1.2 Install Java JDK 11

1. Download from https://adoptium.net/
2. Install and note the installation path (e.g., `C:\Program Files\Eclipse Adoptium\jdk-11.0.x`)
3. Set JAVA_HOME environment variable:
   - Open "Edit the system environment variables"
   - Click "Environment Variables"
   - Under "System variables", click "New"
   - Variable name: `JAVA_HOME`
   - Variable value: `C:\Program Files\Eclipse Adoptium\jdk-11.0.x`
   - Click OK
4. Add to PATH:
   - Find "Path" in System variables
   - Click "Edit"
   - Click "New"
   - Add: `%JAVA_HOME%\bin`
   - Click OK
5. Verify:

```cmd
java -version
```

### 1.3 Install Android Studio

1. Download from https://developer.android.com/studio
2. Run the installer
3. During setup, make sure to install:
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device
4. Open Android Studio
5. Go to Tools > SDK Manager
6. Install:
   - Android SDK Platform 33
   - Android SDK Build-Tools 33.0.0
7. Note the SDK location (e.g., `C:\Users\YourName\AppData\Local\Android\Sdk`)
8. Set ANDROID_HOME environment variable:
   - Variable name: `ANDROID_HOME`
   - Variable value: `C:\Users\YourName\AppData\Local\Android\Sdk`
9. Add to PATH:
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\emulator`
10. Verify:

```cmd
adb --version
```

## Step 2: Setup Project

### 2.1 Install Dependencies

```cmd
cd D:\skripsi\smarthome-mobile
npm install --legacy-peer-deps
```

### 2.2 Configure Environment

```cmd
copy .env.example .env
```

Edit `.env` file:

- For Android Emulator: `API_BASE_URL=http://10.0.2.2:3000`
- For Physical Device: `API_BASE_URL=http://YOUR_COMPUTER_IP:3000`

## Step 3: Setup Android Emulator

1. Open Android Studio
2. Click "More Actions" > "Virtual Device Manager"
3. Click "Create Device"
4. Select "Pixel 5" (or any device)
5. Click "Next"
6. Select "API Level 33" (download if needed)
7. Click "Next"
8. Click "Finish"
9. Click the Play button to start the emulator

## Step 4: Start Backend Server

Open a new terminal:

```cmd
cd D:\skripsi\smarthome-backend
npm run dev
```

Make sure it's running on http://localhost:3000

## Step 5: Run the Mobile App

### Terminal 1 - Start Metro Bundler:

```cmd
cd D:\skripsi\smarthome-mobile
npm start
```

### Terminal 2 - Run on Android:

```cmd
cd D:\skripsi\smarthome-mobile
npm run android
```

Wait for the app to build and install on the emulator.

## Step 6: Login

Use these credentials:

- Username: `user`
- Password: `user123`

Or admin account:

- Username: `admin`
- Password: `admin123`

## Troubleshooting

### "JAVA_HOME is not set"

- Make sure you set the JAVA_HOME environment variable
- Restart your terminal/command prompt
- Verify with: `echo %JAVA_HOME%`

### "SDK location not found"

- Make sure ANDROID_HOME is set correctly
- Verify with: `echo %ANDROID_HOME%`
- Check that the path exists

### "Port 8081 already in use"

```cmd
netstat -ano | findstr :8081
taskkill /PID <PID_NUMBER> /F
```

### "Unable to connect to backend"

- Make sure backend is running on port 3000
- Check `.env` file has correct API_BASE_URL
- For emulator, use `http://10.0.2.2:3000`
- Check Windows Firewall settings

### "Build failed"

```cmd
cd android
.\gradlew.bat clean
cd ..
npm run android
```

### "Metro bundler not starting"

```cmd
npm start -- --reset-cache
```

### "Emulator not detected"

```cmd
adb devices
```

If no devices shown:

- Make sure emulator is running
- Restart adb: `adb kill-server` then `adb start-server`

## Next Steps

Once the app is running:

1. Login with the credentials above
2. View the device list
3. Control devices
4. Change theme in Settings
5. Switch language in Settings

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/environment-setup)
- [Android Studio Guide](https://developer.android.com/studio/intro)
- [Troubleshooting Guide](https://reactnative.dev/docs/troubleshooting)

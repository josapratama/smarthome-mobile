# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:

- ✅ Node.js 18+ installed
- ✅ Bun installed
- ✅ Java JDK 11+ installed
- ✅ Android Studio with SDK installed
- ✅ ANDROID_HOME environment variable set

## 5-Minute Setup

### 1. Run Setup Script

**Linux/macOS:**

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

**Windows:**

```bash
scripts\setup.bat
```

### 2. Start Backend

In a separate terminal:

```bash
cd ../smarthome-backend
bun dev
```

### 3. Start Android Emulator

Open Android Studio > Device Manager > Start an emulator

Or use command line:

```bash
emulator -avd Pixel_5_API_33
```

### 4. Run the App

Terminal 1:

```bash
bun start
```

Terminal 2:

```bash
bun android
```

## That's It!

The app should now be running on your emulator. Login with:

- Username: `user`
- Password: `user123`

## Common Issues

### "Cannot connect to backend"

- Make sure backend is running on port 3000
- Check `.env` file has correct API_BASE_URL

### "Build failed"

- Run: `cd android && ./gradlew clean && cd ..`
- Then try again: `bun android`

### "Port 8081 in use"

- Kill the process: `npx react-native start --reset-cache`

## Next Steps

- Read [SETUP.md](./SETUP.md) for detailed setup instructions
- Read [README.md](./README.md) for full documentation
- Check out the [backend API docs](../smarthome-backend/docs/API_REFERENCE.md)

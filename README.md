# Smart Home Mobile App

React Native mobile application for Smart Home system with StyleSheet styling.

## Features

- 🔐 Authentication with JWT tokens
- 🏠 Device management and control
- 🎨 Dark/Light theme support
- 🌍 Multi-language support (EN, ID, ES)
- 📱 Native Android support
- 🔄 Auto token refresh
- 💾 Encrypted local storage with MMKV

## Tech Stack

- React Native 0.73
- TypeScript
- React Native StyleSheet (Native styling)
- React Navigation
- TanStack Query (React Query)
- Zustand (State Management)
- Axios (HTTP Client)
- MMKV (Encrypted Storage)
- React Native Vector Icons

## Prerequisites

- Node.js 18+
- npm (comes with Node.js)
- Java JDK 11+
- Android SDK
- Android Studio (for emulator)

## Installation

1. Install dependencies:

```bash
npm install
```

2. Link vector icons fonts:

```bash
npx react-native-asset
```

3. Copy environment file:

```bash
copy .env.example .env
```

4. Update API URL in `.env` if needed:
   - For Android Emulator: `http://10.0.2.2:3000`
   - For Physical Device: `http://YOUR_COMPUTER_IP:3000`

## Running the App

### Quick Start (Automated)

```powershell
.\rebuild.ps1
```

### Manual Start

#### Terminal 1 - Metro Bundler

```bash
npm start -- --reset-cache
```

#### Terminal 2 - Android Build

```bash
npm run android
```

See [REBUILD_GUIDE.md](./REBUILD_GUIDE.md) for detailed instructions.

## Recent Fixes

The app had a crash issue that has been fixed. See [CRASH_FIX.md](./CRASH_FIX.md) for details.

**Fixed issues:**

- Removed NativeWind babel plugin (we use StyleSheet now)
- Added vector icons font configuration
- Added gesture handler initialization
- Properly linked all native modules

## Project Structure

```
smarthome-mobile/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── DeviceCard.tsx
│   ├── navigation/       # Navigation setup
│   │   └── AppNavigator.tsx
│   ├── screens/          # App screens
│   │   ├── LoginScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── DeviceDetailScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/         # API and storage services
│   │   ├── api.ts
│   │   └── storage.ts
│   ├── store/            # Zustand stores
│   │   ├── authStore.ts
│   │   └── themeStore.ts
│   ├── theme/            # Theme configuration
│   │   └── colors.ts
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   └── App.tsx           # Root component
├── android/              # Android native code
├── index.js              # Entry point
├── app.json              # App configuration
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── babel.config.js
```

## Available Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm test` - Run tests

## Building for Production

### Android APK

```bash
cd android
./gradlew assembleRelease
```

APK will be at: `android/app/build/outputs/apk/release/app-release.apk`

### Android AAB (for Play Store)

```bash
cd android
./gradlew bundleRelease
```

AAB will be at: `android/app/build/outputs/bundle/release/app-release.aab`

## Docker Build

Build Android APK using Docker:

```bash
docker build -t smarthome-mobile .
docker run -v $(pwd)/android/app/build:/app/android/app/build smarthome-mobile
```

## Styling

This app uses React Native StyleSheet for styling. Example:

```tsx
import { StyleSheet, View, Text } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
});

<View style={styles.container}>
  <Text style={styles.text}>Hello World</Text>
</View>;
```

For dynamic theming, use the `useThemeStore` hook:

```tsx
const isDark = useThemeStore((state) => state.isDark);

<View style={[styles.container, isDark && styles.containerDark]}>
```

## API Configuration

The app connects to the Smart Home backend API. Default configuration:

- Base URL: `http://10.0.2.2:3000` (Android Emulator)
- API Prefix: `/api/v1`

For physical devices, update the base URL to your computer's IP address.

## Authentication

The app uses JWT tokens for authentication:

- Access tokens are stored in encrypted MMKV storage
- Automatic token refresh on 401 responses
- Logout clears all stored credentials

## Default Credentials

- Admin: `admin` / `admin123`
- User: `user` / `user123`

## Troubleshooting

### Metro bundler issues

```bash
npm start -- --reset-cache
```

### Android build issues

```bash
cd android
.\gradlew.bat clean
cd ..
npm run android
```

### Cannot connect to API

- Check if backend is running
- Verify API URL in `.env`
- For physical device, use computer's IP address
- Check firewall settings

## License

MIT

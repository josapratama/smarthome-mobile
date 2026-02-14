# Smart Home Mobile App

React Native mobile application for Smart Home IoT system with TypeScript, React Query, and Zustand.

## 📱 Features

### Authentication

- Login with username/password
- Secure token storage with AsyncStorage
- Auto token refresh on 401
- Persistent login sessions

### Home Dashboard

- Real-time device status
- Quick stats (total devices, active devices)
- Room-based device filtering
- Quick scene execution
- Pull-to-refresh

### Device Management

- View all devices by room
- Real-time device status
- Device control (on/off, dimming, etc.)
- Device history
- Device details

### Rooms

- List all rooms
- Create/edit/delete rooms
- View devices per room
- Room-based filtering

### Scenes

- List all scenes
- Execute scenes with one tap
- View scene actions
- Delete scenes

### Automations

- List all automations
- Enable/disable automations
- View triggers and actions
- Delete automations

### Profile

- View user information
- Edit profile
- Change password
- Theme preferences

### UI/UX

- Dark/Light theme support
- Modern card-based design
- Smooth animations
- Bottom tab navigation
- Header bars on all screens
- Empty states
- Loading states
- Error handling

## 🛠 Tech Stack

- **React Native**: 0.73.2
- **TypeScript**: 5.3.3
- **State Management**: Zustand 4.4.7
- **Server State**: React Query 5.17.19
- **Navigation**: React Navigation 6.x
- **HTTP Client**: Axios 1.6.5
- **Storage**: AsyncStorage 1.21.0
- **Icons**: React Native Vector Icons 10.3.0

## 📋 Prerequisites

- Node.js >= 18
- npm or yarn
- Android Studio (for Android development)
- Android SDK API 27 or higher
- Java JDK 11 or higher

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
API_BASE_URL=http://10.0.2.2:3000
API_PREFIX=/api/v1
```

### 3. Start Metro Bundler

```bash
npm start
```

### 4. Run on Android

```bash
npm run android
```

Or manually:

```bash
# Build and install
cd android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk

# Start Metro
npm start
```

## 📱 Tested Devices

- ✅ Android 8.1 Oreo (API 27) - x86 Emulator
- ✅ Android 10 (API 29) - Physical Device
- ⚠️ Android 15 (API 35) - Known issues with x86_64 emulator

## 🏗 Project Structure

```
smarthome-mobile/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── DeviceCard.tsx
│   │   ├── Header.tsx
│   │   ├── Input.tsx
│   │   └── RoomCard.tsx
│   ├── navigation/        # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/          # App screens
│   │   ├── AutomationsScreen.tsx
│   │   ├── DeviceDetailScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── NotificationsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RoomsScreen.tsx
│   │   ├── ScenesScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/         # API services
│   │   ├── api.ts
│   │   ├── automations.ts
│   │   ├── devices.ts
│   │   ├── rooms.ts
│   │   ├── scenes.ts
│   │   └── storage.ts
│   ├── store/           # Zustand stores
│   │   ├── authStore.ts
│   │   └── themeStore.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   └── App.tsx          # Root component
├── android/             # Android native code
├── index.js            # Entry point
└── package.json        # Dependencies
```

## 🔧 Available Scripts

```bash
# Development
npm start              # Start Metro bundler
npm run android        # Run on Android
npm run ios           # Run on iOS (macOS only)

# Code Quality
npm run lint          # Run ESLint
npm run type-check    # Run TypeScript compiler
npm test             # Run tests

# Build
cd android && ./gradlew assembleDebug    # Debug build
cd android && ./gradlew assembleRelease  # Release build
```

## 🐛 Known Issues & Solutions

### 1. Metro Bundler Cache Issues

**Problem**: Module not found errors after installing packages

**Solution**:

```bash
npm start -- --reset-cache
# or
npx react-native start --reset-cache
```

### 2. Android Build Failures

**Problem**: Gradle build fails

**Solution**:

```bash
cd android
./gradlew clean
cd ..
npm run android
```

### 3. 401 Unauthorized Errors

**Problem**: API calls return 401 even after login

**Solution**: Already fixed with in-memory token cache. If issue persists:

- Clear app data
- Reinstall app
- Check backend API is running

### 4. App Crashes on Android 15 (API 35)

**Problem**: SIGSEGV crash on x86_64 emulator

**Solution**: Use Android 8.1 (API 27) or physical device instead

## 🔐 Authentication Flow

1. User enters credentials on LoginScreen
2. App calls `/api/v1/login` endpoint
3. Backend returns `accessToken`, `refreshToken`, `sessionId`, and `user`
4. Tokens stored in AsyncStorage and memory cache
5. All subsequent API calls include `Authorization: Bearer {accessToken}` header
6. On 401 error, app automatically refreshes token using `refreshToken`
7. If refresh fails, user is logged out

## 🎨 Theme System

The app supports dark and light themes:

```typescript
// Get current theme
const { isDark, theme } = useThemeStore();

// Change theme
setTheme("light"); // Light mode
setTheme("dark"); // Dark mode
setTheme("system"); // Follow system preference
```

## 📡 API Integration

Base URL: `http://10.0.2.2:3000/api/v1` (Android emulator)

### Endpoints Used

- `POST /login` - User login
- `POST /logout` - User logout
- `POST /refresh` - Refresh access token
- `GET /devices` - Get all devices
- `GET /devices/:id` - Get device details
- `POST /devices/:id/control` - Control device
- `GET /rooms` - Get all rooms
- `POST /rooms` - Create room
- `PUT /rooms/:id` - Update room
- `DELETE /rooms/:id` - Delete room
- `GET /scenes` - Get all scenes
- `POST /scenes/:id/execute` - Execute scene
- `GET /automations` - Get all automations
- `PATCH /automations/:id` - Toggle automation

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

## 📦 Building for Production

### Android APK

```bash
cd android
./gradlew assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

### Android AAB (for Play Store)

```bash
cd android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'feat: add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## 📝 Commit Convention

We use Conventional Commits:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

## 📄 License

This project is part of Smart Home IoT System.

## 👥 Authors

- Smart Home Development Team

## 🙏 Acknowledgments

- React Native community
- React Navigation team
- TanStack Query team
- Zustand team

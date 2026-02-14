# Fix Duplicate Fonts Error

## Masalah

Build gagal dengan error:

```
ERROR: [fonts/MaterialIcons.ttf] ... Duplicate resources
```

## Penyebab

Font vector icons ter-copy 2 kali ke project:

1. **Dari `npx react-native-asset`** → Copy ke `android/app/src/main/assets/fonts/`
2. **Dari `fonts.gradle`** → Copy ke `android/app/build/intermediates/ReactNativeVectorIcons/fonts/`

Gradle mendeteksi duplicate dan menolak build.

## Solusi

Gunakan HANYA satu metode: **fonts.gradle** (lebih reliable)

### File yang Diubah

1. **android/app/build.gradle** - Tambah baris ini di akhir:

```gradle
apply from: file("../../node_modules/react-native-vector-icons/fonts.gradle")
```

2. **react-native.config.js** - Kosongkan assets:

```javascript
module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: [], // Kosong, jangan include fonts
};
```

3. **Hapus folder fonts manual** yang sudah di-copy:

```powershell
Remove-Item android\app\src\main\assets\fonts -Recurse -Force
```

## Cara Rebuild

```powershell
cd smarthome-mobile

# Clean build
cd android
.\gradlew.bat clean
cd ..

# Build dan install (ini akan lama karena compile native modules)
npm run android
```

## Catatan Penting

Build pertama akan LAMA (2-3 menit) karena:

- Compile MMKV native module (C++)
- Compile Reanimated native module (C++)
- Build untuk 4 arsitektur: arm64-v8a, armeabi-v7a, x86, x86_64

Ini normal! Tunggu sampai selesai.

## Status Build

Jika melihat:

```
> :react-native-mmkv:buildCMakeDebug[arm64-v8a]
> :react-native-reanimated:buildCMakeDebug[arm64-v8a]
```

Berarti build sedang compile native code. Tunggu saja.

## Hasil yang Diharapkan

Setelah build selesai:

```
BUILD SUCCESSFUL in 2m 30s
Installing APK 'app-debug.apk' on 'Medium_Phone_API_35(AVD)'
```

Aplikasi akan terinstall dan bisa dibuka tanpa crash.

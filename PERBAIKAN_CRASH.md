# Perbaikan Crash Aplikasi Mobile

## Masalah yang Ditemukan

Aplikasi berhasil di-build dan terinstall, tapi langsung crash (force close) setelah menampilkan logo.

## Penyebab Crash

### 1. Plugin NativeWind Masih Aktif di Babel

**Masalah**: File `babel.config.js` masih menggunakan plugin `nativewind/babel` padahal kita sudah tidak pakai NativeWind lagi (sudah ganti ke StyleSheet).

**Dampak**: Babel mencoba mentransform prop `className` yang sudah tidak ada, menyebabkan error.

**Solusi**: Hapus plugin NativeWind dari `babel.config.js`.

### 2. Font Vector Icons Belum Ter-link

**Masalah**: Font dari `react-native-vector-icons` belum dikonfigurasi dengan benar di Android.

**Dampak**: Aplikasi crash saat mencoba load MaterialIcons untuk icon navigasi.

**Solusi**:

- Tambahkan konfigurasi font di `android/app/build.gradle`
- Update `react-native.config.js` untuk include font
- Jalankan `npx react-native-asset` untuk link font

### 3. Gesture Handler Belum Diinisialisasi

**Masalah**: `react-native-gesture-handler` harus diimport di entry point aplikasi.

**Dampak**: Navigasi gesture bisa gagal.

**Solusi**: Tambahkan `import "react-native-gesture-handler";` di bagian paling atas `index.js`.

## File yang Diubah

1. ✅ `babel.config.js` - Hapus plugin NativeWind
2. ✅ `android/app/build.gradle` - Tambah konfigurasi font vector icons
3. ✅ `react-native.config.js` - Tambah font ke assets
4. ✅ `index.js` - Tambah import gesture handler

## Cara Rebuild Aplikasi

### Opsi 1: Otomatis (Direkomendasikan)

Jalankan script PowerShell:

```powershell
cd smarthome-mobile
.\rebuild.ps1
```

Script ini akan otomatis:

- Stop Metro bundler jika sedang jalan
- Clean cache Metro
- Clean build Android
- Start Metro dengan reset cache
- Build dan install aplikasi

### Opsi 2: Manual

**Terminal 1 - Metro Bundler:**

```powershell
cd smarthome-mobile
npm start -- --reset-cache
```

Tunggu sampai muncul "Loading..." selesai.

**Terminal 2 - Build & Install:**

```powershell
cd smarthome-mobile
cd android
.\gradlew.bat clean
cd ..
npm run android
```

## Hasil yang Diharapkan

Setelah rebuild, aplikasi seharusnya:

1. ✅ Menampilkan logo Smart Home
2. ✅ Masuk ke halaman login (tidak crash)
3. ✅ Bisa login dengan username `user` password `user123`
4. ✅ Bisa navigasi antar halaman
5. ✅ Icon tampil dengan benar

## Cara Verifikasi

1. **Cek Metro Bundler**: Harus menunjukkan "Loading..." selesai tanpa error merah
2. **Cek Aplikasi**: Harus sampai ke halaman login
3. **Test Login**: Gunakan `user` / `user123`
4. **Test Navigasi**: Tab Home dan Settings harus berfungsi
5. **Test Icon**: Icon harus tampil (tidak kotak kosong)

## Jika Masih Crash

### Cek Log Metro

Lihat terminal Metro bundler, cari text berwarna merah (error).

### Cek Log Android

```powershell
adb logcat -s ReactNativeJS:V
```

### Cek Log Native

```powershell
adb logcat | Select-String "SmartHome|ReactNative|AndroidRuntime"
```

### Masalah Umum

1. **Port 8081 sudah dipakai**: Matikan proses node dan restart Metro
2. **Emulator tidak terdeteksi**: Jalankan `adb devices` untuk cek
3. **Backend tidak jalan**: Pastikan backend jalan di `http://localhost:3000`
4. **Cache bermasalah**: Hapus `node_modules` dan jalankan `npm install` lagi

## Dokumentasi Lengkap

- [CRASH_FIX.md](./CRASH_FIX.md) - Detail teknis perbaikan (English)
- [REBUILD_GUIDE.md](./REBUILD_GUIDE.md) - Panduan rebuild lengkap (English)
- [QUICK_COMMANDS.md](./QUICK_COMMANDS.md) - Referensi command cepat
- [README.md](./README.md) - Dokumentasi project

## Koneksi Backend

- **Emulator**: `http://10.0.2.2:3000/api/v1`
- **Device Fisik**: `http://IP_KOMPUTER_ANDA:3000/api/v1`

Pastikan backend sudah jalan sebelum test aplikasi.

## Kredensial Test

- **User**: `user` / `user123`
- **Admin**: `admin` / `admin123`

## Langkah Selanjutnya

Setelah rebuild berhasil:

1. Test semua halaman (Login, Home, Device Detail, Settings)
2. Test ganti theme (Light/Dark)
3. Test kontrol device
4. Test logout dan login lagi
5. Verifikasi koneksi API dengan backend

## Command Cepat

### Rebuild Cepat

```powershell
.\rebuild.ps1
```

### Start Metro

```powershell
npm start -- --reset-cache
```

### Build Android

```powershell
npm run android
```

### Cek Log

```powershell
adb logcat -s ReactNativeJS:V
```

### Clear App Data

```powershell
adb shell pm clear com.smarthomemobile
```

Semoga berhasil! 🚀

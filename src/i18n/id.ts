export interface Translations {
  onboarding: {
    skip: string;
    next: string;
    getStarted: string;
    welcome: string;
    welcomeDesc: string;
    control: string;
    controlDesc: string;
    automate: string;
    automateDesc: string;
    slide1Title: string;
    slide1Description: string;
    slide2Title: string;
    slide2Description: string;
    slide3Title: string;
    slide3Description: string;
  };
  auth: {
    welcomeBack: string;
    welcomeToSmartHome: string;
    signInSubtitle: string;
    loginDescription: string;
    username: string;
    usernamePlaceholder: string;
    enterUsername: string;
    usernameRequired: string;
    email: string;
    emailPlaceholder: string;
    enterEmail: string;
    emailRequired: string;
    emailInvalid: string;
    password: string;
    passwordPlaceholder: string;
    enterPassword: string;
    passwordRequired: string;
    passwordMinLength: string;
    confirmPassword: string;
    confirmPasswordPlaceholder: string;
    confirmPasswordRequired: string;
    passwordMismatch: string;
    forgotPassword: string;
    signIn: string;
    signingIn: string;
    signUp: string;
    register: string;
    registerNow: string;
    dontHaveAccount: string;
    alreadyHaveAccount: string;
    loginFailed: string;
    loginSuccess: string;
    invalidCredentials: string;
    demoCredentials: string;
    createAccount: string;
    createAccountSubtitle: string;
    registerSuccess: string;
    registerFailed: string;
    resetPassword: string;
    resetPasswordSubtitle: string;
    sendResetLink: string;
    backToLogin: string;
    resetLinkSent: string;
    resetLinkFailed: string;
    orContinueWith: string;
    continueWithGoogle: string;
    byLoggingIn: string;
    and: string;
    termsOfService: string;
    privacyPolicy: string;
    securePrivate: string;
    securePrivateDesc: string;
    realtimeControl: string;
    realtimeControlDesc: string;
    roleBasedAccess: string;
    roleBasedAccessDesc: string;
  };
  navigation: {
    home: string;
    dashboard: string;
    devices: string;
    rooms: string;
    homes: string;
    scenes: string;
    automations: string;
    energy: string;
    alarms: string;
    profile: string;
    settings: string;
    notifications: string;
    appInfo: string;
    logout: string;
  };
  dashboard: {
    title: string;
    welcome: string;
    quickActions: string;
    recentActivity: string;
    statistics: string;
    activeDevices: string;
    totalRooms: string;
    activeScenes: string;
    automationRuns: string;
  };
  devices: {
    title: string;
    allDevices: string;
    addDevice: string;
    noDevices: string;
    deviceStatus: string;
    online: string;
    offline: string;
    turnOn: string;
    turnOff: string;
    brightness: string;
    temperature: string;
    humidity: string;
  };
  rooms: {
    title: string;
    allRooms: string;
    addRoom: string;
    noRooms: string;
    roomName: string;
    deviceCount: string;
  };
  scenes: {
    title: string;
    allScenes: string;
    addScene: string;
    noScenes: string;
    sceneName: string;
    activate: string;
    edit: string;
    delete: string;
  };
  automations: {
    title: string;
    allAutomations: string;
    addAutomation: string;
    noAutomations: string;
    automationName: string;
    enabled: string;
    disabled: string;
    lastRun: string;
  };
  profile: {
    title: string;
    editProfile: string;
    changePassword: string;
    accountSettings: string;
    personalInfo: string;
    fullName: string;
    phoneNumber: string;
    address: string;
    save: string;
    cancel: string;
  };
  settings: {
    title: string;
    general: string;
    appearance: string;
    language: string;
    theme: string;
    darkMode: string;
    lightMode: string;
    notifications: string;
    pushNotifications: string;
    emailNotifications: string;
    security: string;
    twoFactorAuth: string;
    about: string;
    version: string;
    termsOfService: string;
    privacyPolicy: string;
  };
  common: {
    loading: string;
    error: string;
    success: string;
    confirm: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    add: string;
    search: string;
    filter: string;
    sort: string;
    refresh: string;
    retry: string;
    close: string;
    back: string;
    backToHome: string;
    next: string;
    previous: string;
    done: string;
    yes: string;
    no: string;
    skip: string;
    getStarted: string;
    networkError: string;
    connectionFailed: string;
    footerText: string;
  };
  alerts: {
    confirmDelete: string;
    confirmLogout: string;
    unsavedChanges: string;
    networkError: string;
    serverError: string;
    permissionDenied: string;
  };
}

export const id: Translations = {
  onboarding: {
    skip: 'Lewati',
    next: 'Selanjutnya',
    getStarted: 'Mulai',
    welcome: 'Selamat Datang di Smart Home',
    welcomeDesc:
      'Kontrol semua perangkat pintar Anda dari satu aplikasi yang mudah digunakan',
    control: 'Kontrol dari Mana Saja',
    controlDesc:
      'Kendalikan perangkat Anda secara real-time dari mana saja, kapan saja',
    automate: 'Otomasi Cerdas',
    automateDesc:
      'Buat otomasi untuk membuat hidup Anda lebih mudah dan hemat energi',
    slide1Title: 'Kontrol Rumah Anda',
    slide1Description:
      'Kendalikan semua perangkat pintar Anda dari satu aplikasi',
    slide2Title: 'Otomasi Cerdas',
    slide2Description: 'Buat otomasi untuk membuat hidup Anda lebih mudah',
    slide3Title: 'Hemat Energi',
    slide3Description: 'Pantau dan optimalkan penggunaan energi Anda',
  },
  auth: {
    welcomeBack: 'Selamat Datang Kembali',
    welcomeToSmartHome: 'Selamat Datang di Smart Home',
    signInSubtitle: 'Masuk ke akun Anda untuk melanjutkan',
    loginDescription:
      'Kontrol rumah pintar Anda dari mana saja, kapan saja dengan keamanan tingkat enterprise',
    username: 'Nama Pengguna',
    usernamePlaceholder: 'Masukkan nama pengguna',
    enterUsername: 'Masukkan nama pengguna Anda',
    usernameRequired: 'Nama pengguna wajib diisi',
    email: 'Email',
    emailPlaceholder: 'Masukkan email',
    enterEmail: 'Masukkan alamat email Anda',
    emailRequired: 'Email wajib diisi',
    emailInvalid: 'Format email tidak valid',
    password: 'Kata Sandi',
    passwordPlaceholder: 'Masukkan kata sandi',
    enterPassword: 'Masukkan kata sandi Anda',
    passwordRequired: 'Kata sandi wajib diisi',
    passwordMinLength: 'Kata sandi minimal 6 karakter',
    confirmPassword: 'Konfirmasi Kata Sandi',
    confirmPasswordPlaceholder: 'Masukkan ulang kata sandi',
    confirmPasswordRequired: 'Konfirmasi kata sandi wajib diisi',
    passwordMismatch: 'Kata sandi tidak cocok',
    forgotPassword: 'Lupa Kata Sandi?',
    signIn: 'Masuk',
    signingIn: 'Sedang Masuk...',
    signUp: 'Daftar',
    register: 'Daftar',
    registerNow: 'Daftar Sekarang',
    dontHaveAccount: 'Belum punya akun?',
    alreadyHaveAccount: 'Sudah punya akun?',
    loginFailed: 'Login Gagal',
    loginSuccess: 'Login Berhasil',
    invalidCredentials: 'Nama pengguna atau kata sandi salah',
    demoCredentials: 'Kredensial Demo',
    createAccount: 'Buat Akun Baru',
    createAccountSubtitle: 'Daftar untuk memulai menggunakan SmartHome',
    registerSuccess: 'Pendaftaran Berhasil',
    registerFailed: 'Pendaftaran Gagal',
    resetPassword: 'Reset Kata Sandi',
    resetPasswordSubtitle: 'Masukkan email Anda untuk menerima link reset',
    sendResetLink: 'Kirim Link Reset',
    backToLogin: 'Kembali ke Login',
    resetLinkSent: 'Link reset telah dikirim ke email Anda',
    resetLinkFailed: 'Gagal mengirim link reset',
    orContinueWith: 'Atau lanjutkan dengan',
    continueWithGoogle: 'Lanjutkan dengan Google',
    byLoggingIn: 'Dengan masuk, Anda menyetujui',
    and: 'dan',
    termsOfService: 'Syarat Layanan',
    privacyPolicy: 'Kebijakan Privasi',
    securePrivate: 'Aman & Privat',
    securePrivateDesc:
      'Data Anda dienkripsi end-to-end dengan standar keamanan tingkat enterprise',
    realtimeControl: 'Kontrol Real-time',
    realtimeControlDesc:
      'Kendalikan perangkat Anda secara instan dari mana saja dengan latensi minimal',
    roleBasedAccess: 'Akses Berbasis Peran',
    roleBasedAccessDesc:
      'Kelola izin pengguna dengan kontrol akses yang fleksibel dan aman',
  },
  navigation: {
    home: 'Beranda',
    dashboard: 'Dashboard',
    devices: 'Perangkat',
    rooms: 'Ruangan',
    homes: 'Rumah',
    scenes: 'Scene',
    automations: 'Otomasi',
    energy: 'Energi',
    alarms: 'Alarm',
    profile: 'Profil',
    settings: 'Pengaturan',
    notifications: 'Notifikasi',
    appInfo: 'Info Aplikasi',
    logout: 'Keluar',
  },
  dashboard: {
    title: 'Dashboard',
    welcome: 'Selamat Datang',
    quickActions: 'Aksi Cepat',
    recentActivity: 'Aktivitas Terkini',
    statistics: 'Statistik',
    activeDevices: 'Perangkat Aktif',
    totalRooms: 'Total Ruangan',
    activeScenes: 'Scene Aktif',
    automationRuns: 'Otomasi Berjalan',
  },
  devices: {
    title: 'Perangkat',
    allDevices: 'Semua Perangkat',
    addDevice: 'Tambah Perangkat',
    noDevices: 'Belum ada perangkat',
    deviceStatus: 'Status Perangkat',
    online: 'Online',
    offline: 'Offline',
    turnOn: 'Nyalakan',
    turnOff: 'Matikan',
    brightness: 'Kecerahan',
    temperature: 'Suhu',
    humidity: 'Kelembaban',
  },
  rooms: {
    title: 'Ruangan',
    allRooms: 'Semua Ruangan',
    addRoom: 'Tambah Ruangan',
    noRooms: 'Belum ada ruangan',
    roomName: 'Nama Ruangan',
    deviceCount: 'Jumlah Perangkat',
  },
  scenes: {
    title: 'Scene',
    allScenes: 'Semua Scene',
    addScene: 'Tambah Scene',
    noScenes: 'Belum ada scene',
    sceneName: 'Nama Scene',
    activate: 'Aktifkan',
    edit: 'Edit',
    delete: 'Hapus',
  },
  automations: {
    title: 'Otomasi',
    allAutomations: 'Semua Otomasi',
    addAutomation: 'Tambah Otomasi',
    noAutomations: 'Belum ada otomasi',
    automationName: 'Nama Otomasi',
    enabled: 'Aktif',
    disabled: 'Nonaktif',
    lastRun: 'Terakhir Dijalankan',
  },
  profile: {
    title: 'Profil',
    editProfile: 'Edit Profil',
    changePassword: 'Ubah Kata Sandi',
    accountSettings: 'Pengaturan Akun',
    personalInfo: 'Informasi Pribadi',
    fullName: 'Nama Lengkap',
    phoneNumber: 'Nomor Telepon',
    address: 'Alamat',
    save: 'Simpan',
    cancel: 'Batal',
  },
  settings: {
    title: 'Pengaturan',
    general: 'Umum',
    appearance: 'Tampilan',
    language: 'Bahasa',
    theme: 'Tema',
    darkMode: 'Mode Gelap',
    lightMode: 'Mode Terang',
    notifications: 'Notifikasi',
    pushNotifications: 'Notifikasi Push',
    emailNotifications: 'Notifikasi Email',
    security: 'Keamanan',
    twoFactorAuth: 'Autentikasi Dua Faktor',
    about: 'Tentang',
    version: 'Versi',
    termsOfService: 'Syarat Layanan',
    privacyPolicy: 'Kebijakan Privasi',
  },
  common: {
    loading: 'Memuat...',
    error: 'Terjadi Kesalahan',
    success: 'Berhasil',
    confirm: 'Konfirmasi',
    cancel: 'Batal',
    save: 'Simpan',
    delete: 'Hapus',
    edit: 'Edit',
    add: 'Tambah',
    search: 'Cari',
    filter: 'Filter',
    sort: 'Urutkan',
    refresh: 'Muat Ulang',
    retry: 'Coba Lagi',
    close: 'Tutup',
    back: 'Kembali',
    backToHome: 'Kembali ke Beranda',
    next: 'Selanjutnya',
    previous: 'Sebelumnya',
    done: 'Selesai',
    yes: 'Ya',
    no: 'Tidak',
    skip: 'Lewati',
    getStarted: 'Mulai',
    networkError: 'Tidak dapat terhubung ke server',
    connectionFailed: 'Koneksi Gagal',
    footerText: 'Smart Home. Semua hak dilindungi.',
  },
  alerts: {
    confirmDelete: 'Apakah Anda yakin ingin menghapus?',
    confirmLogout: 'Apakah Anda yakin ingin keluar?',
    unsavedChanges: 'Anda memiliki perubahan yang belum disimpan',
    networkError: 'Tidak dapat terhubung ke server',
    serverError: 'Terjadi kesalahan pada server',
    permissionDenied: 'Izin ditolak',
  },
};

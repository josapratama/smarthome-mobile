// TODO: replace all mock data with real API calls

export const MOCK_QUICK_ACTIONS = [
  {
    id: 1,
    label: 'Lampu Ruang Tamu',
    icon: 'lightbulb',
    status: 'on',
    color: '#f59e0b',
  },
  {
    id: 2,
    label: 'AC Kamar Tidur',
    icon: 'air-conditioner',
    status: 'off',
    color: '#3b82f6',
  },
  {
    id: 3,
    label: 'Kunci Pintu',
    icon: 'lock',
    status: 'locked',
    color: '#10b981',
  },
  {id: 4, label: 'Kamera CCTV', icon: 'cctv', status: 'on', color: '#ef4444'},
];

export const MOCK_ALERTS = [
  {
    id: 1,
    title: 'Konsumsi Daya Tinggi',
    message: 'AC Kamar Tidur menggunakan daya 3.8 kW',
    time: '10 menit yang lalu',
    icon: 'alert',
    color: '#f59e0b',
  },
  {
    id: 2,
    title: 'Perangkat Offline',
    message: 'Kamera CCTV tidak terhubung ke jaringan',
    time: '1 jam yang lalu',
    icon: 'wifi-off',
    color: '#ef4444',
  },
];

export const MOCK_ACTIVITIES = [
  {
    id: 1,
    title: 'Lampu Ruang Tamu dinyalakan',
    time: '5 menit yang lalu',
    icon: 'lightbulb',
    color: '#f59e0b',
  },
  {
    id: 2,
    title: 'AC Kamar Tidur dimatikan',
    time: '15 menit yang lalu',
    icon: 'air-conditioner',
    color: '#3b82f6',
  },
  {
    id: 3,
    title: 'Pintu depan dikunci',
    time: '1 jam yang lalu',
    icon: 'lock',
    color: '#10b981',
  },
];

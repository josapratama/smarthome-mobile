import { DrawerContentComponentProps } from '@react-navigation/drawer';

export type MenuItem = {
  name: string;
  icon: string;
  screen: string;
  badge?: number;
};

export type MenuGroup = {
  label: string;
  items: MenuItem[];
};

// Hanya menu sekunder — tab bar sudah handle Dashboard, Perangkat, Rumah, Energi, Profil
export const MENU_GROUPS: MenuGroup[] = [
  {
    label: 'Fitur',
    items: [
      { name: 'Notifikasi', icon: 'bell-outline', screen: 'Notifications' },
      { name: 'Alarm', icon: 'alert-circle-outline', screen: 'Alarms' },
      { name: 'Pesan', icon: 'message-text-outline', screen: 'Messaging' },
      { name: 'Otomasi AI', icon: 'robot', screen: 'Automations' },
    ],
  },
  {
    label: 'Bantuan',
    items: [
      { name: 'Bantuan AI', icon: 'robot-happy-outline', screen: 'Chat' },
      { name: 'FAQ', icon: 'help-circle-outline', screen: 'FAQ' },
      { name: 'Info Aplikasi', icon: 'information-outline', screen: 'AppInfo' },
    ],
  },
  {
    label: 'Akun',
    items: [{ name: 'Pengaturan', icon: 'cog-outline', screen: 'Settings' }],
  },
];

export const useDrawerNavigation = (props: DrawerContentComponentProps) => {
  const getActiveTab = (): string => {
    const mainRoute = props.state.routes[props.state.index];
    if (mainRoute.name !== 'MainTabs') return '';
    const tabState = mainRoute?.state;
    if (!tabState) return 'Dashboard';
    const activeTab = tabState.routes[tabState.index ?? 0];
    return activeTab?.name ?? 'Dashboard';
  };

  const isActive = (screen: string): boolean => {
    return getActiveTab() === screen;
  };

  const navigate = (screen: string) => {
    // Profile ada di dalam MainTabNavigator, bukan root Stack
    if (screen === 'Profile') {
      props.navigation.navigate('MainTabs', { screen: 'Profile' } as any);
      return;
    }
    props.navigation.navigate(screen as any);
  };

  return { isActive, navigate };
};

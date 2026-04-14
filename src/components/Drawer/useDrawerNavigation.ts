import {DrawerContentComponentProps} from '@react-navigation/drawer';

export type MenuItem = {
  name: string;
  icon: string;
  screen: string;
  isTab?: boolean; // Apakah screen ini berada di MainTabNavigator atau di Stack root
};

export const MENU_ITEMS: MenuItem[] = [
  {name: 'Dashboard', icon: 'view-dashboard', screen: 'Dashboard', isTab: true},
  {name: 'Perangkat', icon: 'devices', screen: 'Devices', isTab: true},
  {name: 'Rumah', icon: 'home-outline', screen: 'Homes', isTab: true},
  {name: 'Energi', icon: 'lightning-bolt', screen: 'Energy', isTab: true},
  {name: 'Notifikasi', icon: 'bell-outline', screen: 'Notifications'},
  {name: 'Pesan', icon: 'message-text-outline', screen: 'Messaging'},
  {name: 'Otomasi AI', icon: 'robot', screen: 'Automations'},
  {name: 'Bantuan AI', icon: 'robot-happy-outline', screen: 'Chat'},
  {name: 'FAQ', icon: 'help-circle-outline', screen: 'FAQ'},
  {name: 'Info Aplikasi', icon: 'information-outline', screen: 'AppInfo'},
  {name: 'Pengaturan', icon: 'cog-outline', screen: 'Settings'},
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
    // Untuk tab, cek apakah tab aktif sama dengan screen
    const activeTab = getActiveTab();
    if (activeTab === screen) return true;
    
    // Untuk non-tab, saat ini Drawer hanya hidup di level Root (MainTabs aktif)
    // Jadi jika kita di screen Stack, Drawer biasanya tidak terlihat/aktif
    return false;
  };

  const navigate = (screen: string) => {
    const menuItem = MENU_ITEMS.find(item => item.screen === screen);
    
    if (menuItem?.isTab) {
      // Navigasi ke tab di dalam MainTabs
      props.navigation.navigate('MainTabs', {screen});
    } else {
      // Navigasi ke screen di Stack root (AppNavigator)
      // Karena Drawer berada di dalam Stack (Root screen), kita bisa navigasi langsung
      props.navigation.navigate(screen as any);
    }
  };

  return {isActive, navigate};
};

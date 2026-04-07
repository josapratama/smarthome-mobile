import {DrawerContentComponentProps} from '@react-navigation/drawer';

export type MenuItem = {
  name: string;
  icon: string;
  screen: string; // tab screen name in MainTabNavigator
};

export const MENU_ITEMS: MenuItem[] = [
  {name: 'Dashboard', icon: 'view-dashboard', screen: 'Dashboard'},
  {name: 'Perangkat', icon: 'devices', screen: 'Devices'},
  {name: 'Rumah', icon: 'home-outline', screen: 'Homes'},
  {name: 'Energi', icon: 'lightning-bolt', screen: 'Energy'},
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
    const tabState = mainRoute?.state;
    if (!tabState) return 'Dashboard';
    const activeTab = tabState.routes[tabState.index ?? 0];
    return activeTab?.name ?? 'Dashboard';
  };

  const isActive = (screen: string): boolean => getActiveTab() === screen;

  const navigate = (screen: string) => {
    // @ts-ignore
    props.navigation.navigate('MainTabs', {screen});
  };

  return {isActive, navigate};
};

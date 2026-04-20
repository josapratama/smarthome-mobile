import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { styles } from '../homeDetail.styles';

export type HomeTab = 'rooms' | 'members' | 'tariff';

type TabConfig = { key: HomeTab; label: string; icon: string };

const ALL_TABS: TabConfig[] = [
  { key: 'rooms', label: 'Ruangan', icon: 'door-open' },
  { key: 'members', label: 'Anggota', icon: 'account-group' },
  { key: 'tariff', label: 'Tarif', icon: 'lightning-bolt' },
];

type Props = {
  activeTab: HomeTab;
  colors: AppColors;
  isOwner: boolean;
  onTabChange: (tab: HomeTab) => void;
};

export const HomeTabBar = ({
  activeTab,
  colors,
  isOwner,
  onTabChange,
}: Props) => {
  const tabs = isOwner ? ALL_TABS : ALL_TABS.filter(t => t.key !== 'tariff');

  return (
    <View style={[styles.tabBar, { borderBottomColor: colors.cardBorder }]}>
      {tabs.map(tab => {
        const active = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              active && {
                borderBottomColor: colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => onTabChange(tab.key)}
          >
            <Icon
              name={tab.icon}
              size={16}
              color={active ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: active ? colors.primary : colors.textMuted },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {AppColors} from '@/theme';
import {NotifTab, NOTIF_TABS} from '../notifications.types';

type Props = {
  activeTab: NotifTab;
  badges: Record<NotifTab, number>;
  colors: AppColors;
  onTabChange: (tab: NotifTab) => void;
};

export const NotificationsTabBar = ({
  activeTab,
  badges,
  colors,
  onTabChange,
}: Props) => (
  <View style={[styles.container, {borderBottomColor: colors.cardBorder}]}>
    {NOTIF_TABS.map(tab => {
      const active = activeTab === tab.key;
      const badge = badges[tab.key];
      return (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tab,
            active && {borderBottomColor: colors.primary, borderBottomWidth: 2},
          ]}
          onPress={() => onTabChange(tab.key)}>
          <Text
            style={[
              styles.label,
              {color: active ? colors.primary : colors.textMuted},
            ]}>
            {tab.label}
          </Text>
          {badge > 0 && (
            <View style={[styles.badge, {backgroundColor: colors.primary}]}>
              <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: {flexDirection: 'row', borderBottomWidth: 1},
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  label: {fontSize: 14, fontWeight: '600'},
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {color: '#fff', fontSize: 11, fontWeight: '700'},
});

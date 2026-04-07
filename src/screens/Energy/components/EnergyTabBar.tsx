import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {EnergyTab, ENERGY_TABS} from '../energy.types';

type Props = {
  activeTab: EnergyTab;
  colors: AppColors;
  onTabChange: (tab: EnergyTab) => void;
};

export const EnergyTabBar = ({activeTab, colors, onTabChange}: Props) => (
  <View style={[styles.container, {borderBottomColor: colors.cardBorder}]}>
    {ENERGY_TABS.map(tab => {
      const active = activeTab === tab.key;
      return (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tab,
            active && {borderBottomColor: colors.primary, borderBottomWidth: 2},
          ]}
          onPress={() => onTabChange(tab.key)}>
          <Icon
            name={tab.icon}
            size={16}
            color={active ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.label,
              {color: active ? colors.primary : colors.textMuted},
            ]}>
            {tab.label}
          </Text>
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
    gap: 5,
    paddingVertical: 12,
  },
  label: {fontSize: 12, fontWeight: '600'},
});

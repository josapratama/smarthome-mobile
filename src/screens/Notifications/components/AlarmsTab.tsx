import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {Alarm, AlarmStatus} from '@/services/alarms';
import {AlarmCard} from './AlarmCard';
import {ALARM_FILTERS} from '../notifications.types';

type Props = {
  alarms: Alarm[];
  activeFilter: AlarmStatus | 'ALL';
  isLoading: boolean;
  colors: AppColors;
  onFilterChange: (filter: AlarmStatus | 'ALL') => void;
  onRefresh: () => void;
  onPress: (alarm: Alarm) => void;
};

export const AlarmsTab = ({
  alarms,
  activeFilter,
  isLoading,
  colors,
  onFilterChange,
  onRefresh,
  onPress,
}: Props) => (
  <>
    <View style={[styles.filterBar, {borderBottomColor: colors.cardBorder}]}>
      {ALARM_FILTERS.map(f => {
        const active = activeFilter === f.value;
        return (
          <TouchableOpacity
            key={f.value}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.chip,
                borderColor: active ? colors.primary : colors.chipBorder,
              },
            ]}
            onPress={() => onFilterChange(f.value)}>
            <Text
              style={[
                styles.chipText,
                {color: active ? '#fff' : colors.textSecondary},
              ]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>

    {isLoading ? (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    ) : (
      <FlatList
        data={alarms}
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => (
          <AlarmCard
            alarm={item}
            colors={colors}
            onPress={() => onPress(item)}
          />
        )}
        contentContainerStyle={styles.list}
        onRefresh={onRefresh}
        refreshing={isLoading}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon
              name="bell-check-outline"
              size={64}
              color={colors.textMuted}
            />
            <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
              Tidak ada alarm
            </Text>
          </View>
        }
      />
    )}
  </>
);

const styles = StyleSheet.create({
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {fontSize: 13, fontWeight: '600'},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  list: {padding: 16},
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
});

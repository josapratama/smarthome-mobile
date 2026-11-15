import React, {useState, useLayoutEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  TextInput,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {devicesApi, DeviceType} from '@/services/devices';
import {DeviceCard} from './components/DeviceCard';

const FILTERS: {label: string; value: DeviceType | 'ALL'}[] = [
  {label: 'Semua', value: 'ALL'},
  {label: 'Lampu', value: 'LIGHT'},
  {label: 'Kipas', value: 'FAN'},
  {label: 'Sensor', value: 'SENSOR_NODE'},
  {label: 'Power', value: 'POWER_METER'},
];

export const DevicesScreen = () => {
  const colors = useAppColors();
  const navigation = useNavigation<any>();
  const [filter, setFilter] = useState<DeviceType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const {
    data: devices = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['devices'],
    queryFn: () => devicesApi.list(),
    retry: false,
  });

  const filtered = devices.filter(d => {
    const matchType = filter === 'ALL' || d.deviceType === filter;
    const matchSearch = d.deviceName
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const onlineCount = devices.filter(d => d.status).length;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={{paddingHorizontal: 12, paddingVertical: 8, marginRight: 4}}
          onPress={() => refetch()}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="refresh" size={22} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, colors, refetch]);

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {/* Search */}
      <View
        style={[
          styles.searchBar,
          {backgroundColor: colors.inputBg, borderColor: colors.cardBorder},
        ]}>
        <Icon name="magnify" size={20} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari perangkat..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, {color: colors.text}]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, {borderBottomColor: colors.cardBorder}]}>
        <Text style={[styles.statsText, {color: colors.textSecondary}]}>
          {devices.length} perangkat ·{' '}
          <Text style={{color: '#10b981', fontWeight: '700'}}>
            {onlineCount} online
          </Text>
          {' · '}
          <Text style={{color: colors.textMuted}}>
            {devices.length - onlineCount} offline
          </Text>
        </Text>
      </View>

      {/* Filter chips */}
      <View style={[styles.filterBar, {borderBottomColor: colors.cardBorder}]}>
        {FILTERS.map(f => {
          const active = filter === f.value;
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
              onPress={() => setFilter(f.value)}>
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
          data={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => (
            <DeviceCard
              device={item}
              colors={colors}
              onPress={() =>
                navigation.navigate('DeviceDetail', {deviceId: item.id})
              }
            />
          )}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="devices" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
                {search ? 'Tidak ada hasil pencarian' : 'Belum ada perangkat'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {flex: 1, fontSize: 14, paddingVertical: 0},
  statsRow: {paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1},
  statsText: {fontSize: 13},
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {fontSize: 12, fontWeight: '600'},
  list: {padding: 16},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
});



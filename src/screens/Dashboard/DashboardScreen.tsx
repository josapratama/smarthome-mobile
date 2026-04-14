import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppColors } from '@/theme';
import { useAuthStore } from '@/store/authStore';
import { dashboardApi } from '@/services/dashboard';
import { HomeCard } from './components/HomeCard';
import { AlarmBanner } from './components/AlarmBanner';

export const DashboardScreen = () => {
  const colors = useAppColors();
  const user = useAuthStore(state => state.user);
  const navigation = useNavigation<any>();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getSummary,
    retry: false,
  });

  const totalOpenAlarms =
    data?.homes.reduce((sum, h) => sum + h.openAlarms, 0) ?? 0;
  const totalOnline =
    data?.homes.reduce((sum, h) => sum + h.devicesOnline, 0) ?? 0;
  const totalOffline =
    data?.homes.reduce((sum, h) => sum + h.devicesOffline, 0) ?? 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Selamat pagi';
    if (h < 17) return 'Selamat siang';
    return 'Selamat malam';
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>
            {greeting()},
          </Text>
          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.username ?? 'User'}
          </Text>
        </View>
      </View>

      {/* Stats summary */}
      {!isLoading && data && (
        <View style={styles.statsRow}>
          {[
            {
              icon: 'home',
              label: 'Home',
              value: data.myHomesCount,
              color: colors.primary,
            },
            {
              icon: 'wifi',
              label: 'Online',
              value: totalOnline,
              color: colors.success,
            },
            {
              icon: 'wifi-off',
              label: 'Offline',
              value: totalOffline,
              color: colors.textMuted,
            },
            {
              icon: 'alert',
              label: 'Alarm',
              value: totalOpenAlarms,
              color: colors.error,
            },
          ].map(item => (
            <View
              key={item.label}
              style={[
                styles.statCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              <Icon name={item.icon} size={20} color={item.color} />
              <Text style={[styles.statValue, { color: colors.text }]}>
                {item.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Alarm banner */}
      <AlarmBanner
        count={totalOpenAlarms}
        colors={colors}
        onPress={() => navigation.navigate('Alarms')}
      />

      {/* Pending invites */}
      {(data?.pendingInvitesCount ?? 0) > 0 && (
        <TouchableOpacity
          style={[
            styles.inviteBanner,
            {
              backgroundColor: `${colors.primary}10`,
              borderColor: `${colors.primary}25`,
            },
          ]}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Icon name="account-plus" size={16} color={colors.primary} />
          <Text style={[styles.inviteText, { color: colors.primary }]}>
            {data!.pendingInvitesCount} undangan home menunggu
          </Text>
          <Icon name="chevron-right" size={14} color={colors.primary} />
        </TouchableOpacity>
      )}

      {/* Homes list */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Home Saya
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Homes')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              Kelola
            </Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : data?.homes.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <Icon name="home-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Belum ada home
            </Text>
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('Homes')}
            >
              <Text style={styles.emptyBtnText}>Buat Home</Text>
            </TouchableOpacity>
          </View>
        ) : (
          data?.homes.map(home => (
            <HomeCard
              key={home.id}
              home={home}
              colors={colors}
              onPress={() =>
                navigation.navigate('HomeDetail', {
                  homeId: home.id,
                  homeName: home.name,
                })
              }
              onDevicePress={deviceId =>
                navigation.navigate('Devices', {
                  screen: 'DeviceDetail',
                  params: { deviceId },
                })
              }
            />
          ))
        )}
      </View>

      {/* Quick nav */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Menu Cepat
        </Text>
        <View style={styles.quickNav}>
          {[
            { icon: 'devices', label: 'Perangkat', screen: 'Devices' },
            { icon: 'lightning-bolt', label: 'Energi', screen: 'Energy' },
            { icon: 'robot', label: 'Otomasi', screen: 'Automations' },
            { icon: 'bell', label: 'Notifikasi', screen: 'Notifications' },
          ].map(item => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.quickItem,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
              onPress={() => navigation.navigate(item.screen as any)}
            >
              <Icon name={item.icon} size={24} color={colors.primary} />
              <Text style={[styles.quickLabel, { color: colors.text }]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  greeting: { fontSize: 13, marginBottom: 2 },
  userName: { fontSize: 22, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 18, fontWeight: '700' },
  statLabel: { fontSize: 10 },
  inviteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  inviteText: { flex: 1, fontSize: 13, fontWeight: '600' },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  seeAll: { fontSize: 13, fontWeight: '600' },
  center: { paddingVertical: 32, alignItems: 'center' },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: { fontSize: 14 },
  emptyBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  quickNav: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickItem: {
    width: '47%',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  quickLabel: { fontSize: 13, fontWeight: '600' },
});

import React, { useRef, useState, useLayoutEffect } from 'react';
import { View, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAppColors } from '@/theme';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { homesApi } from '@/services/homes';
import { homeChatApi } from '@/services/messaging';
import { StatsBar } from './components/StatsBar';
import { HomeTabBar, HomeTab } from './components/HomeTabBar';
import { RoomsTab } from './components/RoomsTab';
import { MembersTab } from './components/MembersTab';
import { TariffSettingsTab } from './components/TariffSettingsTab';
import { styles } from './homeDetail.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const HomeDetailScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const user = useAuthStore(state => state.user);
  const { homeId, homeName } = route.params as {
    homeId: number;
    homeName?: string;
  };

  const [activeTab, setActiveTab] = useState<HomeTab>('rooms');
  const scrollRef = useRef<ScrollView>(null);

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms', homeId],
    queryFn: () => homesApi.getRooms(homeId),
  });

  const { data: members = [] } = useQuery({
    queryKey: ['members', homeId],
    queryFn: () => homesApi.getMembers(homeId),
  });

  const activeMembers = members.filter(m => m.status === 'ACTIVE').length;

  // Cek apakah user adalah owner home ini
  const isOwner =
    members.find(m => m.userId === user?.id)?.roleInHome === 'OWNER' ||
    // Fallback: cek dari homes list jika belum ada di members
    false;

  // Tabs yang tersedia tergantung role
  const TABS: HomeTab[] = isOwner
    ? ['rooms', 'members', 'tariff']
    : ['rooms', 'members'];

  // Header: chat button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={{ paddingHorizontal: 12, paddingVertical: 8, marginRight: 4 }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={async () => {
            try {
              const conv = await homeChatApi.getConversations();
              const existing = conv.find(c => c.homeId === homeId);
              if (existing) {
                navigation.navigate('HomeChat', {
                  conversationId: existing.id,
                  homeId,
                  homeName: homeName ?? existing.home.name,
                });
              } else {
                navigation.navigate('HomeChat', {
                  conversationId: 0,
                  homeId,
                  homeName: homeName ?? 'Chat Rumah',
                });
              }
            } catch {
              navigation.navigate('HomeChat', {
                conversationId: 0,
                homeId,
                homeName: homeName ?? 'Chat Rumah',
              });
            }
          }}
        >
          <Icon name="message-text-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, homeId, homeName, colors]);

  const handleTabChange = (tab: HomeTab) => {
    const index = TABS.indexOf(tab);
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setActiveTab(tab);
  };

  const handleScroll = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    const tab = TABS[index];
    if (tab && tab !== activeTab) setActiveTab(tab);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatsBar
        roomCount={rooms.length}
        memberCount={activeMembers}
        colors={colors}
      />
      <HomeTabBar
        activeTab={activeTab}
        colors={colors}
        isOwner={isOwner}
        onTabChange={handleTabChange}
      />

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleScroll}
        style={{ flex: 1 }}
      >
        {/* Tab: Ruangan */}
        <View style={{ width: SCREEN_WIDTH, flex: 1 }}>
          <RoomsTab homeId={homeId} colors={colors} />
        </View>

        {/* Tab: Anggota */}
        <View style={{ width: SCREEN_WIDTH, flex: 1 }}>
          <MembersTab
            homeId={homeId}
            currentUserId={user?.id}
            colors={colors}
          />
        </View>

        {/* Tab: Tarif (owner only) */}
        {isOwner && (
          <View style={{ width: SCREEN_WIDTH, flex: 1 }}>
            <TariffSettingsTab homeId={homeId} colors={colors} />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

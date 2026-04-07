import React, {useRef, useState, useLayoutEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useRoomDetail} from './hooks/useRoomDetail';
import {DevicesTab} from './components/DevicesTab';
import {AccessTab} from './components/AccessTab';
import {PrivacySheet} from './components/PrivacySheet';
import {GrantAccessSheet} from './components/GrantAccessSheet';
import {styles} from './roomDetail.styles';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
type Tab = 'devices' | 'access';
const TABS: Tab[] = ['devices', 'access'];

export const RoomDetailScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const {roomId, homeId} = route.params as {
    roomId: number;
    roomName: string;
    homeId?: number;
  };

  const [activeTab, setActiveTab] = useState<Tab>('devices');
  const scrollRef = useRef<ScrollView>(null);

  const {
    devicesQuery,
    grantsQuery,
    devices,
    grants,
    availableMembers,
    onlineCount,
    showPrivacySheet,
    setShowPrivacySheet,
    showGrantSheet,
    setShowGrantSheet,
    handleRevoke,
    handleSetPrivacy,
    handleGrant,
    isSavingPrivacy,
    isSavingGrant,
  } = useRoomDetail(roomId, homeId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={{paddingHorizontal: 12, paddingVertical: 8, marginRight: 4}}
          onPress={() => setShowPrivacySheet(true)}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="shield-lock-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, colors, setShowPrivacySheet]);

  const handleTabChange = (tab: Tab) => {
    scrollRef.current?.scrollTo({
      x: TABS.indexOf(tab) * SCREEN_WIDTH,
      animated: true,
    });
    setActiveTab(tab);
  };

  const handleScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    const tab = TABS[idx];
    if (tab && tab !== activeTab) setActiveTab(tab);
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {/* Stats bar */}
      <View
        style={[
          styles.statsBar,
          {backgroundColor: colors.card, borderBottomColor: colors.cardBorder},
        ]}>
        <View style={styles.statItem}>
          <Icon name="devices" size={14} color={colors.textMuted} />
          <Text style={[styles.statText, {color: colors.textMuted}]}>
            {devices.length} perangkat
          </Text>
        </View>
        {onlineCount > 0 && (
          <>
            <View
              style={[styles.statDivider, {backgroundColor: colors.cardBorder}]}
            />
            <View style={styles.statItem}>
              <View style={[styles.onlineDot, {backgroundColor: '#10b981'}]} />
              <Text style={[styles.statText, {color: '#10b981'}]}>
                {onlineCount} online
              </Text>
            </View>
          </>
        )}
        {grants.length > 0 && (
          <>
            <View
              style={[styles.statDivider, {backgroundColor: colors.cardBorder}]}
            />
            <View style={styles.statItem}>
              <Icon name="account-key" size={14} color={colors.textMuted} />
              <Text style={[styles.statText, {color: colors.textMuted}]}>
                {grants.length} akses
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Tab bar */}
      <View
        style={[
          styles.tabBar,
          {backgroundColor: colors.card, borderBottomColor: colors.cardBorder},
        ]}>
        {TABS.map(tab => {
          const active = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                active && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 2,
                },
              ]}
              onPress={() => handleTabChange(tab)}
              activeOpacity={0.7}>
              <Icon
                name={tab === 'devices' ? 'devices' : 'account-key'}
                size={16}
                color={active ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {color: active ? colors.primary : colors.textMuted},
                ]}>
                {tab === 'devices' ? 'Perangkat' : 'Akses'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Swipeable tabs */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleScroll}
        style={{flex: 1}}>
        <View style={{width: SCREEN_WIDTH, flex: 1}}>
          <DevicesTab
            devices={devices}
            isLoading={devicesQuery.isLoading}
            isRefetching={devicesQuery.isRefetching}
            refetch={devicesQuery.refetch}
            colors={colors}
            onDevicePress={id =>
              navigation.navigate('DeviceDetail', {deviceId: id})
            }
          />
        </View>
        <View style={{width: SCREEN_WIDTH, flex: 1}}>
          <AccessTab
            grants={grants}
            isLoading={grantsQuery.isLoading}
            isRefetching={grantsQuery.isRefetching}
            refetch={grantsQuery.refetch}
            colors={colors}
            onRevoke={handleRevoke}
            onAddGrant={() => setShowGrantSheet(true)}
            hasAvailableMembers={availableMembers.length > 0}
          />
        </View>
      </ScrollView>

      <PrivacySheet
        visible={showPrivacySheet}
        colors={colors}
        isSaving={isSavingPrivacy}
        onSelect={handleSetPrivacy}
        onClose={() => setShowPrivacySheet(false)}
      />

      <GrantAccessSheet
        visible={showGrantSheet}
        members={availableMembers}
        colors={colors}
        isSaving={isSavingGrant}
        onGrant={handleGrant}
        onClose={() => setShowGrantSheet(false)}
      />
    </View>
  );
};



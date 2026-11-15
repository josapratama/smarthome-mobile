import React, {useState, useLayoutEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Pressable,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useAuthStore} from '@/store/authStore';
import {directMessagesApi, homeChatApi} from '@/services/messaging';
import {homesApi} from '@/services/homes';
import type {DirectConversation, HomeConversation} from '@/services/messaging';

type Tab = 'dm' | 'home';

export const MessagingScreen = () => {
  const colors = useAppColors();
  const navigation = useNavigation<any>();
  const user = useAuthStore(s => s.user);
  const [activeTab, setActiveTab] = useState<Tab>('dm');
  const [showNewDM, setShowNewDM] = useState(false);

  const dmQuery = useQuery({
    queryKey: ['dm-conversations'],
    queryFn: directMessagesApi.getConversations,
  });
  const homeQuery = useQuery({
    queryKey: ['home-conversations'],
    queryFn: homeChatApi.getConversations,
  });

  // Header button: compose new DM (only on DM tab)
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        activeTab === 'dm' ? (
          <TouchableOpacity
            style={{paddingHorizontal: 12, paddingVertical: 8, marginRight: 4}}
            onPress={() => setShowNewDM(true)}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="pencil-plus-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, activeTab, colors]);

  const openDM = (recipientId: number, recipientName: string) => {
    setShowNewDM(false);
    // Find existing conversation or navigate with recipientId to create on send
    const existing = dmQuery.data?.find(c => c.otherUser.id === recipientId);
    navigation.navigate('DirectChat', {
      conversationId: existing?.id ?? 0,
      recipientId,
      recipientName,
    });
  };

  return (
    <View style={[s.container, {backgroundColor: colors.background}]}>
      {/* Tab bar */}
      <View
        style={[
          s.tabBar,
          {backgroundColor: colors.card, borderBottomColor: colors.cardBorder},
        ]}>
        {(['dm', 'home'] as Tab[]).map(tab => {
          const active = activeTab === tab;
          const label = tab === 'dm' ? 'Pesan Langsung' : 'Chat Rumah';
          const icon = tab === 'dm' ? 'message-text-outline' : 'home-group';
          const count =
            tab === 'dm'
              ? dmQuery.data?.reduce((s, c) => s + c.unreadCount, 0) ?? 0
              : homeQuery.data?.reduce((s, c) => s + c.unreadCount, 0) ?? 0;
          return (
            <TouchableOpacity
              key={tab}
              style={[
                s.tab,
                active && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 2,
                },
              ]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}>
              <Icon
                name={icon}
                size={18}
                color={active ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  s.tabLabel,
                  {color: active ? colors.primary : colors.textMuted},
                ]}>
                {label}
              </Text>
              {count > 0 && (
                <View style={[s.badge, {backgroundColor: colors.primary}]}>
                  <Text style={s.badgeText}>{count > 99 ? '99+' : count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === 'dm' ? (
        <DMList
          query={dmQuery}
          currentUserId={user?.id}
          colors={colors}
          onPress={(conv: DirectConversation) =>
            navigation.navigate('DirectChat', {
              conversationId: conv.id,
              recipientId: conv.otherUser.id,
              recipientName: conv.otherUser.username,
            })
          }
        />
      ) : (
        <HomeChatList
          query={homeQuery}
          colors={colors}
          onPress={(conv: HomeConversation) =>
            navigation.navigate('HomeChat', {
              conversationId: conv.id,
              homeId: conv.homeId,
              homeName: conv.home.name,
            })
          }
        />
      )}

      <NewDMSheet
        visible={showNewDM}
        currentUserId={user?.id}
        colors={colors}
        onSelect={openDM}
        onClose={() => setShowNewDM(false)}
      />
    </View>
  );
};

// ─── New DM Sheet ─────────────────────────────────────────────────────────────

const NewDMSheet = ({
  visible,
  currentUserId,
  colors,
  onSelect,
  onClose,
}: {
  visible: boolean;
  currentUserId?: number;
  colors: any;
  onSelect: (id: number, name: string) => void;
  onClose: () => void;
}) => {
  const {data: homes = []} = useQuery({
    queryKey: ['homes'],
    queryFn: homesApi.list,
    enabled: visible,
  });

  // Collect unique members across all homes (excluding self)
  const {data: allMembers = []} = useQuery({
    queryKey: ['all-home-members', homes.map(h => h.id)],
    queryFn: async () => {
      const results = await Promise.all(
        homes.map(h => homesApi.getMembers(h.id)),
      );
      const flat = results.flat();
      const seen = new Set<number>();
      return flat.filter(m => {
        if (m.userId === currentUserId || m.status !== 'ACTIVE') return false;
        if (seen.has(m.userId)) return false;
        seen.add(m.userId);
        return true;
      });
    },
    enabled: visible && homes.length > 0,
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable style={s.overlay} onPress={onClose}>
        <Pressable
          style={[s.sheet, {backgroundColor: colors.card}]}
          onPress={() => {}}>
          <View style={[s.sheetHandle, {backgroundColor: colors.cardBorder}]} />
          <Text style={[s.sheetTitle, {color: colors.text}]}>Pesan Baru</Text>
          <Text style={[s.sheetSub, {color: colors.textMuted}]}>
            Pilih anggota rumah untuk dikirim pesan
          </Text>
          <FlatList
            data={allMembers}
            keyExtractor={item => String(item.userId)}
            style={{maxHeight: 360}}
            contentContainerStyle={{gap: 4, paddingBottom: 8}}
            renderItem={({item}) => (
              <TouchableOpacity
                style={[s.memberRow, {borderColor: colors.cardBorder}]}
                onPress={() =>
                  onSelect(
                    item.userId,
                    item.userName ?? item.userEmail ?? `User #${item.userId}`,
                  )
                }
                activeOpacity={0.7}>
                <View
                  style={[
                    s.memberAvatar,
                    {backgroundColor: `${colors.primary}20`},
                  ]}>
                  <Text style={[s.memberAvatarText, {color: colors.primary}]}>
                    {(item.userName ?? item.userEmail ?? '?')
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>
                <View style={{flex: 1}}>
                  <Text style={[s.memberName, {color: colors.text}]}>
                    {item.userName ?? `User #${item.userId}`}
                  </Text>
                  {item.userEmail && (
                    <Text
                      style={[s.memberEmail, {color: colors.textMuted}]}
                      numberOfLines={1}>
                      {item.userEmail}
                    </Text>
                  )}
                </View>
                <Icon name="chevron-right" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={{alignItems: 'center', paddingVertical: 32, gap: 8}}>
                <Icon
                  name="account-group-outline"
                  size={40}
                  color={colors.textMuted}
                />
                <Text style={{color: colors.textMuted, fontSize: 13}}>
                  Tidak ada anggota rumah lain
                </Text>
              </View>
            }
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ─── DM List ──────────────────────────────────────────────────────────────────

const DMList = ({query, currentUserId, colors, onPress}: any) => {
  if (query.isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <FlatList
      data={query.data ?? []}
      keyExtractor={(item: DirectConversation) => String(item.id)}
      contentContainerStyle={s.list}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={query.refetch}
          tintColor={colors.primary}
        />
      }
      renderItem={({item}: {item: DirectConversation}) => {
        const last = item.messages?.[0];
        const isMe = last?.senderId === currentUserId;
        return (
          <TouchableOpacity
            style={[
              s.convCard,
              {backgroundColor: colors.card, borderColor: colors.cardBorder},
            ]}
            onPress={() => onPress(item)}
            activeOpacity={0.7}>
            <View style={[s.avatar, {backgroundColor: `${colors.primary}20`}]}>
              <Text style={[s.avatarText, {color: colors.primary}]}>
                {item.otherUser.username.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={s.convInfo}>
              <View style={s.convRow}>
                <Text
                  style={[s.convName, {color: colors.text}]}
                  numberOfLines={1}>
                  {item.otherUser.username}
                </Text>
                {last && (
                  <Text style={[s.convTime, {color: colors.textMuted}]}>
                    {formatTime(last.createdAt)}
                  </Text>
                )}
              </View>
              <View style={s.convRow}>
                <Text
                  numberOfLines={1}
                  style={[
                    s.convPreview,
                    {
                      color:
                        item.unreadCount > 0 ? colors.text : colors.textMuted,
                      fontWeight: item.unreadCount > 0 ? '600' : '400',
                    },
                  ]}>
                  {last
                    ? `${isMe ? 'Kamu: ' : ''}${last.content}`
                    : 'Belum ada pesan'}
                </Text>
                {item.unreadCount > 0 && (
                  <View
                    style={[s.unreadBadge, {backgroundColor: colors.primary}]}>
                    <Text style={s.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="message-outline"
          text="Belum ada percakapan"
          hint="Tekan ✏️ di atas untuk mulai pesan baru"
          colors={colors}
        />
      }
    />
  );
};

// ─── Home Chat List ───────────────────────────────────────────────────────────

const HomeChatList = ({query, colors, onPress}: any) => {
  if (query.isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <FlatList
      data={query.data ?? []}
      keyExtractor={(item: HomeConversation) => String(item.id)}
      contentContainerStyle={s.list}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={query.refetch}
          tintColor={colors.primary}
        />
      }
      renderItem={({item}: {item: HomeConversation}) => {
        const last = item.messages?.[0];
        return (
          <TouchableOpacity
            style={[
              s.convCard,
              {backgroundColor: colors.card, borderColor: colors.cardBorder},
            ]}
            onPress={() => onPress(item)}
            activeOpacity={0.7}>
            <View style={[s.avatar, {backgroundColor: `${colors.success}20`}]}>
              <Icon name="home" size={22} color={colors.success} />
            </View>
            <View style={s.convInfo}>
              <View style={s.convRow}>
                <Text
                  style={[s.convName, {color: colors.text}]}
                  numberOfLines={1}>
                  {item.home.name}
                </Text>
                {last && (
                  <Text style={[s.convTime, {color: colors.textMuted}]}>
                    {formatTime(last.createdAt)}
                  </Text>
                )}
              </View>
              <View style={s.convRow}>
                <Text
                  numberOfLines={1}
                  style={[
                    s.convPreview,
                    {
                      color: colors.textMuted,
                      fontWeight: item.unreadCount > 0 ? '600' : '400',
                    },
                  ]}>
                  {last
                    ? `${last.sender?.username ?? 'Seseorang'}: ${last.content}`
                    : 'Belum ada pesan'}
                </Text>
                {item.unreadCount > 0 && (
                  <View
                    style={[s.unreadBadge, {backgroundColor: colors.success}]}>
                    <Text style={s.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="home-group"
          text="Belum ada chat rumah"
          hint="Chat rumah muncul otomatis saat kamu bergabung ke rumah"
          colors={colors}
        />
      }
    />
  );
};

const EmptyState = ({
  icon,
  text,
  hint,
  colors,
}: {
  icon: string;
  text: string;
  hint?: string;
  colors: any;
}) => (
  <View style={s.empty}>
    <Icon name={icon} size={56} color={colors.textMuted} />
    <Text style={[s.emptyText, {color: colors.textSecondary}]}>{text}</Text>
    {hint && (
      <Text style={[s.emptyHint, {color: colors.textMuted}]}>{hint}</Text>
    )}
  </View>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0)
    return d.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'});
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return d.toLocaleDateString('id-ID', {weekday: 'short'});
  return d.toLocaleDateString('id-ID', {day: 'numeric', month: 'short'});
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: {flex: 1},
  tabBar: {flexDirection: 'row', borderBottomWidth: 1},
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
  },
  tabLabel: {fontSize: 13, fontWeight: '600'},
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {color: '#fff', fontSize: 10, fontWeight: '700'},
  list: {padding: 12, gap: 8},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {fontSize: 20, fontWeight: '700'},
  convInfo: {flex: 1, gap: 4},
  convRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  convName: {fontSize: 15, fontWeight: '600', flex: 1},
  convTime: {fontSize: 11},
  convPreview: {fontSize: 13, flex: 1},
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {color: '#fff', fontSize: 11, fontWeight: '700'},
  empty: {
    alignItems: 'center',
    paddingVertical: 72,
    gap: 10,
    paddingHorizontal: 32,
  },
  emptyText: {fontSize: 15, fontWeight: '600', textAlign: 'center'},
  emptyHint: {fontSize: 12, textAlign: 'center', lineHeight: 18},
  // Sheet
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
    paddingTop: 8,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetSub: {fontSize: 13, paddingHorizontal: 20, marginBottom: 12},
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {fontSize: 17, fontWeight: '700'},
  memberName: {fontSize: 14, fontWeight: '600'},
  memberEmail: {fontSize: 12, marginTop: 1},
});



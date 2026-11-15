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
import {MyNotification} from '@/services/notifications';
import {PendingInvite} from '@/services/homes';
import {NotificationCard} from './NotificationCard';

type Props = {
  notifications: MyNotification[];
  unreadCount: number;
  isLoading: boolean;
  colors: AppColors;
  pendingInvites?: PendingInvite[];
  isAccepting?: boolean;
  isDeclining?: boolean;
  onMarkAll: () => void;
  onRefresh: () => void;
  onAcceptInvite?: (homeId: number) => void;
  onDeclineInvite?: (homeId: number) => void;
  onPress: (item: MyNotification) => void;
};

export const NotificationsTab = ({
  notifications,
  unreadCount,
  isLoading,
  colors,
  pendingInvites = [],
  isAccepting,
  isDeclining,
  onMarkAll,
  onRefresh,
  onAcceptInvite,
  onDeclineInvite,
  onPress,
}: Props) => (
  <>
    {/* Pending invites section */}
    {pendingInvites.length > 0 && (
      <View
        style={[styles.inviteSection, {borderBottomColor: colors.cardBorder}]}>
        <View style={styles.inviteSectionHeader}>
          <Icon name="home-account" size={16} color={colors.primary} />
          <Text style={[styles.inviteSectionTitle, {color: colors.text}]}>
            Undangan Home ({pendingInvites.length})
          </Text>
        </View>
        {pendingInvites.map(invite => (
          <View
            key={invite.homeId}
            style={[
              styles.inviteCard,
              {
                backgroundColor: `${colors.primary}08`,
                borderColor: `${colors.primary}25`,
              },
            ]}>
            <View style={styles.inviteInfo}>
              <Text style={[styles.inviteHomeName, {color: colors.text}]}>
                {invite.homeName}
              </Text>
              <Text style={[styles.inviteFrom, {color: colors.textMuted}]}>
                Dari {invite.inviterName} ·{' '}
                {invite.roleInHome === 'MEMBER' ? 'Anggota' : 'Tamu'}
              </Text>
            </View>
            <View style={styles.inviteActions}>
              <TouchableOpacity
                style={[styles.inviteBtn, {backgroundColor: colors.primary}]}
                onPress={() => onAcceptInvite?.(invite.homeId)}
                disabled={isAccepting}>
                {isAccepting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.inviteBtnText}>Terima</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.inviteBtn,
                  {
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                  },
                ]}
                onPress={() => onDeclineInvite?.(invite.homeId)}
                disabled={isDeclining}>
                <Text style={[styles.inviteBtnText, {color: colors.text}]}>
                  Tolak
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    )}

    {unreadCount > 0 && (
      <View
        style={[
          styles.banner,
          {
            backgroundColor: `${colors.primary}10`,
            borderBottomColor: `${colors.primary}20`,
          },
        ]}>
        <Icon name="bell-badge" size={16} color={colors.primary} />
        <Text style={[styles.bannerText, {color: colors.primary}]}>
          {unreadCount} belum dibaca
        </Text>
        <TouchableOpacity onPress={onMarkAll}>
          <Text style={[styles.bannerAction, {color: colors.primary}]}>
            Tandai semua dibaca
          </Text>
        </TouchableOpacity>
      </View>
    )}

    {isLoading ? (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    ) : (
      <FlatList
        data={notifications}
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => (
          <NotificationCard
            notification={item}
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
              Tidak ada notifikasi
            </Text>
          </View>
        }
      />
    )}
  </>
);

const styles = StyleSheet.create({
  inviteSection: {padding: 16, gap: 10, borderBottomWidth: 1},
  inviteSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  inviteSectionTitle: {fontSize: 13, fontWeight: '700'},
  inviteCard: {borderRadius: 12, borderWidth: 1, padding: 12, gap: 10},
  inviteInfo: {gap: 2},
  inviteHomeName: {fontSize: 14, fontWeight: '700'},
  inviteFrom: {fontSize: 12},
  inviteActions: {flexDirection: 'row', gap: 8},
  inviteBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  inviteBtnText: {fontSize: 13, fontWeight: '700', color: '#fff'},
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  bannerText: {flex: 1, fontSize: 13, fontWeight: '600'},
  bannerAction: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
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

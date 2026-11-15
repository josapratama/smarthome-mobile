import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {InviteMemberSheet} from './InviteMemberSheet';
import {styles} from '../homeDetail.styles';
import {useMembers} from '../hooks/useMembers';

const ROLE_COLORS: Record<string, string> = {
  OWNER: '#f59e0b',
  MEMBER: '#3b82f6',
  GUEST: '#10b981',
};
const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Pemilik',
  MEMBER: 'Anggota',
  GUEST: 'Tamu',
};
const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Aktif',
  INVITED: 'Menunggu',
  REVOKED: 'Dicabut',
};

type Props = {homeId: number; currentUserId?: number; colors: AppColors};

export const MembersTab = ({homeId, currentUserId, colors}: Props) => {
  const {
    members,
    isLoading,
    refetch,
    isOwner,
    showInvite,
    setShowInvite,
    inviteEmail,
    setInviteEmail,
    inviteRole,
    setInviteRole,
    handleInvite,
    isInviting,
    handleRemove,
    handleUpdateRole,
    handleTransferOwnership,
  } = useMembers(homeId, currentUserId);

  const promptRoleChange = (userId: number, currentRole: string) => {
    const options = (['MEMBER', 'GUEST'] as const).filter(
      r => r !== currentRole,
    );
    Alert.alert('Ubah Role', 'Pilih role baru untuk anggota ini', [
      ...options.map(role => ({
        text: ROLE_LABELS[role],
        onPress: () => handleUpdateRole(userId, role),
      })),
      {text: 'Batal', style: 'cancel' as const},
    ]);
  };

  const promptTransferOwnership = () => {
    const activeMembers = members.filter(
      m => m.status === 'ACTIVE' && m.userId !== currentUserId,
    );
    if (activeMembers.length === 0) {
      Alert.alert(
        'Info',
        'Tidak ada anggota aktif lain untuk menerima kepemilikan.',
      );
      return;
    }
    Alert.alert(
      'Transfer Kepemilikan',
      'Pilih anggota yang akan menjadi pemilik baru. Tindakan ini tidak dapat dibatalkan.',
      [
        ...activeMembers.map(m => ({
          text: m.userName ?? m.userEmail ?? `User #${m.userId}`,
          onPress: () => handleTransferOwnership(m.userId),
        })),
        {text: 'Batal', style: 'cancel' as const},
      ],
    );
  };

  return (
    <>
      {isOwner && (
        <TouchableOpacity
          style={[
            styles.transferBtn,
            {borderColor: colors.cardBorder, backgroundColor: colors.card},
          ]}
          onPress={promptTransferOwnership}
          activeOpacity={0.7}>
          <Icon name="account-arrow-right" size={16} color={colors.textMuted} />
          <Text style={[styles.transferBtnText, {color: colors.textMuted}]}>
            Transfer Kepemilikan
          </Text>
        </TouchableOpacity>
      )}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={item => String(item.userId)}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          renderItem={({item}) => {
            const roleColor = ROLE_COLORS[item.roleInHome] ?? colors.primary;
            const isMe = item.userId === currentUserId;
            const canManage = isOwner && !isMe && item.roleInHome !== 'OWNER';
            const displayName =
              item.userName ?? item.userEmail ?? `User #${item.userId}`;
            const displaySub = item.userName ? item.userEmail : null;
            return (
              <View
                style={[
                  styles.memberCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.cardBorder,
                  },
                ]}>
                <View
                  style={[
                    styles.memberAvatar,
                    {backgroundColor: `${roleColor}20`},
                  ]}>
                  <Icon name="account" size={22} color={roleColor} />
                </View>
                <View style={styles.memberInfo}>
                  <View style={styles.memberNameRow}>
                    <Text
                      style={[styles.memberName, {color: colors.text}]}
                      numberOfLines={1}>
                      {displayName}
                      {isMe ? ' (Saya)' : ''}
                    </Text>
                    <TouchableOpacity
                      style={[
                        styles.roleBadge,
                        {backgroundColor: `${roleColor}20`},
                      ]}
                      onLongPress={() =>
                        canManage &&
                        promptRoleChange(item.userId, item.roleInHome)
                      }
                      disabled={!canManage}>
                      <Text style={[styles.roleText, {color: roleColor}]}>
                        {ROLE_LABELS[item.roleInHome]}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {displaySub && (
                    <Text
                      style={[styles.memberEmail, {color: colors.textMuted}]}
                      numberOfLines={1}>
                      {displaySub}
                    </Text>
                  )}
                  <Text
                    style={[styles.memberStatus, {color: colors.textMuted}]}>
                    {STATUS_LABELS[item.status] ?? item.status}
                    {item.joinedAt
                      ? ` · Bergabung ${new Date(
                          item.joinedAt,
                        ).toLocaleDateString('id-ID')}`
                      : ''}
                  </Text>
                </View>
                {canManage && (
                  <TouchableOpacity
                    onPress={() => handleRemove(item)}
                    hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                    <Icon
                      name="account-remove"
                      size={20}
                      color={colors.error}
                    />
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon
                name="account-group-outline"
                size={64}
                color={colors.textMuted}
              />
              <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
                Belum ada anggota
              </Text>
            </View>
          }
        />
      )}

      {isOwner && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowInvite(true)}
          activeOpacity={0.8}>
          <Icon name="account-plus" size={26} color="#fff" />
        </TouchableOpacity>
      )}

      <InviteMemberSheet
        visible={showInvite}
        email={inviteEmail}
        role={inviteRole}
        isLoading={isInviting}
        colors={colors}
        onEmailChange={setInviteEmail}
        onRoleChange={setInviteRole}
        onSubmit={handleInvite}
        onClose={() => setShowInvite(false)}
      />
    </>
  );
};

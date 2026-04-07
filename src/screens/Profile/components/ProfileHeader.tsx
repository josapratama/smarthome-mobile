import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  username: string;
  email: string;
  avatarUri: string | null;
  joinedDate: Date;
  colors: AppColors;
  onAvatarUpload: () => void;
  onAvatarDelete: () => void;
};

export const ProfileHeader = ({
  username,
  email,
  avatarUri,
  joinedDate,
  colors,
  onAvatarUpload,
  onAvatarDelete,
}: Props) => {
  const initials = username?.substring(0, 2).toUpperCase() || 'U';
  const formattedJoinDate = joinedDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: colors.card, borderBottomColor: colors.cardBorder},
      ]}>
      <View style={styles.avatarContainer}>
        {avatarUri ? (
          <Image source={{uri: avatarUri}} style={styles.avatarImage} />
        ) : (
          <View style={[styles.avatar, {backgroundColor: colors.primary}]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        )}
        <View style={styles.avatarActions}>
          <TouchableOpacity
            style={[
              styles.avatarButton,
              {backgroundColor: colors.card, borderColor: colors.cardBorder},
            ]}
            onPress={onAvatarUpload}>
            <Icon name="camera" size={16} color={colors.primary} />
          </TouchableOpacity>
          {avatarUri && (
            <TouchableOpacity
              style={[
                styles.avatarButton,
                {backgroundColor: colors.dangerBg, borderColor: colors.danger},
              ]}
              onPress={onAvatarDelete}>
              <Icon name="delete" size={16} color={colors.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={[styles.userName, {color: colors.text}]}>
        {username || 'User'}
      </Text>
      <Text style={[styles.userEmail, {color: colors.textSecondary}]}>
        {email}
      </Text>

      <View style={[styles.badge, {backgroundColor: `${colors.primary}15`}]}>
        <Icon name="shield-account" size={14} color={colors.primary} />
        <Text style={[styles.badgeText, {color: colors.primary}]}>USER</Text>
      </View>

      <View style={styles.joinedInfo}>
        <Icon name="calendar" size={14} color={colors.textMuted} />
        <Text style={[styles.joinedText, {color: colors.textMuted}]}>
          Bergabung pada {formattedJoinDate}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  avatarContainer: {position: 'relative', marginBottom: 16},
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {width: 80, height: 80, borderRadius: 40},
  avatarText: {color: '#ffffff', fontSize: 28, fontWeight: '700'},
  avatarActions: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    flexDirection: 'row',
    gap: 8,
  },
  avatarButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  userName: {fontSize: 22, fontWeight: '700', marginBottom: 4},
  userEmail: {fontSize: 14, marginBottom: 12},
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  badgeText: {fontSize: 12, fontWeight: '700'},
  joinedInfo: {flexDirection: 'row', alignItems: 'center', gap: 6},
  joinedText: {fontSize: 12},
});

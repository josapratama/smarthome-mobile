import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {useAuthStore} from '@/store/authStore';

type Props = {
  colors: AppColors;
  onClose: () => void;
};

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Selamat pagi';
  if (hour < 17) return 'Selamat siang';
  if (hour < 20) return 'Selamat sore';
  return 'Selamat malam';
};

export const DrawerHeader = ({colors, onClose}: Props) => {
  const user = useAuthStore(state => state.user);
  const username = user?.username ?? 'User';
  const initials = username.substring(0, 2).toUpperCase();
  const roleLabel = user?.role === 'ADMIN' ? 'Administrator' : 'Pengguna';
  const greeting = getGreeting();

  return (
    <View style={[styles.container, {borderBottomColor: colors.cardBorder}]}>
      <View style={styles.left}>
        {/* Avatar */}
        <View style={[styles.avatarWrap, {borderColor: `${colors.primary}40`}]}>
          <View style={[styles.avatar, {backgroundColor: colors.primary}]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          {/* Online indicator */}
          <View style={[styles.onlineDot, {borderColor: colors.card}]} />
        </View>

        {/* User info */}
        <View style={styles.info}>
          <Text style={[styles.greeting, {color: colors.textMuted}]}>
            {greeting} 👋
          </Text>
          <Text
            style={[styles.username, {color: colors.text}]}
            numberOfLines={1}>
            {username}
          </Text>
          <View style={styles.roleBadge}>
            <Icon
              name={user?.role === 'ADMIN' ? 'shield-crown' : 'home-account'}
              size={10}
              color={colors.primary}
            />
            <Text style={[styles.roleText, {color: colors.primary}]}>
              {roleLabel}
            </Text>
          </View>
        </View>
      </View>

      {/* Close button */}
      <TouchableOpacity
        onPress={onClose}
        style={[styles.closeBtn, {backgroundColor: colors.chip}]}>
        <Icon name="close" size={18} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  left: {flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1},
  avatarWrap: {
    position: 'relative',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    padding: 2,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#10b981',
    borderWidth: 2,
  },
  info: {flex: 1, gap: 1},
  greeting: {fontSize: 11},
  username: {fontSize: 15, fontWeight: '700'},
  roleBadge: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2},
  roleText: {fontSize: 10, fontWeight: '700', letterSpacing: 0.3},
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

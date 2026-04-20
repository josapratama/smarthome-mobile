import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { useAuthStore } from '@/store/authStore';

type Props = {
  colors: AppColors;
  onClose: () => void;
  onProfilePress: () => void;
};

const getGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Selamat pagi';
  if (h < 17) return 'Selamat siang';
  if (h < 20) return 'Selamat sore';
  return 'Selamat malam';
};

export const DrawerHeader = ({ colors, onClose, onProfilePress }: Props) => {
  const user = useAuthStore(state => state.user);
  const username = user?.username ?? 'User';
  const initials = username.substring(0, 2).toUpperCase();
  const roleLabel = user?.role === 'ADMIN' ? 'Administrator' : 'Pengguna';
  const avatarUrl = (user as any)?.avatarUrl as string | null | undefined;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderBottomColor: colors.cardBorder },
      ]}
    >
      {/* Close button */}
      <TouchableOpacity
        style={[styles.closeBtn, { backgroundColor: `${colors.textMuted}15` }]}
        onPress={onClose}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Icon name="close" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      {/* User card — tappable ke profil */}
      <TouchableOpacity
        style={styles.userCard}
        onPress={onProfilePress}
        activeOpacity={0.8}
      >
        {/* Avatar */}
        <View
          style={[styles.avatarRing, { borderColor: `${colors.primary}40` }]}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImg} />
          ) : (
            <View
              style={[
                styles.avatarFallback,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          )}
          <View style={[styles.onlineDot, { borderColor: colors.card }]} />
        </View>

        {/* Info */}
        <View style={styles.userInfo}>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>
            {getGreeting()} 👋
          </Text>
          <Text
            style={[styles.username, { color: colors.text }]}
            numberOfLines={1}
          >
            {username}
          </Text>
          <View
            style={[
              styles.rolePill,
              { backgroundColor: `${colors.primary}15` },
            ]}
          >
            <Icon
              name={user?.role === 'ADMIN' ? 'shield-crown' : 'home-account'}
              size={10}
              color={colors.primary}
            />
            <Text style={[styles.roleText, { color: colors.primary }]}>
              {roleLabel}
            </Text>
          </View>
        </View>

        <Icon name="chevron-right" size={16} color={colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    padding: 2,
    position: 'relative',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
    borderWidth: 2,
  },
  userInfo: { flex: 1, gap: 2 },
  greeting: { fontSize: 11 },
  username: { fontSize: 15, fontWeight: '700' },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  roleText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
});

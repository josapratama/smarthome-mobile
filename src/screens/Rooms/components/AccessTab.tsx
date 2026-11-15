import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {AppColors} from '@/theme';
import type {AccessGrant} from '@/services/roomAccess';
import {ACCESS_LABELS, ACCESS_COLORS} from '../roomDetail.constants';
import {styles} from '../roomDetail.styles';

type Props = {
  grants: AccessGrant[];
  isLoading: boolean;
  isRefetching: boolean;
  refetch: () => void;
  colors: AppColors;
  onRevoke: (userId: number) => void;
  onAddGrant: () => void;
  hasAvailableMembers: boolean;
};

export const AccessTab = ({
  grants,
  isLoading,
  isRefetching,
  refetch,
  colors,
  onRevoke,
  onAddGrant,
  hasAvailableMembers,
}: Props) => {
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <FlatList
        data={grants}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        renderItem={({item}) => {
          const color = ACCESS_COLORS[item.accessLevel];
          return (
            <View
              style={[
                styles.grantCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}>
              <View
                style={[styles.grantAvatar, {backgroundColor: `${color}20`}]}>
                <Text style={[styles.grantAvatarText, {color}]}>
                  {item.user.username.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.grantInfo}>
                <Text style={[styles.grantName, {color: colors.text}]}>
                  {item.user.username}
                </Text>
                <Text
                  style={[styles.grantEmail, {color: colors.textMuted}]}
                  numberOfLines={1}>
                  {item.user.email}
                </Text>
                <View
                  style={[styles.accessBadge, {backgroundColor: `${color}20`}]}>
                  <Text style={[styles.accessBadgeText, {color}]}>
                    {ACCESS_LABELS[item.accessLevel]}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => onRevoke(item.userId)}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon name="account-remove" size={20} color={colors.error} />
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon
              name="account-key-outline"
              size={56}
              color={colors.textMuted}
            />
            <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
              Belum ada akses khusus
            </Text>
            <Text style={[styles.emptyHint, {color: colors.textMuted}]}>
              Tambah akses untuk member rumah ke ruangan ini
            </Text>
          </View>
        }
      />
      {hasAvailableMembers && (
        <TouchableOpacity
          style={[styles.fab, {backgroundColor: colors.primary}]}
          onPress={onAddGrant}
          activeOpacity={0.8}>
          <Icon name="account-plus" size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </>
  );
};

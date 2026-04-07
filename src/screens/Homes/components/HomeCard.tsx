import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Home} from '@/services/homes';

type Props = {
  home: Home;
  colors: AppColors;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export const HomeCard = ({home, colors, onPress, onEdit, onDelete}: Props) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    style={[
      styles.card,
      {backgroundColor: colors.card, borderColor: colors.cardBorder},
    ]}>
    <View style={[styles.iconWrap, {backgroundColor: `${colors.primary}15`}]}>
      <Icon name="home" size={28} color={colors.primary} />
    </View>
    <View style={styles.info}>
      <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
        {home.name}
      </Text>
      {home.city && (
        <View style={styles.locationRow}>
          <Icon name="map-marker" size={12} color={colors.textMuted} />
          <Text style={[styles.location, {color: colors.textMuted}]}>
            {home.city}
          </Text>
        </View>
      )}
    </View>
    <View style={styles.actions}>
      <TouchableOpacity onPress={onEdit} style={styles.actionBtn}>
        <Icon name="pencil" size={18} color={colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={styles.actionBtn}>
        <Icon name="delete-outline" size={18} color={colors.error} />
      </TouchableOpacity>
      <Icon name="chevron-right" size={18} color={colors.textMuted} />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {flex: 1},
  name: {fontSize: 16, fontWeight: '700'},
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  location: {fontSize: 12},
  actions: {flexDirection: 'row', alignItems: 'center', gap: 4},
  actionBtn: {padding: 6},
});

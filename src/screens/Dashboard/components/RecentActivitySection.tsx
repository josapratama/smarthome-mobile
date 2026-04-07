import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../dashboard.styles';
import {t} from '@/i18n';

type ActivityItem = {
  id: number;
  title: string;
  time: string;
  icon: string;
  color: string;
};

type Props = {
  activities: ActivityItem[];
  colors: AppColors;
  onSeeAll?: () => void;
};

export const RecentActivitySection = ({
  activities,
  colors,
  onSeeAll,
}: Props) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, {color: colors.text}]}>
        {t('dashboard.recentActivity')}
      </Text>
      <TouchableOpacity onPress={onSeeAll}>
        <Text style={[styles.seeAll, {color: colors.primary}]}>
          Lihat Semua
        </Text>
      </TouchableOpacity>
    </View>
    <View
      style={[
        styles.activityCard,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}>
      {activities.map((item, index) => (
        <View key={item.id}>
          <View style={styles.activityItem}>
            <View
              style={[
                styles.activityIcon,
                {backgroundColor: `${item.color}15`},
              ]}>
              <Icon name={item.icon} size={20} color={item.color} />
            </View>
            <View style={styles.activityContent}>
              <Text style={[styles.activityTitle, {color: colors.text}]}>
                {item.title}
              </Text>
              <Text style={[styles.activityTime, {color: colors.textMuted}]}>
                {item.time}
              </Text>
            </View>
          </View>
          {index < activities.length - 1 && (
            <View
              style={[styles.divider, {backgroundColor: colors.cardBorder}]}
            />
          )}
        </View>
      ))}
    </View>
  </View>
);

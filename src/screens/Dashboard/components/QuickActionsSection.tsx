import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../dashboard.styles';
import {t} from '@/i18n';

type QuickAction = {
  id: number;
  label: string;
  icon: string;
  status: string;
  color: string;
};

type Props = {
  actions: QuickAction[];
  colors: AppColors;
  onSeeAll?: () => void;
};

const getStatusLabel = (status: string) => {
  if (status === 'on') return 'Aktif';
  if (status === 'locked') return 'Terkunci';
  return 'Mati';
};

export const QuickActionsSection = ({actions, colors, onSeeAll}: Props) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, {color: colors.text}]}>
        {t('dashboard.quickActions')}
      </Text>
      <TouchableOpacity onPress={onSeeAll}>
        <Text style={[styles.seeAll, {color: colors.primary}]}>
          Lihat Semua
        </Text>
      </TouchableOpacity>
    </View>
    <View style={styles.quickActionsGrid}>
      {actions.map(action => (
        <TouchableOpacity
          key={action.id}
          style={[
            styles.actionCard,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <View
            style={[
              styles.actionIconContainer,
              {backgroundColor: `${action.color}15`},
            ]}>
            <Icon name={action.icon} size={28} color={action.color} />
          </View>
          <Text
            style={[styles.actionLabel, {color: colors.text}]}
            numberOfLines={2}>
            {action.label}
          </Text>
          <View style={styles.actionStatus}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    action.status === 'on' || action.status === 'locked'
                      ? colors.success
                      : colors.textMuted,
                },
              ]}
            />
            <Text style={[styles.statusText, {color: colors.textSecondary}]}>
              {getStatusLabel(action.status)}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

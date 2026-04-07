import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../dashboard.styles';

type AlertItem = {
  id: number;
  title: string;
  message: string;
  time: string;
  icon: string;
  color: string;
};

type Props = {
  alerts: AlertItem[];
  colors: AppColors;
  onSeeAll?: () => void;
};

export const AlertsSection = ({alerts, colors, onSeeAll}: Props) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, {color: colors.text}]}>
        Peringatan
      </Text>
      <TouchableOpacity onPress={onSeeAll}>
        <Text style={[styles.seeAll, {color: colors.primary}]}>
          Lihat Semua
        </Text>
      </TouchableOpacity>
    </View>
    <View style={styles.alertsContainer}>
      {alerts.map(alert => (
        <TouchableOpacity
          key={alert.id}
          style={[
            styles.alertCard,
            {
              backgroundColor: colors.card,
              borderColor: alert.color,
              borderLeftWidth: 4,
            },
          ]}>
          <View
            style={[styles.alertIcon, {backgroundColor: `${alert.color}15`}]}>
            <Icon name={alert.icon} size={20} color={alert.color} />
          </View>
          <View style={styles.alertContent}>
            <Text style={[styles.alertTitle, {color: colors.text}]}>
              {alert.title}
            </Text>
            <Text style={[styles.alertMessage, {color: colors.textMuted}]}>
              {alert.message}
            </Text>
            <Text style={[styles.alertTime, {color: colors.textMuted}]}>
              {alert.time}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

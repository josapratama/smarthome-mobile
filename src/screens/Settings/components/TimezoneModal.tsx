import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, Modal, ScrollView} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../settings.styles';

export const TIMEZONES = [
  {value: 'Asia/Jakarta', label: 'WIB — Jakarta (UTC+7)'},
  {value: 'Asia/Makassar', label: 'WITA — Makassar (UTC+8)'},
  {value: 'Asia/Jayapura', label: 'WIT — Jayapura (UTC+9)'},
  {value: 'Asia/Singapore', label: 'SGT — Singapore (UTC+8)'},
  {value: 'Asia/Tokyo', label: 'JST — Tokyo (UTC+9)'},
  {value: 'UTC', label: 'UTC (UTC+0)'},
  {value: 'Europe/London', label: 'GMT — London (UTC+0)'},
];

type Props = {
  visible: boolean;
  current: string;
  colors: AppColors;
  onSelect: (tz: string) => void;
  onClose: () => void;
};

export const TimezoneModal = ({
  visible,
  current,
  colors,
  onSelect,
  onClose,
}: Props) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <View style={styles.modalOverlay}>
      <View style={[styles.modalSheet, {backgroundColor: colors.card}]}>
        <View style={styles.modalHandle} />
        <View style={[styles.modalHeader, {borderBottomColor: colors.border}]}>
          <Text style={[styles.modalTitle, {color: colors.text}]}>
            Pilih Zona Waktu
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView>
          {TIMEZONES.map(tz => {
            const isSelected = current === tz.value;
            return (
              <TouchableOpacity
                key={tz.value}
                style={[
                  styles.modalOption,
                  {
                    backgroundColor: isSelected
                      ? `${colors.primary}15`
                      : 'transparent',
                  },
                ]}
                onPress={() => {
                  onSelect(tz.value);
                  onClose();
                }}>
                <Icon
                  name="clock-outline"
                  size={22}
                  color={isSelected ? colors.primary : colors.textMuted}
                />
                <Text style={[styles.modalOptionText, {color: colors.text}]}>
                  {tz.label}
                </Text>
                {isSelected && (
                  <Icon name="check-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  </Modal>
);

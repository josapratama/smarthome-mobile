import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, Modal} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../settings.styles';

const THEMES = [
  {value: 'light', label: 'Terang', icon: 'white-balance-sunny'},
  {value: 'dark', label: 'Gelap', icon: 'weather-night'},
  {value: 'system', label: 'Ikuti Sistem', icon: 'theme-light-dark'},
] as const;

type Props = {
  visible: boolean;
  current: string;
  colors: AppColors;
  onSelect: (theme: 'light' | 'dark' | 'system') => void;
  onClose: () => void;
};

export const ThemeModal = ({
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
            Pilih Tema
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        {THEMES.map(t => {
          const isSelected = current === t.value;
          return (
            <TouchableOpacity
              key={t.value}
              style={[
                styles.modalOption,
                {
                  backgroundColor: isSelected
                    ? `${colors.primary}15`
                    : 'transparent',
                },
              ]}
              onPress={() => {
                onSelect(t.value);
                onClose();
              }}>
              <Icon
                name={t.icon}
                size={22}
                color={isSelected ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.modalOptionText, {color: colors.text}]}>
                {t.label}
              </Text>
              {isSelected && (
                <Icon name="check-circle" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  </Modal>
);

import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, Modal, ScrollView} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../settings.styles';

export const LANGUAGES = [
  {code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩'},
  {code: 'en', name: 'English', flag: '🇬🇧'},
  {code: 'ja', name: '日本語', flag: '🇯🇵'},
  {code: 'zh', name: '中文', flag: '🇨🇳'},
  {code: 'ko', name: '한국어', flag: '🇰🇷'},
];

type Props = {
  visible: boolean;
  current: string;
  colors: AppColors;
  onSelect: (code: string) => void;
  onClose: () => void;
};

export const LanguageModal = ({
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
            Pilih Bahasa
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView>
          {LANGUAGES.map(lang => {
            const isSelected = current === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.modalOption,
                  {
                    backgroundColor: isSelected
                      ? `${colors.primary}15`
                      : 'transparent',
                  },
                ]}
                onPress={() => {
                  onSelect(lang.code);
                  onClose();
                }}>
                <Text style={styles.flag}>{lang.flag}</Text>
                <Text style={[styles.modalOptionText, {color: colors.text}]}>
                  {lang.name}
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

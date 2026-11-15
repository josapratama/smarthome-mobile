import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {AppColors} from '@/theme';
import type {PrivacyLevel} from '@/services/roomAccess';
import {
  PRIVACY_LEVELS,
  PRIVACY_LABELS,
  PRIVACY_ICONS,
  PRIVACY_DESC,
} from '../roomDetail.constants';
import {styles} from '../roomDetail.styles';

type Props = {
  visible: boolean;
  colors: AppColors;
  isSaving: boolean;
  onSelect: (level: PrivacyLevel) => void;
  onClose: () => void;
};

export const PrivacySheet = ({
  visible,
  colors,
  isSaving,
  onSelect,
  onClose,
}: Props) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <Pressable style={styles.overlay} onPress={onClose}>
      <Pressable
        style={[styles.sheet, {backgroundColor: colors.card}]}
        onPress={() => {}}>
        <View
          style={[styles.sheetHandle, {backgroundColor: colors.cardBorder}]}
        />
        <Text style={[styles.sheetTitle, {color: colors.text}]}>
          Privasi Ruangan
        </Text>
        <Text style={[styles.sheetSub, {color: colors.textMuted}]}>
          Pilih level privasi untuk ruangan ini
        </Text>

        {PRIVACY_LEVELS.map(level => (
          <TouchableOpacity
            key={level}
            style={[styles.privacyRow, {borderColor: colors.cardBorder}]}
            onPress={() => !isSaving && onSelect(level)}
            activeOpacity={0.7}>
            <View
              style={[
                styles.privacyIcon,
                {backgroundColor: `${colors.primary}15`},
              ]}>
              <Icon
                name={PRIVACY_ICONS[level]}
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={{flex: 1}}>
              <Text style={[styles.privacyLabel, {color: colors.text}]}>
                {PRIVACY_LABELS[level]}
              </Text>
              <Text style={[styles.privacyDesc, {color: colors.textMuted}]}>
                {PRIVACY_DESC[level]}
              </Text>
            </View>
            {isSaving && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}

        <View style={{height: 16}} />
      </Pressable>
    </Pressable>
  </Modal>
);

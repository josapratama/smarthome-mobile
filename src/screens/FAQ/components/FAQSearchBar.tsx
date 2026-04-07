import React from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  value: string;
  colors: AppColors;
  onChange: (text: string) => void;
};

export const FAQSearchBar = ({value, colors, onChange}: Props) => (
  <View
    style={[
      styles.container,
      {backgroundColor: colors.card, borderColor: colors.cardBorder},
    ]}>
    <Icon name="magnify" size={20} color={colors.textMuted} />
    <TextInput
      style={[styles.input, {color: colors.text}]}
      placeholder="Cari pertanyaan..."
      placeholderTextColor={colors.textMuted}
      value={value}
      onChangeText={onChange}
    />
    {value.length > 0 && (
      <TouchableOpacity onPress={() => onChange('')}>
        <Icon name="close-circle" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: {flex: 1, fontSize: 14, padding: 0},
});

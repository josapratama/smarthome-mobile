import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TextInput, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {authStyles} from '../auth.styles';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  icon: string;
  error?: string;
  colors: AppColors;
  secureTextEntry?: boolean;
  showToggle?: boolean;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  editable?: boolean;
};

export const AuthInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  colors,
  secureTextEntry,
  showToggle,
  isVisible,
  onToggleVisibility,
  keyboardType = 'default',
  autoCapitalize = 'none',
  editable = true,
}: Props) => (
  <View style={authStyles.inputGroup}>
    <Text style={[authStyles.label, {color: colors.text}]}>{label}</Text>
    <View
      style={[
        authStyles.inputWrapper,
        {
          backgroundColor: editable ? colors.inputBg : `${colors.textMuted}10`,
          borderColor: error ? colors.error : colors.inputBorder,
        },
      ]}>
      <Icon
        name={icon}
        size={20}
        color={editable ? colors.textMuted : colors.success}
        style={authStyles.inputIcon}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry && !isVisible}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        editable={editable}
        style={[
          authStyles.input,
          {color: editable ? colors.text : colors.textSecondary},
        ]}
        placeholderTextColor={colors.textMuted}
      />
      {showToggle && onToggleVisibility && (
        <TouchableOpacity
          onPress={onToggleVisibility}
          style={authStyles.eyeIcon}>
          <Icon
            name={isVisible ? 'eye-off' : 'eye'}
            size={20}
            color={colors.textMuted}
          />
        </TouchableOpacity>
      )}
    </View>
    {error && (
      <Text style={[authStyles.errorText, {color: colors.error}]}>{error}</Text>
    )}
  </View>
);

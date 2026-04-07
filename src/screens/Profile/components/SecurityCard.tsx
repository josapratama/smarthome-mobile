import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../profile.styles';
import {AppColors} from '@/theme';

type PasswordForm = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type Props = {
  showPasswordForm: boolean;
  passwordForm: PasswordForm;
  passwordChangesRemaining: number;
  isLoading?: boolean;
  colors: AppColors;
  onPasswordFormChange: (form: PasswordForm) => void;
  onShowForm: () => void;
  onSave: () => void;
  onCancel: () => void;
};

export const SecurityCard = ({
  showPasswordForm,
  passwordForm,
  passwordChangesRemaining,
  isLoading,
  colors,
  onPasswordFormChange,
  onShowForm,
  onSave,
  onCancel,
}: Props) => (
  <View
    style={[
      styles.card,
      {backgroundColor: colors.card, borderColor: colors.cardBorder},
    ]}>
    <View style={styles.cardHeader}>
      <View style={styles.cardTitleContainer}>
        <Icon name="shield-lock" size={20} color={colors.primary} />
        <Text style={[styles.cardTitle, {color: colors.text}]}>Keamanan</Text>
      </View>
      <Text style={[styles.cardDescription, {color: colors.textSecondary}]}>
        Ubah kata sandi Anda
      </Text>
    </View>

    <View
      style={[
        styles.infoBox,
        {backgroundColor: colors.infoBg, borderColor: colors.info},
      ]}>
      <Icon name="information" size={16} color={colors.info} />
      <Text style={[styles.infoBoxText, {color: colors.text}]}>
        Anda dapat mengubah password {passwordChangesRemaining} kali lagi bulan
        ini
      </Text>
    </View>

    {!showPasswordForm ? (
      <TouchableOpacity
        style={[styles.button, {borderColor: colors.cardBorder}]}
        onPress={onShowForm}>
        <Icon name="key" size={20} color={colors.text} />
        <Text style={[styles.buttonText, {color: colors.text}]}>
          Ubah Kata Sandi
        </Text>
      </TouchableOpacity>
    ) : (
      <View style={styles.passwordForm}>
        {[
          {
            key: 'oldPassword',
            label: 'Kata Sandi Lama',
            icon: 'lock',
            placeholder: 'Masukkan kata sandi lama',
          },
          {
            key: 'newPassword',
            label: 'Kata Sandi Baru',
            icon: 'lock-plus',
            placeholder: 'Masukkan kata sandi baru',
          },
          {
            key: 'confirmPassword',
            label: 'Konfirmasi Kata Sandi',
            icon: 'lock-check',
            placeholder: 'Konfirmasi kata sandi baru',
          },
        ].map(field => (
          <View key={field.key} style={styles.inputGroup}>
            <Text style={[styles.label, {color: colors.text}]}>
              {field.label}
            </Text>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.inputBorder,
                },
              ]}>
              <Icon
                name={field.icon}
                size={20}
                color={colors.textMuted}
                style={styles.inputIcon}
              />
              <TextInput
                value={passwordForm[field.key as keyof PasswordForm]}
                onChangeText={text =>
                  onPasswordFormChange({...passwordForm, [field.key]: text})
                }
                placeholder={field.placeholder}
                secureTextEntry
                style={[styles.input, {color: colors.text}]}
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>
        ))}
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: colors.primary, flex: 1}]}
            onPress={onSave}
            disabled={isLoading}>
            {isLoading ? <ActivityIndicator size="small" color="#fff" /> : null}
            <Text style={[styles.buttonText, {color: '#ffffff'}]}>
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, {borderColor: colors.cardBorder, flex: 1}]}
            onPress={onCancel}>
            <Text style={[styles.buttonText, {color: colors.text}]}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>
    )}
  </View>
);

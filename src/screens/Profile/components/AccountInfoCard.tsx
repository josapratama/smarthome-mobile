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

type EditForm = {username: string; email: string};

type Props = {
  username: string;
  email: string;
  isEditing: boolean;
  isLoading?: boolean;
  editForm: EditForm;
  colors: AppColors;
  onEditFormChange: (form: EditForm) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
};

export const AccountInfoCard = ({
  username,
  email,
  isEditing,
  isLoading,
  editForm,
  colors,
  onEditFormChange,
  onEdit,
  onSave,
  onCancel,
}: Props) => (
  <View
    style={[
      styles.card,
      {backgroundColor: colors.card, borderColor: colors.cardBorder},
    ]}>
    <View style={styles.cardHeader}>
      <View style={styles.cardTitleRow}>
        <Text style={[styles.cardTitle, {color: colors.text}]}>
          Informasi Akun
        </Text>
        {!isEditing && (
          <TouchableOpacity
            style={[styles.editButton, {borderColor: colors.primary}]}
            onPress={onEdit}>
            <Icon name="pencil" size={16} color={colors.primary} />
            <Text style={[styles.editButtonText, {color: colors.primary}]}>
              Edit
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>

    {isEditing ? (
      <View style={styles.editForm}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, {color: colors.text}]}>Username</Text>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.inputBorder,
              },
            ]}>
            <Icon
              name="account"
              size={20}
              color={colors.textMuted}
              style={styles.inputIcon}
            />
            <TextInput
              value={editForm.username}
              onChangeText={text =>
                onEditFormChange({...editForm, username: text})
              }
              placeholder="Masukkan username"
              style={[styles.input, {color: colors.text}]}
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, {color: colors.text}]}>Email</Text>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.inputBorder,
              },
            ]}>
            <Icon
              name="email"
              size={20}
              color={colors.textMuted}
              style={styles.inputIcon}
            />
            <TextInput
              value={editForm.email}
              onChangeText={text =>
                onEditFormChange({...editForm, email: text})
              }
              placeholder="Masukkan email"
              keyboardType="email-address"
              style={[styles.input, {color: colors.text}]}
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: colors.primary, flex: 1}]}
            onPress={onSave}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Icon name="check" size={20} color="#ffffff" />
            )}
            <Text style={[styles.buttonText, {color: '#ffffff'}]}>
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, {borderColor: colors.cardBorder, flex: 1}]}
            onPress={onCancel}>
            <Icon name="close" size={20} color={colors.text} />
            <Text style={[styles.buttonText, {color: colors.text}]}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>
    ) : (
      <>
        <View style={styles.infoItem}>
          <Icon name="account" size={20} color={colors.textMuted} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, {color: colors.textSecondary}]}>
              Username
            </Text>
            <Text style={[styles.infoValue, {color: colors.text}]}>
              {username}
            </Text>
          </View>
        </View>
        <View style={styles.infoItem}>
          <Icon name="email" size={20} color={colors.textMuted} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, {color: colors.textSecondary}]}>
              Email
            </Text>
            <Text style={[styles.infoValue, {color: colors.text}]}>
              {email}
            </Text>
          </View>
        </View>
      </>
    )}
  </View>
);

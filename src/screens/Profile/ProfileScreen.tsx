import React from 'react';
import {ScrollView, View, TouchableOpacity, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useProfileForm} from './hooks/useProfileForm';
import {ProfileHeader} from './components/ProfileHeader';
import {AccountInfoCard} from './components/AccountInfoCard';
import {SecurityCard} from './components/SecurityCard';
import {styles} from './profile.styles';

export const ProfileScreen = () => {
  const colors = useAppColors();
  const form = useProfileForm();
  const joinedDate = form.user?.createdAt
    ? new Date(form.user.createdAt)
    : new Date();

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: colors.background}]}
      showsVerticalScrollIndicator={false}>
      <ProfileHeader
        username={form.user?.username || ''}
        email={form.user?.email || ''}
        avatarUri={form.avatarUri}
        joinedDate={joinedDate}
        colors={colors}
        onAvatarUpload={form.handleAvatarUpload}
        onAvatarDelete={form.handleDeleteAvatar}
      />

      <AccountInfoCard
        username={form.user?.username || ''}
        email={form.user?.email || ''}
        isEditing={form.isEditing}
        isLoading={form.isSaving}
        editForm={form.editForm}
        colors={colors}
        onEditFormChange={form.setEditForm}
        onEdit={() => form.setIsEditing(true)}
        onSave={form.handleSaveProfile}
        onCancel={form.handleCancelEdit}
      />

      <SecurityCard
        showPasswordForm={form.showPasswordForm}
        passwordForm={form.passwordForm}
        passwordChangesRemaining={form.passwordChangesRemaining}
        isLoading={form.isChangingPassword}
        colors={colors}
        onPasswordFormChange={form.setPasswordForm}
        onShowForm={() => form.setShowPasswordForm(true)}
        onSave={form.handleChangePassword}
        onCancel={form.handleCancelPassword}
      />

      {/* Logout */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
            marginBottom: 32,
          },
        ]}>
        <TouchableOpacity
          style={[styles.logoutButton, {backgroundColor: colors.dangerBg}]}
          onPress={form.handleLogout}>
          <Icon name="logout" size={20} color={colors.danger} />
          <Text style={[styles.logoutText, {color: colors.danger}]}>
            Keluar dari Akun
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {AppColors} from '@/theme';
import {api} from '@/services/api';
import {useAuthStore} from '@/store/authStore';

type Props = {
  visible: boolean;
  suggestedUsername: string;
  googleName: string | null;
  colors: AppColors;
  onDone: () => void;
};

export const GoogleCompleteProfileModal = ({
  visible,
  suggestedUsername,
  googleName,
  colors,
  onDone,
}: Props) => {
  const [username, setUsername] = useState(suggestedUsername);
  const [usernameError, setUsernameError] = useState('');
  const [saving, setSaving] = useState(false);
  const setUser = useAuthStore(s => s.setUser);
  const user = useAuthStore(s => s.user);

  const handleSave = async () => {
    const trimmed = username.trim();
    if (trimmed.length < 3) {
      setUsernameError('Username minimal 3 karakter');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setUsernameError('Hanya huruf, angka, dan underscore');
      return;
    }

    setSaving(true);
    try {
      const res = await api.patch<{data: {username: string}}>('/profile', {
        username: trimmed,
      });
      if (user) {
        await setUser({...user, username: res.data.username});
      }
      onDone(); // → completePendingSetup → isAuthenticated = true → redirect
    } catch (err: any) {
      const msg = err.message ?? '';
      if (msg.includes('unique') || msg.includes('ALREADY_EXISTS')) {
        setUsernameError('Username sudah dipakai, coba yang lain');
      } else {
        Alert.alert('Error', 'Gagal menyimpan username');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDone}>
      <Pressable
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.55)',
          justifyContent: 'center',
          paddingHorizontal: 24,
        }}
        onPress={onDone}>
        <Pressable
          style={{
            backgroundColor: colors.card,
            borderRadius: 24,
            padding: 28,
            gap: 20,
          }}
          onPress={() => {}}>
          {/* Header */}
          <View style={{alignItems: 'center', gap: 12}}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: `${colors.primary}15`,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Icon name="account-check" size={32} color={colors.primary} />
            </View>
            <Text style={{fontSize: 20, fontWeight: '700', color: colors.text}}>
              Selamat Datang!
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.textSecondary,
                textAlign: 'center',
                lineHeight: 20,
              }}>
              {googleName ? `Halo, ${googleName}! ` : ''}
              Akun Anda berhasil dibuat. Atur username Anda sekarang atau lewati
              untuk nanti.
            </Text>
          </View>

          {/* Username input */}
          <View style={{gap: 6}}>
            <Text style={{fontSize: 13, fontWeight: '600', color: colors.text}}>
              Username
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: usernameError ? colors.error : colors.inputBorder,
                backgroundColor: colors.inputBg,
                paddingHorizontal: 14,
                height: 52,
                gap: 10,
              }}>
              <Icon name="at" size={18} color={colors.textMuted} />
              <TextInput
                value={username}
                onChangeText={t => {
                  setUsername(t);
                  setUsernameError('');
                }}
                placeholder="username_anda"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                style={{flex: 1, fontSize: 15, color: colors.text}}
              />
            </View>
            {usernameError ? (
              <Text style={{fontSize: 12, color: colors.error}}>
                {usernameError}
              </Text>
            ) : (
              <Text style={{fontSize: 12, color: colors.textMuted}}>
                Bisa diubah lagi nanti di Profil
              </Text>
            )}
          </View>

          {/* Actions */}
          <View style={{gap: 10}}>
            <TouchableOpacity
              style={{
                height: 52,
                borderRadius: 12,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}>
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={{color: '#fff', fontSize: 15, fontWeight: '700'}}>
                  Simpan & Masuk
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                height: 48,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={onDone}
              disabled={saving}
              activeOpacity={0.7}>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: 14,
                  fontWeight: '600',
                }}>
                Lewati, atur nanti
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

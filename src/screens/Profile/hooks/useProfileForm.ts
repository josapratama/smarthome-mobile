import {useState} from 'react';
import {Alert} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {useAuthStore} from '@/store/authStore';
import {profileApi} from '@/services/profile';
import {t} from '@/i18n';

export const useProfileForm = () => {
  const {user, setUser, logout} = useAuthStore();

  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [editForm, setEditForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSaveProfile = async () => {
    if (!editForm.username.trim()) {
      Alert.alert('Error', 'Username tidak boleh kosong');
      return;
    }
    if (!editForm.email.trim() || !editForm.email.includes('@')) {
      Alert.alert('Error', 'Email tidak valid');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await profileApi.update({
        username: editForm.username.trim(),
        email: editForm.email.trim(),
      });
      // Update user di store agar UI langsung berubah
      setUser({...user!, username: updated.username, email: updated.email});
      Alert.alert('Berhasil', 'Profil berhasil diperbarui');
      setIsEditing(false);
    } catch (error: any) {
      const msg = error.message?.includes('409')
        ? 'Username atau email sudah digunakan'
        : error.message || 'Gagal memperbarui profil';
      Alert.alert('Error', msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditForm({username: user?.username || '', email: user?.email || ''});
    setIsEditing(false);
  };

  const openImagePicker = (source: 'camera' | 'gallery') => {
    const options = {
      width: 500,
      height: 500,
      cropping: true as const,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
      mediaType: 'photo' as const,
      includeBase64: false,
    };

    const picker =
      source === 'camera'
        ? ImagePicker.openCamera(options)
        : ImagePicker.openPicker(options);

    picker
      .then(async image => {
        setAvatarUri(image.path);
        try {
          const avatarUrl = await profileApi.uploadAvatar(
            image.path,
            image.mime,
          );
          setUser({...user!, avatarUrl} as any);
          Alert.alert('Berhasil', 'Avatar berhasil diupload');
        } catch {
          Alert.alert('Error', 'Gagal mengupload avatar');
          setAvatarUri(null);
        }
      })
      .catch(error => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          Alert.alert(
            'Error',
            `Gagal membuka ${source === 'camera' ? 'kamera' : 'galeri'}`,
          );
        }
      });
  };

  const handleAvatarUpload = () => {
    Alert.alert('Upload Avatar', 'Pilih sumber gambar', [
      {text: 'Kamera', onPress: () => openImagePicker('camera')},
      {text: 'Galeri', onPress: () => openImagePicker('gallery')},
      {text: 'Batal', style: 'cancel'},
    ]);
  };

  const handleDeleteAvatar = () => {
    Alert.alert('Hapus Avatar', 'Apakah Anda yakin ingin menghapus avatar?', [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await profileApi.deleteAvatar();
            setAvatarUri(null);
            setUser({...user!, avatarUrl: null} as any);
          } catch {
            Alert.alert('Error', 'Gagal menghapus avatar');
          }
        },
      },
    ]);
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      Alert.alert('Error', 'Password baru tidak cocok');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      Alert.alert('Error', 'Password minimal 8 karakter');
      return;
    }
    if (!passwordForm.oldPassword) {
      Alert.alert('Error', 'Password lama wajib diisi');
      return;
    }

    setIsChangingPassword(true);
    try {
      await profileApi.changePassword(
        passwordForm.oldPassword,
        passwordForm.newPassword,
      );
      Alert.alert('Berhasil', 'Password berhasil diubah');
      setPasswordForm({oldPassword: '', newPassword: '', confirmPassword: ''});
      setShowPasswordForm(false);
    } catch (error: any) {
      const msg = error.message?.includes('400')
        ? 'Password lama tidak benar'
        : error.message || 'Gagal mengubah password';
      Alert.alert('Error', msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleCancelPassword = () => {
    setShowPasswordForm(false);
    setPasswordForm({oldPassword: '', newPassword: '', confirmPassword: ''});
  };

  const handleLogout = () => {
    Alert.alert(t('alerts.confirmLogout'), 'Apakah Anda yakin ingin keluar?', [
      {text: t('common.cancel'), style: 'cancel'},
      {text: t('navigation.logout'), style: 'destructive', onPress: logout},
    ]);
  };

  return {
    user,
    isEditing,
    setIsEditing,
    showPasswordForm,
    setShowPasswordForm,
    avatarUri,
    editForm,
    setEditForm,
    passwordForm,
    setPasswordForm,
    passwordChangesRemaining: 3,
    isSaving,
    isChangingPassword,
    handleSaveProfile,
    handleCancelEdit,
    handleAvatarUpload,
    handleDeleteAvatar,
    handleChangePassword,
    handleCancelPassword,
    handleLogout,
  };
};

import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {authStyles} from '../auth.styles';
import {t} from '@/i18n';
import {useAuthStore} from '@/store/authStore';
import {useAppColors} from '@/theme';
import {GOOGLE_WEB_CLIENT_ID} from '@env';
import {GoogleCompleteProfileModal} from './GoogleCompleteProfileModal';

GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  offlineAccess: true,
});

type Props = {
  colors: ReturnType<typeof useAppColors>;
  disabled?: boolean;
};

export const SocialDivider = ({colors, disabled}: Props) => {
  const [loading, setLoading] = useState(false);
  const loginWithGoogle = useAuthStore(s => s.loginWithGoogle);
  const completePendingSetup = useAuthStore(s => s.completePendingSetup);
  const pendingSetup = useAuthStore(s => s.pendingGoogleSetup);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      try {
        await GoogleSignin.signOut();
      } catch {}

      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      if (!idToken) throw new Error('No ID token');

      await loginWithGoogle(idToken);
      // Jika isNewUser → pendingGoogleSetup di-set → modal muncul otomatis
      // Jika bukan → isAuthenticated = true → AppNavigator redirect
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return;
      if (error.code === statusCodes.IN_PROGRESS) return;
      console.error('Google Sign-In error:', error.code, error.message);
      Alert.alert('Google Sign-In gagal', error.message ?? 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <View style={authStyles.dividerContainer}>
        <View
          style={[authStyles.dividerLine, {backgroundColor: colors.cardBorder}]}
        />
        <Text style={[authStyles.dividerText, {color: colors.textMuted}]}>
          {t('auth.orContinueWith')}
        </Text>
        <View
          style={[authStyles.dividerLine, {backgroundColor: colors.cardBorder}]}
        />
      </View>

      <TouchableOpacity
        style={[
          authStyles.googleButton,
          {backgroundColor: colors.card, borderColor: colors.cardBorder},
        ]}
        onPress={handleGoogleSignIn}
        disabled={disabled || loading}
        activeOpacity={0.8}>
        {loading ? (
          <ActivityIndicator size="small" color="#DB4437" />
        ) : (
          <Icon name="google" size={20} color="#DB4437" />
        )}
        <Text style={[authStyles.googleButtonText, {color: colors.text}]}>
          {loading ? 'Menghubungkan...' : t('auth.continueWithGoogle')}
        </Text>
      </TouchableOpacity>

      {/* Modal muncul selama pendingGoogleSetup ada (isAuthenticated masih false) */}
      {pendingSetup && (
        <GoogleCompleteProfileModal
          visible={true}
          suggestedUsername={pendingSetup.suggestedUsername}
          googleName={pendingSetup.googleName}
          colors={colors}
          onDone={completePendingSetup}
        />
      )}
    </>
  );
};

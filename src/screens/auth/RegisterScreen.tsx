import React, {useState} from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {t} from '@/i18n';
import type {RootStackParamList} from '@/types';
import {api} from '@/services/api';
import {AuthHeader} from './components/AuthHeader';
import {AuthInput} from './components/AuthInput';
import {authStyles} from './auth.styles';
import {useAuthColors} from './hooks/useAuthColors';

type RegisterForm = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};
type RegisterErrors = Partial<RegisterForm>;

export const RegisterScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const colors = useAuthColors();

  const [form, setForm] = useState<RegisterForm>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [emailVerified, setEmailVerified] = useState(false);

  const setField = (key: keyof RegisterForm) => (text: string) => {
    setForm(f => ({...f, [key]: text}));
    setErrors(e => ({...e, [key]: undefined}));
    // Reset verified jika email diubah manual
    if (key === 'email') setEmailVerified(false);
  };

  const validate = () => {
    const e: RegisterErrors = {};
    if (!form.username.trim()) e.username = t('auth.usernameRequired');
    else if (form.username.length < 3)
      e.username = 'Username minimal 3 karakter';
    if (!form.email.trim()) e.email = t('auth.emailRequired');
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t('auth.emailInvalid');
    if (!form.password) e.password = t('auth.passwordRequired');
    else if (form.password.length < 8) e.password = t('auth.passwordMinLength');
    if (!form.confirmPassword)
      e.confirmPassword = t('auth.confirmPasswordRequired');
    else if (form.password !== form.confirmPassword)
      e.confirmPassword = t('auth.passwordMismatch');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Ambil email dari Google Sign-In ────────────────────────────────────────

  const handlePickGoogleEmail = async () => {
    setLoadingGoogle(true);
    try {
      await GoogleSignin.hasPlayServices();
      try {
        await GoogleSignin.signOut();
      } catch {}
      const result = await GoogleSignin.signIn();
      const email = result.data?.user?.email;
      if (!email) throw new Error('Email tidak ditemukan');

      setForm(f => ({...f, email}));
      setErrors(e => ({...e, email: undefined}));
      setEmailVerified(true);
    } catch (error: any) {
      if (
        error.code === statusCodes.SIGN_IN_CANCELLED ||
        error.code === statusCodes.IN_PROGRESS
      )
        return;
      Alert.alert('Gagal', 'Tidak dapat mengambil email Google');
    } finally {
      setLoadingGoogle(false);
    }
  };

  // ── Register ke backend ────────────────────────────────────────────────────

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/register', {
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      Alert.alert(
        'Pendaftaran Berhasil',
        'Akun Anda berhasil dibuat. Silakan login.',
        [{text: 'Login Sekarang', onPress: () => navigation.navigate('Login')}],
      );
    } catch (error: any) {
      const msg = error.message;
      if (msg?.includes('ALREADY_EXISTS')) {
        Alert.alert('Gagal', 'Username atau email sudah terdaftar');
      } else {
        Alert.alert('Gagal', msg ?? 'Terjadi kesalahan saat mendaftar');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[authStyles.container, {backgroundColor: colors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={authStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={[authStyles.backButton, {backgroundColor: colors.card}]}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <AuthHeader
          icon="account-plus"
          title={t('auth.createAccount')}
          subtitle={t('auth.createAccountSubtitle')}
          withBack
          colors={colors}
        />

        <View
          style={[
            authStyles.card,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <View style={authStyles.formContainer}>
            <AuthInput
              label={t('auth.username')}
              value={form.username}
              onChangeText={setField('username')}
              placeholder={t('auth.enterUsername')}
              icon="account"
              error={errors.username}
              colors={colors}
            />

            {/* Email field + Google picker */}
            <View>
              <AuthInput
                label={t('auth.email')}
                value={form.email}
                onChangeText={setField('email')}
                placeholder={t('auth.enterEmail')}
                icon={emailVerified ? 'check-circle' : 'email'}
                error={errors.email}
                colors={colors}
                keyboardType="email-address"
                editable={!emailVerified}
              />
              {emailVerified ? (
                <View
                  style={[
                    authStyles.verifiedBadge,
                    {backgroundColor: `${colors.success}15`},
                  ]}>
                  <Icon name="check-circle" size={14} color={colors.success} />
                  <Text
                    style={[authStyles.verifiedText, {color: colors.success}]}>
                    Email Google terverifikasi
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setEmailVerified(false);
                      setForm(f => ({...f, email: ''}));
                    }}>
                    <Icon name="close" size={14} color={colors.success} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    authStyles.googleEmailBtn,
                    {
                      borderColor: colors.cardBorder,
                      backgroundColor: colors.card,
                    },
                  ]}
                  onPress={handlePickGoogleEmail}
                  disabled={loadingGoogle}
                  activeOpacity={0.7}>
                  {loadingGoogle ? (
                    <ActivityIndicator size="small" color="#DB4437" />
                  ) : (
                    <Icon name="google" size={16} color="#DB4437" />
                  )}
                  <Text
                    style={[
                      authStyles.googleEmailBtnText,
                      {color: colors.textSecondary},
                    ]}>
                    {loadingGoogle ? 'Memuat...' : 'Gunakan email Google saya'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <AuthInput
              label={t('auth.password')}
              value={form.password}
              onChangeText={setField('password')}
              placeholder={t('auth.enterPassword')}
              icon="lock"
              error={errors.password}
              colors={colors}
              secureTextEntry
              showToggle
              isVisible={showPassword}
              onToggleVisibility={() => setShowPassword(v => !v)}
            />
            <AuthInput
              label={t('auth.confirmPassword')}
              value={form.confirmPassword}
              onChangeText={setField('confirmPassword')}
              placeholder={t('auth.confirmPasswordPlaceholder')}
              icon="lock-check"
              error={errors.confirmPassword}
              colors={colors}
              secureTextEntry
              showToggle
              isVisible={showConfirm}
              onToggleVisibility={() => setShowConfirm(v => !v)}
            />

            {/* Info email */}
            {!emailVerified && (
              <View
                style={[
                  authStyles.infoBox,
                  {
                    backgroundColor: `${colors.info}10`,
                    borderColor: `${colors.info}30`,
                  },
                ]}>
                <Icon
                  name="information-outline"
                  size={14}
                  color={colors.info}
                />
                <Text style={[authStyles.infoText, {color: colors.textMuted}]}>
                  Gunakan email Google agar dapat menerima notifikasi email
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                authStyles.primaryButton,
                {backgroundColor: colors.primary},
                loading && {opacity: 0.7},
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.8}>
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={authStyles.primaryButtonText}>
                  {t('auth.register')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={authStyles.footer}>
          <Text style={[authStyles.footerText, {color: colors.textSecondary}]}>
            {t('auth.alreadyHaveAccount')}{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[authStyles.linkText, {color: colors.primary}]}>
              {t('auth.signIn')}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[authStyles.terms, {color: colors.textMuted}]}>
          {t('auth.byLoggingIn')} {t('auth.termsOfService')} {t('auth.and')}{' '}
          {t('auth.privacyPolicy')}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

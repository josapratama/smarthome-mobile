import React, {useState} from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAuthStore} from '@/store/authStore';
import {t} from '@/i18n';
import type {RootStackParamList} from '@/types';
import {AuthHeader} from './components/AuthHeader';
import {AuthInput} from './components/AuthInput';
import {SocialDivider} from './components/SocialDivider';
import {authStyles} from './auth.styles';
import {useAuthColors} from './hooks/useAuthColors';

export const LoginScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const login = useAuthStore(state => state.login);
  const colors = useAuthColors();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{username?: string; password?: string}>(
    {},
  );

  const validate = () => {
    const e: typeof errors = {};
    if (!username.trim()) e.username = t('auth.usernameRequired');
    if (!password) e.password = t('auth.passwordRequired');
    else if (password.length < 6) e.password = t('auth.passwordMinLength');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (error: any) {
      Alert.alert(
        t('auth.loginFailed'),
        error.response?.data?.message || t('auth.invalidCredentials'),
      );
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
        <AuthHeader
          icon="home-automation"
          title={t('auth.welcomeBack')}
          subtitle={t('auth.signInSubtitle')}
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
              value={username}
              onChangeText={text => {
                setUsername(text);
                setErrors(e => ({...e, username: undefined}));
              }}
              placeholder={t('auth.enterUsername')}
              icon="account"
              error={errors.username}
              colors={colors}
            />
            <AuthInput
              label={t('auth.password')}
              value={password}
              onChangeText={text => {
                setPassword(text);
                setErrors(e => ({...e, password: undefined}));
              }}
              placeholder={t('auth.enterPassword')}
              icon="lock"
              error={errors.password}
              colors={colors}
              secureTextEntry
              showToggle
              isVisible={showPassword}
              onToggleVisibility={() => setShowPassword(v => !v)}
            />

            <TouchableOpacity
              style={authStyles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword')}>
              <Text
                style={[
                  authStyles.forgotPasswordText,
                  {color: colors.primary},
                ]}>
                {t('auth.forgotPassword')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                authStyles.primaryButton,
                {backgroundColor: colors.primary},
              ]}
              onPress={handleLogin}
              disabled={loading}>
              <Text style={authStyles.primaryButtonText}>
                {loading ? t('auth.signingIn') : t('auth.signIn')}
              </Text>
            </TouchableOpacity>

            <SocialDivider colors={colors} disabled={loading} />
          </View>
        </View>

        {/* Demo Credentials */}
        <View
          style={[
            authStyles.demoCard,
            {
              backgroundColor: `${colors.primary}10`,
              borderColor: `${colors.primary}30`,
            },
          ]}>
          <Icon name="information" size={20} color={colors.primary} />
          <View style={authStyles.demoContent}>
            <Text style={[authStyles.demoTitle, {color: colors.text}]}>
              {t('auth.demoCredentials')}
            </Text>
            <Text style={[authStyles.demoText, {color: colors.textSecondary}]}>
              Admin: admin / admin123
            </Text>
            <Text style={[authStyles.demoText, {color: colors.textSecondary}]}>
              User: user / user123
            </Text>
          </View>
        </View>

        <View style={authStyles.footer}>
          <Text style={[authStyles.footerText, {color: colors.textSecondary}]}>
            {t('auth.dontHaveAccount')}{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[authStyles.linkText, {color: colors.primary}]}>
              {t('auth.registerNow')}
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

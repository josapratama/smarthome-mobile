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
import {t} from '@/i18n';
import type {RootStackParamList} from '@/types';
import {AuthHeader} from './components/AuthHeader';
import {AuthInput} from './components/AuthInput';
import {authStyles} from './auth.styles';
import {useAuthColors} from './hooks/useAuthColors';

export const ForgotPasswordScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const colors = useAuthColors();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!email.trim()) {
      setError(t('auth.emailRequired'));
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError(t('auth.emailInvalid'));
      return false;
    }
    setError('');
    return true;
  };

  const handleReset = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      // TODO: call real forgot password API
      await new Promise(resolve => setTimeout(() => resolve(null), 1500));
      Alert.alert(
        t('auth.resetLinkSent'),
        'Link reset password telah dikirim ke email Anda.',
        [{text: 'OK', onPress: () => navigation.navigate('Login')}],
      );
    } catch (err: any) {
      Alert.alert(
        t('auth.resetLinkFailed'),
        err.response?.data?.message || 'Terjadi kesalahan',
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
        <TouchableOpacity
          style={[authStyles.backButton, {backgroundColor: colors.card}]}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <AuthHeader
          icon="lock-reset"
          title={t('auth.resetPassword')}
          subtitle={t('auth.resetPasswordSubtitle')}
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
              label={t('auth.email')}
              value={email}
              onChangeText={text => {
                setEmail(text);
                setError('');
              }}
              placeholder={t('auth.enterEmail')}
              icon="email"
              error={error}
              colors={colors}
              keyboardType="email-address"
            />

            <View
              style={[
                authStyles.infoBox,
                {
                  backgroundColor: `${colors.primary}10`,
                  borderColor: `${colors.primary}30`,
                },
              ]}>
              <Icon name="information" size={20} color={colors.primary} />
              <Text
                style={[authStyles.infoText, {color: colors.textSecondary}]}>
                Kami akan mengirimkan link untuk reset password ke email Anda
              </Text>
            </View>

            <TouchableOpacity
              style={[
                authStyles.primaryButton,
                {backgroundColor: colors.primary},
              ]}
              onPress={handleReset}
              disabled={loading}>
              <Text style={authStyles.primaryButtonText}>
                {loading ? 'Mengirim...' : t('auth.sendResetLink')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={authStyles.backToLogin}
              onPress={() => navigation.navigate('Login')}>
              <Icon name="arrow-left" size={16} color={colors.primary} />
              <Text
                style={[authStyles.backToLoginText, {color: colors.primary}]}>
                {t('auth.backToLogin')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[
            authStyles.helpBox,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <Icon name="help-circle" size={24} color={colors.textMuted} />
          <View style={authStyles.helpContent}>
            <Text style={[authStyles.helpTitle, {color: colors.text}]}>
              Butuh Bantuan?
            </Text>
            <Text style={[authStyles.helpText, {color: colors.textSecondary}]}>
              Jika Anda tidak menerima email, cek folder spam atau hubungi
              support kami
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

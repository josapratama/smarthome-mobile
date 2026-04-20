import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useSettings } from './hooks/useSettings';
import { SettingsSection } from './components/SettingsSection';
import { SettingsRow } from './components/SettingsRow';
import { LanguageModal, LANGUAGES } from './components/LanguageModal';
import { TimezoneModal, TIMEZONES } from './components/TimezoneModal';
import { ThemeModal } from './components/ThemeModal';
import { PrivacyVisibilityModal } from './components/PrivacyVisibilityModal';
import { styles } from './settings.styles';
import { useAppColors } from '@/theme';
import { isSoundEnabled, isPushEnabled } from '@/services/pushNotification';

const VISIBILITY_LABELS = {
  PUBLIC: 'Publik',
  FRIENDS: 'Teman',
  PRIVATE: 'Privat',
};

export const SettingsScreen = () => {
  const colors = useAppColors();
  const s = useSettings();

  const [showLang, setShowLang] = useState(false);
  const [showTz, setShowTz] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showVisibility, setShowVisibility] = useState(false);

  const selectedLang = LANGUAGES.find(l => l.code === s.language);
  const selectedTz = TIMEZONES.find(t => t.value === s.prefs?.timezone);
  const themeLabel =
    s.theme === 'dark' ? 'Gelap' : s.theme === 'light' ? 'Terang' : 'Sistem';
  const visibilityLabel =
    VISIBILITY_LABELS[s.privacy?.profileVisibility ?? 'PUBLIC'];

  if (s.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }}
      >
        {/* ── Tampilan ─────────────────────────────────────────────────── */}
        <SettingsSection label="Tampilan" colors={colors}>
          <SettingsRow
            icon="theme-light-dark"
            iconBg={`${colors.primary}20`}
            iconColor={colors.primary}
            title="Tema"
            subtitle="Sesuaikan tampilan aplikasi"
            type="value"
            value={themeLabel}
            colors={colors}
            onPress={() => setShowTheme(true)}
          />
          <SettingsRow
            icon="translate"
            iconBg={`${colors.success}20`}
            iconColor={colors.success}
            title="Bahasa"
            subtitle="Pilih bahasa antarmuka"
            type="value"
            value={`${selectedLang?.flag} ${selectedLang?.name}`}
            colors={colors}
            onPress={() => setShowLang(true)}
          />
          <SettingsRow
            icon="clock-outline"
            iconBg={`${colors.warning}20`}
            iconColor={colors.warning}
            title="Zona Waktu"
            subtitle="Waktu lokal untuk notifikasi"
            type="value"
            value={selectedTz?.label ?? s.prefs?.timezone ?? '-'}
            colors={colors}
            onPress={() => setShowTz(true)}
            isLast
          />
        </SettingsSection>

        {/* ── Notifikasi ───────────────────────────────────────────────── */}
        <SettingsSection label="Notifikasi" colors={colors}>
          <SettingsRow
            icon="bell-outline"
            iconBg={`${colors.error}20`}
            iconColor={colors.error}
            title="Notifikasi Push"
            subtitle={
              s.hasFCMEndpoint
                ? 'Aktif di perangkat ini'
                : 'Terima notifikasi di perangkat'
            }
            type="toggle"
            value={isPushEnabled()}
            colors={colors}
            onToggle={v => s.handleNotificationChange('push', v)}
          />
          <SettingsRow
            icon="email-outline"
            iconBg={`${colors.primary}20`}
            iconColor={colors.primary}
            title="Notifikasi Email"
            subtitle={
              s.hasEmailEndpoint
                ? 'Aktif ke email terdaftar'
                : 'Kirim notifikasi ke email'
            }
            type="toggle"
            value={s.prefs?.notifications?.email ?? true}
            colors={colors}
            onToggle={v => s.handleNotificationChange('email', v)}
          />
          <SettingsRow
            icon="vibrate"
            iconBg={`${colors.purple}20`}
            iconColor={colors.purple}
            title="Getar saat Notifikasi"
            subtitle="Getarkan perangkat saat notifikasi masuk"
            type="toggle"
            value={isSoundEnabled()}
            colors={colors}
            onToggle={v => s.handleNotificationChange('sound', v)}
            isLast
          />
        </SettingsSection>

        {/* ── Privasi ──────────────────────────────────────────────────── */}
        <SettingsSection label="Privasi" colors={colors}>
          <SettingsRow
            icon="eye-outline"
            iconBg={`${colors.info}20`}
            iconColor={colors.info}
            title="Visibilitas Profil"
            subtitle="Siapa yang bisa melihat profil Anda"
            type="value"
            value={visibilityLabel}
            colors={colors}
            onPress={() => setShowVisibility(true)}
          />
          <SettingsRow
            icon="circle-outline"
            iconBg={`${colors.success}20`}
            iconColor={colors.success}
            title="Tampilkan Status Online"
            subtitle="Biarkan orang lain tahu Anda sedang aktif"
            type="toggle"
            value={s.privacy?.showOnlineStatus ?? false}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('showOnlineStatus', v)}
          />
          <SettingsRow
            icon="history"
            iconBg={`${colors.warning}20`}
            iconColor={colors.warning}
            title="Tampilkan Aktivitas"
            subtitle="Tampilkan aktivitas terakhir ke pengguna lain"
            type="toggle"
            value={s.privacy?.showActivity ?? true}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('showActivity', v)}
          />
          <SettingsRow
            icon="message-outline"
            iconBg={`${colors.primary}20`}
            iconColor={colors.primary}
            title="Izinkan Pesan Langsung"
            subtitle="Terima pesan dari pengguna lain"
            type="toggle"
            value={s.privacy?.allowMessages ?? true}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('allowMessages', v)}
          />
          <SettingsRow
            icon="account-plus-outline"
            iconBg={`${colors.success}20`}
            iconColor={colors.success}
            title="Izinkan Permintaan Pertemanan"
            subtitle="Terima permintaan pertemanan dari pengguna lain"
            type="toggle"
            value={s.privacy?.allowFriendRequests ?? true}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('allowFriendRequests', v)}
          />
          <SettingsRow
            icon="chart-line"
            iconBg={`${colors.warning}20`}
            iconColor={colors.warning}
            title="Izinkan Analitik"
            subtitle="Bantu tingkatkan aplikasi dengan data anonim"
            type="toggle"
            value={s.privacy?.analyticsTracking ?? false}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('analyticsTracking', v)}
          />
          <SettingsRow
            icon="database-outline"
            iconBg={`${colors.textMuted}20`}
            iconColor={colors.textMuted}
            title="Izinkan Pengumpulan Data"
            subtitle="Izinkan pengumpulan data penggunaan untuk peningkatan layanan"
            type="toggle"
            value={s.privacy?.dataCollection ?? true}
            colors={colors}
            onToggle={v => s.handlePrivacyToggle('dataCollection', v)}
          />
          <SettingsRow
            icon="download-outline"
            iconBg={`${colors.success}20`}
            iconColor={colors.success}
            title="Unduh Data Saya"
            subtitle="Ekspor semua data akun dalam format JSON"
            type="navigate"
            colors={colors}
            onPress={s.handleDownloadData}
          />
          <SettingsRow
            icon="delete-forever-outline"
            iconBg={`${colors.error}20`}
            iconColor={colors.error}
            title="Hapus Semua Data"
            subtitle="Hapus permanen semua data akun"
            type="navigate"
            colors={colors}
            onPress={s.handleDeleteData}
            isLast
          />
        </SettingsSection>

        {/* ── Lainnya ──────────────────────────────────────────────────── */}
        <SettingsSection label="Lainnya" colors={colors}>
          <SettingsRow
            icon="restore"
            iconBg={`${colors.error}20`}
            iconColor={colors.error}
            title="Reset Pengaturan"
            subtitle="Kembalikan semua pengaturan ke default"
            type="navigate"
            colors={colors}
            onPress={s.handleReset}
            isLast
          />
        </SettingsSection>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          Smart Home v1.0.0
        </Text>
      </ScrollView>

      <LanguageModal
        visible={showLang}
        current={s.language}
        colors={colors}
        onSelect={s.handleLanguageChange}
        onClose={() => setShowLang(false)}
      />
      <TimezoneModal
        visible={showTz}
        current={s.prefs?.timezone ?? 'Asia/Jakarta'}
        colors={colors}
        onSelect={s.handleTimezoneChange}
        onClose={() => setShowTz(false)}
      />
      <ThemeModal
        visible={showTheme}
        current={s.theme}
        colors={colors}
        onSelect={s.handleThemeChange}
        onClose={() => setShowTheme(false)}
      />
      <PrivacyVisibilityModal
        visible={showVisibility}
        current={s.privacy?.profileVisibility ?? 'PUBLIC'}
        colors={colors}
        onSelect={s.handlePrivacyVisibility}
        onClose={() => setShowVisibility(false)}
      />
    </>
  );
};

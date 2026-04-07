import React from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {useQuery} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {appInfoApi, AppInfoGrouped} from '@/services/appInfo';

const CATEGORY_LABELS: Record<string, {title: string; description: string}> = {
  general: {title: 'Informasi Umum', description: 'Informasi dasar aplikasi'},
  about: {
    title: 'Tentang',
    description: 'Pelajari lebih lanjut tentang aplikasi ini',
  },
  contact: {title: 'Kontak', description: 'Hubungi kami'},
  legal: {title: 'Legal', description: 'Syarat dan kebijakan'},
  social: {title: 'Media Sosial', description: 'Ikuti kami'},
  feature: {title: 'Fitur', description: 'Fitur unggulan aplikasi'},
  system: {title: 'Sistem', description: 'Informasi teknis'},
};

const formatKey = (key: string) =>
  key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

export const AppInfoScreen = () => {
  const colors = useAppColors();

  const {data, isLoading, isError} = useQuery<AppInfoGrouped>({
    queryKey: ['app-info'],
    queryFn: appInfoApi.getPublic,
    staleTime: 1000 * 60 * 10, // cache 10 menit
  });

  if (isLoading) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Icon name="alert-circle" size={48} color={colors.error} />
        <Text style={[styles.errorText, {color: colors.textSecondary}]}>
          Gagal memuat informasi aplikasi
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: colors.background}]}
      showsVerticalScrollIndicator={false}>
      {/* Logo Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>SH</Text>
        </View>
        <Text style={[styles.appName, {color: colors.text}]}>Smart Home</Text>
        <Text style={[styles.appSubtitle, {color: colors.textSecondary}]}>
          Aplikasi Mobile
        </Text>
      </View>

      {/* Info Cards */}
      {Object.entries(data).map(([category, items]) => {
        const label = CATEGORY_LABELS[category] ?? {
          title: category,
          description: '',
        };
        return (
          <View
            key={category}
            style={[
              styles.card,
              {backgroundColor: colors.card, borderColor: colors.cardBorder},
            ]}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Icon name="information" size={20} color={colors.primary} />
                <Text style={[styles.cardTitle, {color: colors.text}]}>
                  {label.title}
                </Text>
              </View>
              {label.description ? (
                <Text
                  style={[
                    styles.cardDescription,
                    {color: colors.textSecondary},
                  ]}>
                  {label.description}
                </Text>
              ) : null}
            </View>
            <View style={styles.infoList}>
              {[...items]
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map(item => (
                  <View key={item.key} style={styles.infoItem}>
                    <Text
                      style={[styles.infoKey, {color: colors.textSecondary}]}>
                      {formatKey(item.key)}
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.text}]}>
                      {item.value}
                    </Text>
                  </View>
                ))}
            </View>
          </View>
        );
      })}

      <View
        style={[
          styles.footer,
          {backgroundColor: colors.card, borderColor: colors.cardBorder},
        ]}>
        <Text style={[styles.footerText, {color: colors.textSecondary}]}>
          © {new Date().getFullYear()} Smart Home. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16},
  errorText: {fontSize: 14, textAlign: 'center'},
  header: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {color: '#ffffff', fontSize: 32, fontWeight: '700'},
  appName: {fontSize: 24, fontWeight: '700', marginBottom: 4},
  appSubtitle: {fontSize: 14},
  card: {
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  cardHeader: {marginBottom: 16},
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {fontSize: 16, fontWeight: '700'},
  cardDescription: {fontSize: 13, marginTop: 4},
  infoList: {gap: 16},
  infoItem: {gap: 4},
  infoKey: {fontSize: 12, fontWeight: '600'},
  infoValue: {fontSize: 14, lineHeight: 20},
  footer: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  footerText: {fontSize: 12, textAlign: 'center'},
});

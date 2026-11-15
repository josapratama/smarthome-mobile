import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AppColors } from '@/theme';
import { energyApi, PLNTariff, PLN_TARIFF_LIST } from '@/services/energy';

const GOLONGAN_COLORS: Record<string, string> = {
  'R-1/TR': '#3b82f6',
  'R-2/TR': '#8b5cf6',
  'R-3/TR': '#ec4899',
  'B-1/TR': '#f59e0b',
  'B-2/TR': '#f97316',
  'B-3/TM': '#ef4444',
  'I-1/TR': '#10b981',
  'I-2/TR': '#06b6d4',
  'I-3/TM': '#14b8a6',
  'S-2/TR': '#84cc16',
  'S-3/TM': '#a3e635',
};

// ── Tariff Picker Modal ───────────────────────────────────────────────────────

function TariffPickerModal({
  visible,
  tariffs,
  selectedKey,
  colors,
  onSelect,
  onClose,
  isSaving,
}: {
  visible: boolean;
  tariffs: PLNTariff[];
  selectedKey: string | null;
  colors: AppColors;
  onSelect: (key: string) => void;
  onClose: () => void;
  isSaving: boolean;
}) {
  const groups = tariffs.reduce<Record<string, PLNTariff[]>>((acc, t) => {
    if (!acc[t.golongan]) acc[t.golongan] = [];
    acc[t.golongan].push(t);
    return acc;
  }, {});

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
          <View style={styles.modalHandle} />
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: colors.cardBorder },
            ]}
          >
            <View style={styles.modalHeaderLeft}>
              <View
                style={[
                  styles.modalHeaderIcon,
                  { backgroundColor: `${colors.primary}15` },
                ]}
              >
                <Icon name="lightning-bolt" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Pilih Golongan PLN
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalContent}
          >
            {Object.entries(groups).map(([golongan, items]) => {
              const color = GOLONGAN_COLORS[golongan] ?? colors.primary;
              return (
                <View key={golongan} style={styles.pickerGroup}>
                  <View style={styles.pickerGroupHeader}>
                    <View
                      style={[
                        styles.pickerGroupDot,
                        { backgroundColor: color },
                      ]}
                    />
                    <Text
                      style={[
                        styles.pickerGroupLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Golongan {golongan}
                    </Text>
                  </View>
                  {items.map(t => {
                    const active = t.key === selectedKey;
                    const hasRate = t.tarif > 0;
                    return (
                      <TouchableOpacity
                        key={t.key}
                        style={[
                          styles.pickerItem,
                          {
                            backgroundColor: active
                              ? `${color}12`
                              : colors.background,
                            borderColor: active ? color : colors.cardBorder,
                          },
                        ]}
                        onPress={() => onSelect(t.key)}
                        disabled={isSaving}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.pickerItemIcon,
                            { backgroundColor: `${color}15` },
                          ]}
                        >
                          <Icon name="lightning-bolt" size={15} color={color} />
                        </View>
                        <View style={styles.pickerItemInfo}>
                          <Text
                            style={[
                              styles.pickerItemDesc,
                              { color: colors.text },
                            ]}
                          >
                            {t.description}
                          </Text>
                          <Text
                            style={[
                              styles.pickerItemDaya,
                              { color: colors.textMuted },
                            ]}
                          >
                            {t.daya}
                          </Text>
                        </View>
                        <View style={styles.pickerItemRight}>
                          {hasRate ? (
                            <View style={styles.pickerRateWrap}>
                              <Text
                                style={[
                                  styles.pickerRate,
                                  { color: active ? color : colors.text },
                                ]}
                              >
                                Rp{t.tarif.toLocaleString('id-ID')}
                              </Text>
                              <Text
                                style={[
                                  styles.pickerRateUnit,
                                  { color: colors.textMuted },
                                ]}
                              >
                                /kWh
                              </Text>
                            </View>
                          ) : (
                            <Text
                              style={[
                                styles.pickerNotSet,
                                { color: colors.textMuted },
                              ]}
                            >
                              Belum diset
                            </Text>
                          )}
                          {isSaving && active ? (
                            <ActivityIndicator
                              size="small"
                              color={color}
                              style={styles.pickerCheck}
                            />
                          ) : active ? (
                            <Icon
                              name="check-circle"
                              size={18}
                              color={color}
                              style={styles.pickerCheck}
                            />
                          ) : null}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
            <View style={{ height: 32 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

type Props = {
  homeId: number;
  colors: AppColors;
};

export const TariffSettingsTab = ({ homeId, colors }: Props) => {
  const queryClient = useQueryClient();
  const [showPicker, setShowPicker] = useState(false);

  const { data: homeTariff, isLoading } = useQuery({
    queryKey: ['home-tariff', homeId],
    queryFn: () => energyApi.getHomeTariff(homeId),
    retry: false,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['home-tariff', homeId] });
    queryClient.invalidateQueries({ queryKey: ['energy-cost'] });
    queryClient.invalidateQueries({ queryKey: ['energy-stats'] });
  };

  const setMutation = useMutation({
    mutationFn: (key: string) => energyApi.setHomeTariff(homeId, key),
    onSuccess: () => {
      invalidate();
      setShowPicker(false);
    },
    onError: () => Alert.alert('Error', 'Gagal menyimpan pilihan tarif'),
  });

  const removeMutation = useMutation({
    mutationFn: () => energyApi.removeHomeTariff(homeId),
    onSuccess: invalidate,
    onError: () => Alert.alert('Error', 'Gagal menghapus pilihan tarif'),
  });

  const handleRemove = () => {
    Alert.alert(
      'Hapus Pilihan Golongan',
      'Estimasi biaya energi tidak akan dihitung sampai golongan dipilih kembali.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => removeMutation.mutate(),
        },
      ],
    );
  };

  // Merge tariff data from backend into static list
  const tariffs: PLNTariff[] = PLN_TARIFF_LIST.map(t => {
    if (homeTariff?.tariff?.key === t.key && homeTariff.costPerKwh > 0) {
      return { ...t, tarif: homeTariff.costPerKwh };
    }
    return t;
  });

  const hasSelection = !!homeTariff?.selectedTariffKey;
  const tariffColor =
    GOLONGAN_COLORS[homeTariff?.tariff?.golongan ?? ''] ?? colors.primary;
  const hasRate = (homeTariff?.costPerKwh ?? 0) > 0;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* ── Hero section ─────────────────────────────────────── */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: hasSelection
                ? `${tariffColor}10`
                : `${colors.cardBorder}40`,
              borderColor: hasSelection
                ? `${tariffColor}25`
                : colors.cardBorder,
            },
          ]}
        >
          {hasSelection ? (
            <>
              {/* Golongan info */}
              <View style={styles.heroTop}>
                <View
                  style={[
                    styles.heroIconWrap,
                    { backgroundColor: `${tariffColor}20` },
                  ]}
                >
                  <Icon name="lightning-bolt" size={32} color={tariffColor} />
                </View>
                <View style={styles.heroInfo}>
                  <Text style={[styles.heroGolongan, { color: tariffColor }]}>
                    {homeTariff?.tariff?.golongan}
                  </Text>
                  <Text style={[styles.heroDesc, { color: colors.text }]}>
                    {homeTariff?.tariff?.description}
                  </Text>
                  <Text style={[styles.heroDaya, { color: colors.textMuted }]}>
                    {homeTariff?.tariff?.daya}
                  </Text>
                </View>
                {/* Active badge */}
                <View
                  style={[styles.activeBadge, { backgroundColor: '#10b98120' }]}
                >
                  <View style={styles.activeDot} />
                  <Text style={styles.activeBadgeText}>Aktif</Text>
                </View>
              </View>

              {/* Rate display */}
              <View
                style={[
                  styles.rateCard,
                  {
                    backgroundColor: hasRate
                      ? `${tariffColor}12`
                      : `${colors.warning}10`,
                    borderColor: hasRate
                      ? `${tariffColor}20`
                      : `${colors.warning}20`,
                  },
                ]}
              >
                <View style={styles.rateCardLeft}>
                  <Icon
                    name={hasRate ? 'cash' : 'alert-circle-outline'}
                    size={20}
                    color={hasRate ? tariffColor : colors.warning}
                  />
                  <Text
                    style={[
                      styles.rateLabel,
                      { color: hasRate ? colors.textMuted : colors.warning },
                    ]}
                  >
                    {hasRate ? 'Tarif per kWh' : 'Tarif belum diset admin'}
                  </Text>
                </View>
                {hasRate && (
                  <View style={styles.rateValueWrap}>
                    <Text style={[styles.rateValue, { color: tariffColor }]}>
                      Rp{homeTariff!.costPerKwh.toLocaleString('id-ID')}
                    </Text>
                    <Text
                      style={[styles.rateUnit, { color: colors.textMuted }]}
                    >
                      /kWh
                    </Text>
                  </View>
                )}
              </View>
            </>
          ) : (
            /* Empty state */
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyIconWrap,
                  { backgroundColor: `${colors.warning}15` },
                ]}
              >
                <Icon
                  name="lightning-bolt-outline"
                  size={40}
                  color={colors.warning}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Golongan belum dipilih
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: colors.textSecondary }]}
              >
                Pilih golongan daya listrik PLN untuk mengaktifkan estimasi
                biaya energi di rumah ini
              </Text>
            </View>
          )}
        </View>

        {/* ── Actions ──────────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowPicker(true)}
          activeOpacity={0.85}
        >
          <Icon name="format-list-bulleted" size={18} color="#fff" />
          <Text style={styles.primaryBtnText}>
            {hasSelection ? 'Ganti Golongan Tarif' : 'Pilih Golongan Tarif'}
          </Text>
          <Icon name="chevron-right" size={16} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>

        {hasSelection && (
          <TouchableOpacity
            style={[
              styles.dangerBtn,
              {
                borderColor: `${colors.error}40`,
                backgroundColor: `${colors.error}06`,
              },
            ]}
            onPress={handleRemove}
            disabled={removeMutation.isPending}
            activeOpacity={0.8}
          >
            {removeMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.error} />
            ) : (
              <>
                <Icon name="trash-can-outline" size={16} color={colors.error} />
                <Text style={[styles.dangerBtnText, { color: colors.error }]}>
                  Hapus Pilihan Golongan
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* ── Info box ─────────────────────────────────────────── */}
        <View
          style={[
            styles.infoBox,
            {
              backgroundColor: `${colors.primary}08`,
              borderColor: `${colors.primary}18`,
            },
          ]}
        >
          <Icon
            name="shield-lock-outline"
            size={15}
            color={colors.primary}
            style={styles.infoIcon}
          />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Hanya pemilik rumah yang dapat mengubah pengaturan tarif. Tarif per
            kWh ditentukan oleh admin sistem berdasarkan golongan yang dipilih.
          </Text>
        </View>

        {/* ── Quick reference ──────────────────────────────────── */}
        <View style={styles.refSection}>
          <Text style={[styles.refTitle, { color: colors.text }]}>
            Referensi Golongan Rumah Tangga
          </Text>
          <Text style={[styles.refSubtitle, { color: colors.textMuted }]}>
            Golongan R (Rumah Tangga) PLN
          </Text>

          {[
            {
              key: 'R1_1300VA',
              golongan: 'R-1/TR',
              daya: '1.300 VA',
              desc: 'Rumah Tangga Kecil',
            },
            {
              key: 'R1_2200VA',
              golongan: 'R-1/TR',
              daya: '2.200 VA',
              desc: 'Rumah Tangga Kecil',
            },
            {
              key: 'R2_3500VA',
              golongan: 'R-2/TR',
              daya: '3.500–5.500 VA',
              desc: 'Rumah Tangga Menengah',
            },
            {
              key: 'R3_6600VA',
              golongan: 'R-3/TR',
              daya: '6.600 VA+',
              desc: 'Rumah Tangga Besar',
            },
          ].map((item, idx, arr) => {
            const color = GOLONGAN_COLORS[item.golongan] ?? colors.primary;
            const tariff = tariffs.find(t => t.key === item.key);
            const isSelected = item.key === homeTariff?.selectedTariffKey;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.refRow,
                  {
                    backgroundColor: isSelected ? `${color}10` : colors.card,
                    borderColor: isSelected ? color : colors.cardBorder,
                    borderBottomLeftRadius: idx === arr.length - 1 ? 14 : 0,
                    borderBottomRightRadius: idx === arr.length - 1 ? 14 : 0,
                    borderTopLeftRadius: idx === 0 ? 14 : 0,
                    borderTopRightRadius: idx === 0 ? 14 : 0,
                  },
                ]}
                onPress={() => setShowPicker(true)}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.refDotWrap, { backgroundColor: `${color}15` }]}
                >
                  <View style={[styles.refDot, { backgroundColor: color }]} />
                </View>
                <View style={styles.refInfo}>
                  <Text style={[styles.refGolongan, { color }]}>
                    {item.golongan}
                  </Text>
                  <Text style={[styles.refDaya, { color: colors.text }]}>
                    {item.daya} · {item.desc}
                  </Text>
                </View>
                <View style={styles.refRight}>
                  {(tariff?.tarif ?? 0) > 0 ? (
                    <Text style={[styles.refRate, { color: colors.text }]}>
                      Rp{tariff!.tarif.toLocaleString('id-ID')}
                      <Text
                        style={[
                          styles.refRateUnit,
                          { color: colors.textMuted },
                        ]}
                      >
                        {' '}
                        /kWh
                      </Text>
                    </Text>
                  ) : (
                    <Text
                      style={[styles.refNotSet, { color: colors.textMuted }]}
                    >
                      —
                    </Text>
                  )}
                  {isSelected && (
                    <Icon name="check-circle" size={14} color={color} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <TariffPickerModal
        visible={showPicker}
        tariffs={tariffs}
        selectedKey={homeTariff?.selectedTariffKey ?? null}
        colors={colors}
        onSelect={key => setMutation.mutate(key)}
        onClose={() => setShowPicker(false)}
        isSaving={setMutation.isPending}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },

  // Hero card
  heroCard: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInfo: { flex: 1, gap: 3 },
  heroGolongan: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  heroDesc: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  heroDaya: { fontSize: 12 },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  activeBadgeText: { fontSize: 10, fontWeight: '700', color: '#10b981' },

  // Rate card
  rateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rateCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rateLabel: { fontSize: 13, fontWeight: '600' },
  rateValueWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  rateValue: { fontSize: 22, fontWeight: '800' },
  rateUnit: { fontSize: 12 },

  // Empty state
  emptyState: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 8,
  },

  // Buttons
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  primaryBtnText: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  dangerBtnText: { fontSize: 14, fontWeight: '600' },

  // Info box
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoIcon: { marginTop: 1 },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },

  // Reference section
  refSection: { gap: 0 },
  refTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  refSubtitle: { fontSize: 12, marginBottom: 10 },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: -1, // overlap borders
  },
  refDotWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refDot: { width: 8, height: 8, borderRadius: 4 },
  refInfo: { flex: 1 },
  refGolongan: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  refDaya: { fontSize: 13, fontWeight: '500', marginTop: 1 },
  refRight: { alignItems: 'flex-end', gap: 3 },
  refRate: { fontSize: 13, fontWeight: '700' },
  refRateUnit: { fontSize: 11, fontWeight: '400' },
  refNotSet: { fontSize: 13 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingBottom: 8,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  modalHeaderIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  modalContent: { paddingBottom: 8 },

  // Picker
  pickerGroup: { paddingHorizontal: 16, paddingTop: 14 },
  pickerGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  pickerGroupDot: { width: 7, height: 7, borderRadius: 4 },
  pickerGroupLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 5,
  },
  pickerItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerItemInfo: { flex: 1 },
  pickerItemDesc: { fontSize: 13, fontWeight: '600' },
  pickerItemDaya: { fontSize: 11, marginTop: 1 },
  pickerItemRight: { alignItems: 'flex-end' },
  pickerRateWrap: { alignItems: 'flex-end' },
  pickerRate: { fontSize: 13, fontWeight: '700' },
  pickerRateUnit: { fontSize: 10 },
  pickerNotSet: { fontSize: 11, fontStyle: 'italic' },
  pickerCheck: { marginTop: 4 },
});

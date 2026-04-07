import React, {useState} from 'react';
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
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {AppColors} from '@/theme';
import {energyApi, PLNTariff, PLN_TARIFF_LIST} from '@/services/energy';
import {homesApi} from '@/services/homes';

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

type SheetView = 'menu' | 'picker';

type Props = {
  visible: boolean;
  colors: AppColors;
  onClose: () => void;
};

export const EnergySettingsSheet = ({visible, colors, onClose}: Props) => {
  const queryClient = useQueryClient();
  const [view, setView] = useState<SheetView>('menu');

  const {data: homes = []} = useQuery({
    queryKey: ['homes'],
    queryFn: homesApi.list,
    retry: false,
    enabled: visible,
  });
  const homeId = homes[0]?.id;

  const {data: homeTariff, isLoading: homeTariffLoading} = useQuery({
    queryKey: ['home-tariff', homeId],
    queryFn: () => energyApi.getHomeTariff(homeId!),
    enabled: !!homeId && visible,
    retry: false,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({queryKey: ['home-tariff', homeId]});
    queryClient.invalidateQueries({queryKey: ['energy-cost']});
    queryClient.invalidateQueries({queryKey: ['energy-stats']});
  };

  const setMutation = useMutation({
    mutationFn: (key: string) => energyApi.setHomeTariff(homeId!, key),
    onSuccess: () => {
      invalidate();
      setView('menu');
    },
    onError: () => Alert.alert('Error', 'Gagal menyimpan pilihan tarif'),
  });

  const removeMutation = useMutation({
    mutationFn: () => energyApi.removeHomeTariff(homeId!),
    onSuccess: invalidate,
    onError: () => Alert.alert('Error', 'Gagal menghapus pilihan tarif'),
  });

  const handleClose = () => {
    setView('menu');
    onClose();
  };

  const handleRemove = () => {
    Alert.alert(
      'Hapus Pilihan Golongan',
      'Estimasi biaya tidak akan dihitung sampai golongan dipilih kembali.',
      [
        {text: 'Batal', style: 'cancel'},
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => removeMutation.mutate(),
        },
      ],
    );
  };

  const isLoading = homeTariffLoading;
  const hasSelection = !!homeTariff?.selectedTariffKey;
  const tariffColor =
    GOLONGAN_COLORS[homeTariff?.tariff?.golongan ?? ''] ?? colors.primary;
  const hasRate = (homeTariff?.costPerKwh ?? 0) > 0;

  // Merge admin-set tarif into static list — jika homeTariff punya tarif untuk key tertentu, tampilkan
  const tariffs: PLNTariff[] = PLN_TARIFF_LIST.map(t => {
    if (homeTariff?.tariff?.key === t.key && homeTariff.costPerKwh > 0) {
      return {...t, tarif: homeTariff.costPerKwh};
    }
    return t;
  });

  // Group tariffs by golongan for picker
  const tariffGroups = tariffs.reduce<Record<string, PLNTariff[]>>((acc, t) => {
    if (!acc[t.golongan]) acc[t.golongan] = [];
    acc[t.golongan].push(t);
    return acc;
  }, {});

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}>
      <View style={styles.overlay}>
        {/* Backdrop tap to close */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleClose}
        />

        <View style={[styles.sheet, {backgroundColor: colors.card}]}>
          <View style={styles.handle} />

          {/* ── MENU VIEW ─────────────────────────────────────────── */}
          {view === 'menu' && (
            <>
              <View
                style={[styles.header, {borderBottomColor: colors.cardBorder}]}>
                <View style={styles.headerLeft}>
                  <View
                    style={[
                      styles.headerIcon,
                      {backgroundColor: `${colors.primary}15`},
                    ]}>
                    <Icon
                      name="lightning-bolt"
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <Text style={[styles.headerTitle, {color: colors.text}]}>
                    Pengaturan Energi
                  </Text>
                </View>
                <TouchableOpacity onPress={handleClose}>
                  <Icon name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}>
                <Text style={[styles.sectionLabel, {color: colors.textMuted}]}>
                  TARIF LISTRIK
                </Text>

                {isLoading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text
                      style={[styles.loadingText, {color: colors.textMuted}]}>
                      Memuat data tarif...
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Current tariff card */}
                    <View
                      style={[
                        styles.tariffCard,
                        {
                          backgroundColor: hasSelection
                            ? `${tariffColor}10`
                            : `${colors.warning}08`,
                          borderColor: hasSelection
                            ? `${tariffColor}25`
                            : `${colors.warning}25`,
                        },
                      ]}>
                      {hasSelection ? (
                        <View style={styles.tariffCardInner}>
                          <View
                            style={[
                              styles.tariffCardIcon,
                              {backgroundColor: `${tariffColor}20`},
                            ]}>
                            <Icon
                              name="lightning-bolt"
                              size={22}
                              color={tariffColor}
                            />
                          </View>
                          <View style={styles.tariffCardInfo}>
                            <Text
                              style={[
                                styles.tariffCardGolongan,
                                {color: tariffColor},
                              ]}>
                              {homeTariff?.tariff?.golongan}
                            </Text>
                            <Text
                              style={[
                                styles.tariffCardDesc,
                                {color: colors.text},
                              ]}>
                              {homeTariff?.tariff?.description}
                            </Text>
                            <Text
                              style={[
                                styles.tariffCardDaya,
                                {color: colors.textMuted},
                              ]}>
                              {homeTariff?.tariff?.daya}
                            </Text>
                          </View>
                          <View style={styles.tariffCardRate}>
                            {hasRate ? (
                              <>
                                <Text
                                  style={[
                                    styles.tariffCardRateValue,
                                    {color: tariffColor},
                                  ]}>
                                  Rp
                                  {homeTariff!.costPerKwh.toLocaleString(
                                    'id-ID',
                                  )}
                                </Text>
                                <Text
                                  style={[
                                    styles.tariffCardRateUnit,
                                    {color: colors.textMuted},
                                  ]}>
                                  /kWh
                                </Text>
                              </>
                            ) : (
                              <View style={styles.noRateBox}>
                                <Icon
                                  name="alert-circle-outline"
                                  size={13}
                                  color={colors.warning}
                                />
                                <Text
                                  style={[
                                    styles.noRateText,
                                    {color: colors.warning},
                                  ]}>
                                  Tarif belum{'\n'}diset admin
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>
                      ) : (
                        <View style={styles.emptyCard}>
                          <Icon
                            name="lightning-bolt-outline"
                            size={20}
                            color={colors.warning}
                          />
                          <View style={{flex: 1}}>
                            <Text
                              style={[
                                styles.emptyCardTitle,
                                {color: colors.text},
                              ]}>
                              Golongan belum dipilih
                            </Text>
                            <Text
                              style={[
                                styles.emptyCardDesc,
                                {color: colors.textMuted},
                              ]}>
                              Pilih golongan untuk menghitung estimasi biaya
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>

                    {/* Pilih / Ganti */}
                    <TouchableOpacity
                      style={[
                        styles.actionRow,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.cardBorder,
                        },
                      ]}
                      onPress={() => setView('picker')}
                      activeOpacity={0.7}>
                      <View
                        style={[
                          styles.actionIcon,
                          {backgroundColor: `${colors.primary}15`},
                        ]}>
                        <Icon
                          name="format-list-bulleted"
                          size={18}
                          color={colors.primary}
                        />
                      </View>
                      <Text style={[styles.actionLabel, {color: colors.text}]}>
                        {hasSelection
                          ? 'Ganti Golongan Tarif'
                          : 'Pilih Golongan Tarif'}
                      </Text>
                      <Icon
                        name="chevron-right"
                        size={18}
                        color={colors.textMuted}
                      />
                    </TouchableOpacity>

                    {hasSelection && (
                      <TouchableOpacity
                        style={[
                          styles.actionRow,
                          {
                            backgroundColor: `${colors.error}06`,
                            borderColor: `${colors.error}20`,
                          },
                        ]}
                        onPress={handleRemove}
                        disabled={removeMutation.isPending}
                        activeOpacity={0.7}>
                        <View
                          style={[
                            styles.actionIcon,
                            {backgroundColor: `${colors.error}15`},
                          ]}>
                          {removeMutation.isPending ? (
                            <ActivityIndicator
                              size="small"
                              color={colors.error}
                            />
                          ) : (
                            <Icon
                              name="trash-can-outline"
                              size={18}
                              color={colors.error}
                            />
                          )}
                        </View>
                        <Text
                          style={[styles.actionLabel, {color: colors.error}]}>
                          Hapus Pilihan Golongan
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}

                <View
                  style={[
                    styles.infoBox,
                    {
                      backgroundColor: `${colors.primary}08`,
                      borderColor: `${colors.primary}18`,
                    },
                  ]}>
                  <Icon
                    name="information-outline"
                    size={14}
                    color={colors.primary}
                    style={{marginTop: 1}}
                  />
                  <Text
                    style={[styles.infoText, {color: colors.textSecondary}]}>
                    Tarif per kWh ditentukan admin. Estimasi biaya dihitung
                    otomatis dari penggunaan perangkat Anda.
                  </Text>
                </View>
              </ScrollView>
            </>
          )}

          {/* ── PICKER VIEW ───────────────────────────────────────── */}
          {view === 'picker' && (
            <>
              <View
                style={[styles.header, {borderBottomColor: colors.cardBorder}]}>
                <TouchableOpacity
                  onPress={() => setView('menu')}
                  style={styles.backBtn}>
                  <Icon name="arrow-left" size={20} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, {color: colors.text}]}>
                  Pilih Golongan PLN
                </Text>
                <TouchableOpacity onPress={handleClose}>
                  <Icon name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {Object.entries(tariffGroups).map(([golongan, items]) => {
                  const color = GOLONGAN_COLORS[golongan] ?? colors.primary;
                  return (
                    <View key={golongan} style={styles.pickerGroup}>
                      <View style={styles.pickerGroupHeader}>
                        <View
                          style={[styles.groupDot, {backgroundColor: color}]}
                        />
                        <Text
                          style={[
                            styles.pickerGroupLabel,
                            {color: colors.textMuted},
                          ]}>
                          Golongan {golongan}
                        </Text>
                      </View>
                      {items.map(t => {
                        const active = t.key === homeTariff?.selectedTariffKey;
                        const saving =
                          setMutation.isPending &&
                          setMutation.variables === t.key;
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
                            onPress={() => setMutation.mutate(t.key)}
                            disabled={setMutation.isPending}
                            activeOpacity={0.7}>
                            <View
                              style={[
                                styles.pickerItemIcon,
                                {backgroundColor: `${color}15`},
                              ]}>
                              <Icon
                                name="lightning-bolt"
                                size={15}
                                color={color}
                              />
                            </View>
                            <View style={styles.pickerItemInfo}>
                              <Text
                                style={[
                                  styles.pickerItemDesc,
                                  {color: colors.text},
                                ]}>
                                {t.description}
                              </Text>
                              <Text
                                style={[
                                  styles.pickerItemDaya,
                                  {color: colors.textMuted},
                                ]}>
                                {t.daya}
                              </Text>
                            </View>
                            <View style={styles.pickerItemRight}>
                              {t.tarif > 0 ? (
                                <Text
                                  style={[
                                    styles.pickerItemRate,
                                    {color: active ? color : colors.text},
                                  ]}>
                                  Rp{t.tarif.toLocaleString('id-ID')}
                                  {'\n'}
                                  <Text
                                    style={[
                                      styles.pickerItemUnit,
                                      {color: colors.textMuted},
                                    ]}>
                                    /kWh
                                  </Text>
                                </Text>
                              ) : (
                                <Text
                                  style={[
                                    styles.pickerItemUnset,
                                    {color: colors.textMuted},
                                  ]}>
                                  Belum diset
                                </Text>
                              )}
                              {saving ? (
                                <ActivityIndicator
                                  size="small"
                                  color={color}
                                  style={{marginTop: 2}}
                                />
                              ) : active ? (
                                <Icon
                                  name="check-circle"
                                  size={16}
                                  color={color}
                                  style={{marginTop: 2}}
                                />
                              ) : null}
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}
                <View style={{height: 40}} />
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 32,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerLeft: {flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1},
  headerIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {fontSize: 16, fontWeight: '700', flex: 1},
  backBtn: {padding: 2},
  content: {padding: 20, gap: 10},
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  loadingText: {fontSize: 13},

  // Tariff card
  tariffCard: {borderRadius: 14, borderWidth: 1, padding: 14},
  tariffCardInner: {flexDirection: 'row', alignItems: 'center', gap: 12},
  tariffCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tariffCardInfo: {flex: 1},
  tariffCardGolongan: {fontSize: 11, fontWeight: '700', letterSpacing: 0.4},
  tariffCardDesc: {fontSize: 13, fontWeight: '600', marginTop: 1},
  tariffCardDaya: {fontSize: 11, marginTop: 1},
  tariffCardRate: {alignItems: 'flex-end'},
  tariffCardRateValue: {fontSize: 18, fontWeight: '800'},
  tariffCardRateUnit: {fontSize: 10},
  noRateBox: {alignItems: 'center', gap: 3},
  noRateText: {fontSize: 10, textAlign: 'center', lineHeight: 13},
  emptyCard: {flexDirection: 'row', alignItems: 'center', gap: 12},
  emptyCardTitle: {fontSize: 13, fontWeight: '600'},
  emptyCardDesc: {fontSize: 11, marginTop: 2},

  // Action rows
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {flex: 1, fontSize: 14, fontWeight: '600'},

  // Info
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  infoText: {flex: 1, fontSize: 11, lineHeight: 16},

  // Picker
  pickerGroup: {paddingHorizontal: 16, paddingTop: 14},
  pickerGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  groupDot: {width: 7, height: 7, borderRadius: 4},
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
  pickerItemInfo: {flex: 1},
  pickerItemDesc: {fontSize: 13, fontWeight: '600'},
  pickerItemDaya: {fontSize: 11, marginTop: 1},
  pickerItemRight: {alignItems: 'flex-end', gap: 2},
  pickerItemRate: {fontSize: 13, fontWeight: '700', textAlign: 'right'},
  pickerItemUnit: {fontSize: 10},
  pickerItemUnset: {fontSize: 11, fontStyle: 'italic'},
});

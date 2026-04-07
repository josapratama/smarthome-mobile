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
import {energyApi, PLNTariff} from '@/services/energy';
import {homesApi} from '@/services/homes';

type Props = {
  colors: AppColors;
};

// ─── Golongan group label colors ─────────────────────────────────────────────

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

// ─── Tariff Picker Modal ──────────────────────────────────────────────────────

function TariffPickerModal({
  visible,
  tariffs,
  selectedKey,
  colors,
  onSelect,
  onClose,
}: {
  visible: boolean;
  tariffs: PLNTariff[];
  selectedKey: string | null;
  colors: AppColors;
  onSelect: (key: string) => void;
  onClose: () => void;
}) {
  // Group by golongan
  const groups = tariffs.reduce<Record<string, PLNTariff[]>>((acc, t) => {
    if (!acc[t.golongan]) acc[t.golongan] = [];
    acc[t.golongan].push(t);
    return acc;
  }, {});

  const sections = Object.entries(groups).map(([golongan, items]) => ({
    golongan,
    items,
  }));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, {backgroundColor: colors.card}]}>
          <View style={styles.modalHandle} />
          <View
            style={[
              styles.modalHeader,
              {borderBottomColor: colors.cardBorder},
            ]}>
            <Text style={[styles.modalTitle, {color: colors.text}]}>
              Pilih Golongan Tarif PLN
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {sections.map(({golongan, items}) => {
              const color = GOLONGAN_COLORS[golongan] ?? colors.primary;
              return (
                <View key={golongan} style={styles.group}>
                  <View style={styles.groupHeader}>
                    <View style={[styles.groupDot, {backgroundColor: color}]} />
                    <Text
                      style={[styles.groupLabel, {color: colors.textMuted}]}>
                      Golongan {golongan}
                    </Text>
                  </View>
                  {items.map(t => {
                    const isSelected = t.key === selectedKey;
                    const hasRate = t.tarif > 0;
                    return (
                      <TouchableOpacity
                        key={t.key}
                        style={[
                          styles.tariffOption,
                          {
                            backgroundColor: isSelected
                              ? `${color}15`
                              : colors.background,
                            borderColor: isSelected ? color : colors.cardBorder,
                          },
                        ]}
                        onPress={() => onSelect(t.key)}
                        activeOpacity={0.7}>
                        <View style={styles.tariffOptionLeft}>
                          <View
                            style={[
                              styles.tariffIconBg,
                              {backgroundColor: `${color}15`},
                            ]}>
                            <Icon
                              name="lightning-bolt"
                              size={16}
                              color={color}
                            />
                          </View>
                          <View style={styles.tariffOptionInfo}>
                            <Text
                              style={[
                                styles.tariffOptionDesc,
                                {color: colors.text},
                              ]}>
                              {t.description}
                            </Text>
                            <Text
                              style={[
                                styles.tariffOptionDaya,
                                {color: colors.textMuted},
                              ]}>
                              {t.daya}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.tariffOptionRight}>
                          {hasRate ? (
                            <View>
                              <Text
                                style={[
                                  styles.tariffRate,
                                  {color: isSelected ? color : colors.text},
                                ]}>
                                Rp{t.tarif.toLocaleString('id-ID')}
                              </Text>
                              <Text
                                style={[
                                  styles.tariffRateUnit,
                                  {color: colors.textMuted},
                                ]}>
                                /kWh
                              </Text>
                            </View>
                          ) : (
                            <Text
                              style={[
                                styles.tariffNotSet,
                                {color: colors.textMuted},
                              ]}>
                              Belum diset
                            </Text>
                          )}
                          {isSelected && (
                            <Icon
                              name="check-circle"
                              size={18}
                              color={color}
                              style={{marginLeft: 8}}
                            />
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
            <View style={{height: 32}} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main TariffTab ───────────────────────────────────────────────────────────

export const TariffTab = ({colors}: Props) => {
  const queryClient = useQueryClient();
  const [showPicker, setShowPicker] = useState(false);

  // Get first home
  const {data: homes = []} = useQuery({
    queryKey: ['homes'],
    queryFn: homesApi.list,
    retry: false,
  });
  const homeId = homes[0]?.id;

  const {data: tariffs = [], isLoading: tariffsLoading} = useQuery({
    queryKey: ['pln-tariffs'],
    queryFn: energyApi.getTariffs,
    retry: false,
  });

  const {data: homeTariff, isLoading: homeTariffLoading} = useQuery({
    queryKey: ['home-tariff', homeId],
    queryFn: () => energyApi.getHomeTariff(homeId!),
    enabled: !!homeId,
    retry: false,
  });

  const setMutation = useMutation({
    mutationFn: (key: string) => energyApi.setHomeTariff(homeId!, key),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['home-tariff', homeId]});
      queryClient.invalidateQueries({queryKey: ['energy-cost']});
      queryClient.invalidateQueries({queryKey: ['energy-stats']});
      setShowPicker(false);
    },
    onError: () => Alert.alert('Error', 'Gagal menyimpan pilihan tarif'),
  });

  const removeMutation = useMutation({
    mutationFn: () => energyApi.removeHomeTariff(homeId!),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['home-tariff', homeId]});
      queryClient.invalidateQueries({queryKey: ['energy-cost']});
      queryClient.invalidateQueries({queryKey: ['energy-stats']});
    },
    onError: () => Alert.alert('Error', 'Gagal menghapus pilihan tarif'),
  });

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

  const isLoading = tariffsLoading || homeTariffLoading;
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
      <View style={styles.container}>
        {/* Current Selection Card */}
        <View
          style={[
            styles.currentCard,
            {
              backgroundColor: hasSelection
                ? `${tariffColor}12`
                : `${colors.warning}10`,
              borderColor: hasSelection
                ? `${tariffColor}30`
                : `${colors.warning}30`,
            },
          ]}>
          {hasSelection ? (
            <>
              <View style={styles.currentCardTop}>
                <View
                  style={[
                    styles.currentIconBg,
                    {backgroundColor: `${tariffColor}20`},
                  ]}>
                  <Icon name="lightning-bolt" size={28} color={tariffColor} />
                </View>
                <View style={styles.currentInfo}>
                  <Text style={[styles.currentGolongan, {color: tariffColor}]}>
                    {homeTariff?.tariff?.golongan}
                  </Text>
                  <Text style={[styles.currentDesc, {color: colors.text}]}>
                    {homeTariff?.tariff?.description}
                  </Text>
                  <Text style={[styles.currentDaya, {color: colors.textMuted}]}>
                    {homeTariff?.tariff?.daya}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.rateBox,
                  {
                    backgroundColor: hasRate
                      ? `${tariffColor}15`
                      : `${colors.warning}15`,
                    borderColor: hasRate
                      ? `${tariffColor}25`
                      : `${colors.warning}25`,
                  },
                ]}>
                {hasRate ? (
                  <View style={styles.rateRow}>
                    <Text style={[styles.rateValue, {color: tariffColor}]}>
                      Rp{homeTariff!.costPerKwh.toLocaleString('id-ID')}
                    </Text>
                    <Text style={[styles.rateUnit, {color: colors.textMuted}]}>
                      /kWh
                    </Text>
                  </View>
                ) : (
                  <View style={styles.rateRow}>
                    <Icon
                      name="alert-circle-outline"
                      size={16}
                      color={colors.warning}
                    />
                    <Text style={[styles.rateNotSet, {color: colors.warning}]}>
                      Tarif belum diset oleh admin
                    </Text>
                  </View>
                )}
              </View>
            </>
          ) : (
            <View style={styles.emptySelection}>
              <View
                style={[
                  styles.emptyIconBg,
                  {backgroundColor: `${colors.warning}20`},
                ]}>
                <Icon
                  name="lightning-bolt-outline"
                  size={32}
                  color={colors.warning}
                />
              </View>
              <Text style={[styles.emptyTitle, {color: colors.text}]}>
                Golongan belum dipilih
              </Text>
              <Text
                style={[styles.emptySubtitle, {color: colors.textSecondary}]}>
                Pilih golongan daya listrik PLN untuk menghitung estimasi biaya
                energi
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={[styles.selectBtn, {backgroundColor: colors.primary}]}
          onPress={() => setShowPicker(true)}
          activeOpacity={0.85}>
          <Icon name="format-list-bulleted" size={18} color="#fff" />
          <Text style={styles.selectBtnText}>
            {hasSelection ? 'Ganti Golongan' : 'Pilih Golongan Tarif'}
          </Text>
        </TouchableOpacity>

        {hasSelection && (
          <TouchableOpacity
            style={[
              styles.removeBtn,
              {
                borderColor: colors.error,
                backgroundColor: `${colors.error}08`,
              },
            ]}
            onPress={handleRemove}
            disabled={removeMutation.isPending}
            activeOpacity={0.8}>
            {removeMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.error} />
            ) : (
              <>
                <Icon name="trash-can-outline" size={16} color={colors.error} />
                <Text style={[styles.removeBtnText, {color: colors.error}]}>
                  Hapus Pilihan
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* Info Card */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: `${colors.primary}08`,
              borderColor: `${colors.primary}20`,
            },
          ]}>
          <Icon
            name="information-outline"
            size={16}
            color={colors.primary}
            style={{marginTop: 1}}
          />
          <Text style={[styles.infoText, {color: colors.textSecondary}]}>
            Tarif per kWh ditentukan oleh admin berdasarkan golongan yang
            dipilih. Estimasi biaya dihitung otomatis dari penggunaan energi
            perangkat Anda.
          </Text>
        </View>

        {/* Tariff Reference List */}
        {tariffs.length > 0 && (
          <View>
            <Text style={[styles.refTitle, {color: colors.text}]}>
              Referensi Tarif PLN
            </Text>
            {Object.entries(
              tariffs.reduce<Record<string, PLNTariff[]>>((acc, t) => {
                if (!acc[t.golongan]) acc[t.golongan] = [];
                acc[t.golongan].push(t);
                return acc;
              }, {}),
            )
              .filter(([g]) => g.startsWith('R-'))
              .map(([golongan, items]) => {
                const color = GOLONGAN_COLORS[golongan] ?? colors.primary;
                return (
                  <View
                    key={golongan}
                    style={[
                      styles.refGroup,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.cardBorder,
                      },
                    ]}>
                    <View
                      style={[
                        styles.refGroupHeader,
                        {borderBottomColor: colors.cardBorder},
                      ]}>
                      <View style={[styles.refDot, {backgroundColor: color}]} />
                      <Text
                        style={[styles.refGroupLabel, {color: colors.text}]}>
                        Golongan {golongan}
                      </Text>
                    </View>
                    {items.map((t, idx) => (
                      <View
                        key={t.key}
                        style={[
                          styles.refRow,
                          idx < items.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: colors.cardBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.refDaya,
                            {color: colors.textSecondary},
                          ]}>
                          {t.daya}
                        </Text>
                        {t.tarif > 0 ? (
                          <Text style={[styles.refRate, {color: colors.text}]}>
                            Rp{t.tarif.toLocaleString('id-ID')}/kWh
                          </Text>
                        ) : (
                          <Text
                            style={[
                              styles.refNotSet,
                              {color: colors.textMuted},
                            ]}>
                            Belum diset
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                );
              })}
          </View>
        )}
      </View>

      <TariffPickerModal
        visible={showPicker}
        tariffs={tariffs}
        selectedKey={homeTariff?.selectedTariffKey ?? null}
        colors={colors}
        onSelect={key => setMutation.mutate(key)}
        onClose={() => setShowPicker(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {gap: 12},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },

  // Current card
  currentCard: {borderRadius: 20, borderWidth: 1, padding: 20, gap: 14},
  currentCardTop: {flexDirection: 'row', gap: 14, alignItems: 'flex-start'},
  currentIconBg: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentInfo: {flex: 1, gap: 2},
  currentGolongan: {fontSize: 12, fontWeight: '700', letterSpacing: 0.5},
  currentDesc: {fontSize: 15, fontWeight: '700', lineHeight: 20},
  currentDaya: {fontSize: 12},
  rateBox: {borderRadius: 12, borderWidth: 1, padding: 12},
  rateRow: {flexDirection: 'row', alignItems: 'baseline', gap: 4},
  rateValue: {fontSize: 28, fontWeight: '800'},
  rateUnit: {fontSize: 13},
  rateNotSet: {fontSize: 13, fontWeight: '600'},

  // Empty state
  emptySelection: {alignItems: 'center', gap: 10, paddingVertical: 8},
  emptyIconBg: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {fontSize: 16, fontWeight: '700'},
  emptySubtitle: {fontSize: 13, textAlign: 'center', lineHeight: 18},

  // Buttons
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  selectBtnText: {color: '#fff', fontSize: 15, fontWeight: '700'},
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  removeBtnText: {fontSize: 14, fontWeight: '600'},

  // Info
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoText: {flex: 1, fontSize: 12, lineHeight: 18},

  // Reference
  refTitle: {fontSize: 15, fontWeight: '700', marginBottom: 8, marginTop: 4},
  refGroup: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
  },
  refGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  refDot: {width: 8, height: 8, borderRadius: 4},
  refGroupLabel: {fontSize: 13, fontWeight: '700'},
  refRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  refDaya: {fontSize: 13},
  refRate: {fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums']},
  refNotSet: {fontSize: 12, fontStyle: 'italic'},

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: {fontSize: 17, fontWeight: '700'},
  group: {paddingHorizontal: 16, paddingTop: 16},
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  groupDot: {width: 8, height: 8, borderRadius: 4},
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tariffOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  tariffOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  tariffIconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tariffOptionInfo: {flex: 1},
  tariffOptionDesc: {fontSize: 13, fontWeight: '600'},
  tariffOptionDaya: {fontSize: 11, marginTop: 1},
  tariffOptionRight: {flexDirection: 'row', alignItems: 'center'},
  tariffRate: {fontSize: 14, fontWeight: '700', textAlign: 'right'},
  tariffRateUnit: {fontSize: 10, textAlign: 'right'},
  tariffNotSet: {fontSize: 11, fontStyle: 'italic'},
});

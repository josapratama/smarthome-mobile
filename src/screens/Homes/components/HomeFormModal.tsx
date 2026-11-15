import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

export type HomeFormData = {
  name: string;
  addressText: string;
  city: string;
  postalCode: string;
  latitude: string;
  longitude: string;
};

const EMPTY: HomeFormData = {
  name: '',
  addressText: '',
  city: '',
  postalCode: '',
  latitude: '',
  longitude: '',
};

type Props = {
  visible: boolean;
  title: string;
  initial?: Partial<HomeFormData>;
  isLoading?: boolean;
  colors: AppColors;
  onSubmit: (data: HomeFormData) => void;
  onClose: () => void;
};

type FieldConfig = {
  key: keyof HomeFormData;
  label: string;
  placeholder: string;
  icon: string;
  required?: boolean;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
};

const FIELDS: FieldConfig[] = [
  {
    key: 'name',
    label: 'Nama Home',
    placeholder: 'Contoh: Rumah Utama',
    icon: 'home-outline',
    required: true,
  },
  {
    key: 'addressText',
    label: 'Alamat',
    placeholder: 'Jl. Contoh No. 1',
    icon: 'map-marker-outline',
  },
  {
    key: 'city',
    label: 'Kota',
    placeholder: 'Jakarta',
    icon: 'city-variant-outline',
  },
  {
    key: 'postalCode',
    label: 'Kode Pos',
    placeholder: '12345',
    icon: 'mailbox-outline',
    keyboardType: 'numeric',
  },
  {
    key: 'latitude',
    label: 'Latitude',
    placeholder: '-6.2088',
    icon: 'crosshairs-gps',
    keyboardType: 'decimal-pad',
  },
  {
    key: 'longitude',
    label: 'Longitude',
    placeholder: '106.8456',
    icon: 'crosshairs-gps',
    keyboardType: 'decimal-pad',
  },
];

export const HomeFormModal = ({
  visible,
  title,
  initial,
  isLoading,
  colors,
  onSubmit,
  onClose,
}: Props) => {
  const [form, setForm] = useState<HomeFormData>(EMPTY);
  const [errors, setErrors] = useState<
    Partial<Record<keyof HomeFormData, string>>
  >({});
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (visible) {
      setForm({...EMPTY, ...initial});
      setErrors({});
    }
  }, [visible, initial]);

  const set = (key: keyof HomeFormData, value: string) => {
    setForm(prev => ({...prev, [key]: value}));
    if (errors[key]) setErrors(prev => ({...prev, [key]: undefined}));
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'Nama home wajib diisi';
    if (form.latitude && isNaN(parseFloat(form.latitude)))
      e.latitude = 'Harus berupa angka';
    if (form.longitude && isNaN(parseFloat(form.longitude)))
      e.longitude = 'Harus berupa angka';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit(form);
  };

  const handleGetLocation = async () => {
    setGettingLocation(true);
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Izin Lokasi',
            message:
              'Aplikasi membutuhkan akses lokasi untuk mengisi koordinat home.',
            buttonPositive: 'Izinkan',
            buttonNegative: 'Tolak',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          setGettingLocation(false);
          return;
        }
      }

      const nav = (globalThis as any).navigator;
      if (!nav || !nav.geolocation) {
        setGettingLocation(false);
        return;
      }

      nav.geolocation.getCurrentPosition(
        (pos: {coords: {latitude: number; longitude: number}}) => {
          set('latitude', pos.coords.latitude.toFixed(6));
          set('longitude', pos.coords.longitude.toFixed(6));
          setGettingLocation(false);
        },
        () => setGettingLocation(false),
        {enableHighAccuracy: true, timeout: 10000, maximumAge: 0},
      );
    } catch {
      setGettingLocation(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, {backgroundColor: colors.card}]}>
          <View style={styles.handle} />

          <View style={[styles.header, {borderBottomColor: colors.cardBorder}]}>
            <Text style={[styles.title, {color: colors.text}]}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled">
            {FIELDS.map((field, idx) => (
              <View key={field.key} style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Icon name={field.icon} size={14} color={colors.textMuted} />
                  <Text style={[styles.label, {color: colors.textMuted}]}>
                    {field.label}
                    {field.required && (
                      <Text style={{color: colors.error}}> *</Text>
                    )}
                  </Text>
                </View>

                {/* Latitude: input + tombol GPS */}
                {field.key === 'latitude' ? (
                  <>
                    <View style={styles.gpsRow}>
                      <TextInput
                        style={[
                          styles.input,
                          styles.inputFlex,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: errors.latitude
                              ? colors.error
                              : colors.cardBorder,
                            color: colors.text,
                          },
                        ]}
                        value={form.latitude}
                        onChangeText={v => set('latitude', v)}
                        placeholder="-6.2088"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="decimal-pad"
                      />
                      <TouchableOpacity
                        style={[
                          styles.gpsBtn,
                          {
                            backgroundColor: `${colors.primary}15`,
                            borderColor: colors.primary,
                          },
                        ]}
                        onPress={handleGetLocation}
                        disabled={gettingLocation}>
                        {gettingLocation ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.primary}
                          />
                        ) : (
                          <Icon
                            name="crosshairs-gps"
                            size={20}
                            color={colors.primary}
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.hint, {color: colors.textMuted}]}>
                      Ketuk ikon GPS untuk mengisi otomatis dari lokasi saat ini
                    </Text>
                  </>
                ) : (
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: errors[field.key]
                          ? colors.error
                          : colors.cardBorder,
                        color: colors.text,
                      },
                    ]}
                    value={form[field.key]}
                    onChangeText={v => set(field.key, v)}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={field.keyboardType ?? 'default'}
                    autoFocus={idx === 0}
                    returnKeyType="next"
                  />
                )}

                {errors[field.key] && (
                  <Text style={[styles.error, {color: colors.error}]}>
                    {errors[field.key]}
                  </Text>
                )}
              </View>
            ))}

            <TouchableOpacity
              style={[styles.btn, {backgroundColor: colors.primary}]}
              onPress={handleSubmit}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.btnText}>Simpan</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%'},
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: {fontSize: 17, fontWeight: '700'},
  content: {padding: 20, gap: 14, paddingBottom: 32},
  fieldGroup: {gap: 6},
  labelRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  label: {fontSize: 12, fontWeight: '600'},
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  inputFlex: {flex: 1},
  gpsRow: {flexDirection: 'row', gap: 10, alignItems: 'center'},
  gpsBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {fontSize: 11},
  error: {fontSize: 11, fontWeight: '600'},
  btn: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});

import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { DeviceSummary, SensorReadingSummary } from '@/services/dashboard';

type Props = {
  device: DeviceSummary;
  colors: AppColors;
  onPress: () => void;
};

// ── Sensor chip config ────────────────────────────────────────────────────────

type SensorChip = {
  key: string;
  icon: string;
  label: string;
  value: string;
  color: string;
  alert?: boolean;
};

function reading(
  readings: SensorReadingSummary[],
  metric: string,
): SensorReadingSummary | undefined {
  return readings.find(r => r.metric === metric);
}

function fmt(v: number | null | undefined, decimals = 1): string {
  if (v == null) return '—';
  return v.toFixed(decimals);
}

/**
 * Converts all sensor readings into displayable chips.
 * Returns one chip per known metric found in the readings array.
 */
function getAllSensorChips(device: DeviceSummary): SensorChip[] {
  const r = device.sensorReadings;
  if (!r || r.length === 0) return [];

  const chips: SensorChip[] = [];

  // ── Gas / MQ2 ──────────────────────────────────────────────────────────────
  const gas = reading(r, 'gas_ppm');
  if (gas) {
    const ppm = gas.valueNum ?? 0;
    const danger = ppm > 300;
    chips.push({
      key: 'gas_ppm',
      icon: danger ? 'alert-circle' : 'molecule-co2',
      label: 'Gas',
      value: `${fmt(gas.valueNum, 0)} ppm`,
      color: danger ? '#ef4444' : '#10b981',
      alert: danger,
    });
  }

  // ── Flame / KY-026 ────────────────────────────────────────────────────────
  const flame = reading(r, 'flame');
  if (flame) {
    const detected = (flame.valueNum ?? 0) > 0;
    chips.push({
      key: 'flame',
      icon: detected ? 'fire-alert' : 'fire-off',
      label: 'Api',
      value: detected ? 'Terdeteksi!' : 'Aman',
      color: detected ? '#ef4444' : '#10b981',
      alert: detected,
    });
  }

  // ── Ultrasonic / distance ─────────────────────────────────────────────────
  const dist = reading(r, 'distance_cm');
  if (dist) {
    const cm = dist.valueNum;
    const pct = cm != null ? Math.min(100, Math.max(0, 100 - cm)) : null;
    const full = (pct ?? 0) >= 80;
    chips.push({
      key: 'distance_cm',
      icon: full ? 'delete-alert' : 'ruler',
      label: 'Jarak',
      value: cm != null ? `${fmt(cm, 0)} cm` : '—',
      color: full ? '#f59e0b' : '#3b82f6',
      alert: full,
    });
  }

  // ── Temperature ───────────────────────────────────────────────────────────
  const temp = reading(r, 'temperature');
  if (temp) {
    const hot = (temp.valueNum ?? 0) > 40;
    chips.push({
      key: 'temperature',
      icon: 'thermometer',
      label: 'Suhu',
      value: `${fmt(temp.valueNum)}°C`,
      color: hot ? '#f97316' : '#3b82f6',
      alert: hot,
    });
  }

  // ── Humidity ──────────────────────────────────────────────────────────────
  const hum = reading(r, 'humidity');
  if (hum) {
    chips.push({
      key: 'humidity',
      icon: 'water-percent',
      label: 'Kelembaban',
      value: `${fmt(hum.valueNum, 0)}%`,
      color: '#06b6d4',
    });
  }

  // ── PZEM / Power ──────────────────────────────────────────────────────────
  const power = reading(r, 'power');
  if (power) {
    const high = (power.valueNum ?? 0) > 2000;
    chips.push({
      key: 'power',
      icon: 'lightning-bolt',
      label: 'Daya',
      value: `${fmt(power.valueNum, 0)} W`,
      color: high ? '#ef4444' : '#f97316',
      alert: high,
    });
  }

  const voltage = reading(r, 'voltage');
  if (voltage) {
    chips.push({
      key: 'voltage',
      icon: 'sine-wave',
      label: 'Tegangan',
      value: `${fmt(voltage.valueNum, 1)} V`,
      color: '#8b5cf6',
    });
  }

  const current = reading(r, 'current');
  if (current) {
    chips.push({
      key: 'current',
      icon: 'current-ac',
      label: 'Arus',
      value: `${fmt(current.valueNum, 2)} A`,
      color: '#ec4899',
    });
  }

  const energy = reading(r, 'energy_kwh');
  if (energy) {
    chips.push({
      key: 'energy_kwh',
      icon: 'meter-electric',
      label: 'Energi',
      value: `${fmt(energy.valueNum, 2)} kWh`,
      color: '#f59e0b',
    });
  }

  // ── Fallback: render any unknown metric ───────────────────────────────────
  const knownMetrics = new Set([
    'gas_ppm',
    'flame',
    'distance_cm',
    'temperature',
    'humidity',
    'power',
    'voltage',
    'current',
    'energy_kwh',
  ]);
  r.forEach(s => {
    if (!knownMetrics.has(s.metric)) {
      chips.push({
        key: s.metric,
        icon: 'chip',
        label: s.metric.replace(/_/g, ' '),
        value:
          s.valueNum != null
            ? `${fmt(s.valueNum)} ${s.unit ?? ''}`.trim()
            : '—',
        color: '#64748b',
      });
    }
  });

  return chips;
}

// ── Component ─────────────────────────────────────────────────────────────────

export const DeviceSensorBadge = ({ device, colors, onPress }: Props) => {
  const isOffline = !device.status;
  const chips = getAllSensorChips(device);
  const hasAlert = chips.some(c => c.alert);

  // For relay/actuator devices with no sensor readings, show a simple row
  if (chips.length === 0) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={[
          styles.simpleRow,
          {
            backgroundColor: isOffline
              ? `${colors.cardBorder}50`
              : `${colors.primary}10`,
            borderColor: isOffline ? colors.cardBorder : `${colors.primary}25`,
          },
        ]}
      >
        <View
          style={[
            styles.simpleIcon,
            { backgroundColor: `${colors.primary}20` },
          ]}
        >
          <Icon name="devices" size={14} color={colors.primary} />
        </View>
        <Text
          style={[
            styles.simpleName,
            { color: isOffline ? colors.textMuted : colors.text },
          ]}
          numberOfLines={1}
        >
          {device.deviceName}
        </Text>
        <View
          style={[
            styles.statusPill,
            { backgroundColor: isOffline ? colors.textMuted : '#10b981' },
          ]}
        >
          <Text style={styles.statusPillText}>
            {isOffline ? 'Offline' : 'Online'}
          </Text>
        </View>
        <Icon name="chevron-right" size={14} color={colors.textMuted} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: isOffline
            ? `${colors.cardBorder}30`
            : colors.background,
          borderColor: isOffline
            ? colors.cardBorder
            : hasAlert
            ? '#ef444430'
            : colors.cardBorder,
        },
      ]}
    >
      {/* Device header row */}
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.headerDot,
            { backgroundColor: isOffline ? colors.textMuted : '#10b981' },
          ]}
        />
        <Text
          style={[
            styles.cardName,
            { color: isOffline ? colors.textMuted : colors.text },
          ]}
          numberOfLines={1}
        >
          {device.deviceName}
        </Text>
        {hasAlert && !isOffline && (
          <View style={styles.alertBadge}>
            <Icon name="alert" size={10} color="#fff" />
          </View>
        )}
        <Icon name="chevron-right" size={14} color={colors.textMuted} />
      </View>

      {/* Sensor chips grid */}
      {!isOffline && (
        <View style={styles.chipsGrid}>
          {chips.map(chip => (
            <View
              key={chip.key}
              style={[
                styles.chip,
                {
                  backgroundColor: `${chip.color}15`,
                  borderColor: `${chip.color}30`,
                },
              ]}
            >
              <Icon name={chip.icon} size={13} color={chip.color} />
              <View style={styles.chipText}>
                <Text style={[styles.chipLabel, { color: colors.textMuted }]}>
                  {chip.label}
                </Text>
                <Text style={[styles.chipValue, { color: chip.color }]}>
                  {chip.value}
                </Text>
              </View>
              {chip.alert && <View style={styles.chipAlertDot} />}
            </View>
          ))}
        </View>
      )}

      {isOffline && (
        <Text style={[styles.offlineText, { color: colors.textMuted }]}>
          Perangkat offline · data terakhir tidak tersedia
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Simple row (no sensors)
  simpleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  simpleIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simpleName: { flex: 1, fontSize: 12, fontWeight: '600' },
  statusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusPillText: { fontSize: 10, fontWeight: '700', color: '#fff' },

  // Sensor card
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  headerDot: { width: 7, height: 7, borderRadius: 4 },
  cardName: { flex: 1, fontSize: 12, fontWeight: '700' },
  alertBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Chips grid — 2 columns
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    // ~2 columns with gap
    minWidth: '45%',
    flex: 1,
  },
  chipText: { flex: 1 },
  chipLabel: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  chipValue: { fontSize: 12, fontWeight: '700', marginTop: 1 },
  chipAlertDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },

  offlineText: {
    fontSize: 11,
    paddingHorizontal: 10,
    paddingBottom: 8,
    fontStyle: 'italic',
  },
});

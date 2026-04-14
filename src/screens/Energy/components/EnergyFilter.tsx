import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppColors } from '@/theme';
import { EnergyPeriod, EnergyFilter, ENERGY_PERIODS } from '../energy.types';
import { DeviceEnergy } from '@/services/energy';

type Props = {
  filter: EnergyFilter;
  devices: DeviceEnergy[];
  onFilterChange: (filter: EnergyFilter) => void;
};

export const EnergyFilterComponent = ({
  filter,
  devices,
  onFilterChange,
}: Props) => {
  const colors = useAppColors();
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const energyDevices = devices.filter(d => d.deviceType === 'ENERGY_MONITOR');

  const handlePeriodChange = (period: EnergyPeriod) => {
    if (period === 'date') {
      setShowPeriodModal(false);
      setShowDatePicker(true);
    } else {
      onFilterChange({ ...filter, period, selectedDate: undefined });
      setShowPeriodModal(false);
    }
  };

  const handleDateConfirm = (date: Date) => {
    onFilterChange({ ...filter, period: 'date', selectedDate: date });
    setShowDatePicker(false);
  };

  const toggleDevice = (deviceId: number) => {
    const newDeviceIds = filter.deviceIds.includes(deviceId)
      ? filter.deviceIds.filter(id => id !== deviceId)
      : [...filter.deviceIds, deviceId];
    onFilterChange({ ...filter, deviceIds: newDeviceIds });
  };

  const selectAllDevices = () => {
    onFilterChange({ ...filter, deviceIds: [] });
  };

  const getPeriodLabel = () => {
    if (filter.period === 'date' && filter.selectedDate) {
      return filter.selectedDate.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
    return (
      ENERGY_PERIODS.find(p => p.key === filter.period)?.label || 'Periode'
    );
  };

  const getDeviceLabel = () => {
    if (filter.deviceIds.length === 0) return 'Semua Perangkat';
    if (filter.deviceIds.length === 1) {
      const device = energyDevices.find(
        d => d.deviceId === filter.deviceIds[0],
      );
      return device?.deviceName || '1 Perangkat';
    }
    return `${filter.deviceIds.length} Perangkat`;
  };

  return (
    <View style={styles.container}>
      {/* Period Filter */}
      <TouchableOpacity
        style={[styles.filterButton, { backgroundColor: colors.card }]}
        onPress={() => setShowPeriodModal(true)}
      >
        <MaterialCommunityIcons
          name="calendar-range"
          size={20}
          color={colors.primary}
        />
        <Text style={[styles.filterText, { color: colors.text }]}>
          {getPeriodLabel()}
        </Text>
        <MaterialCommunityIcons
          name="chevron-down"
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {/* Device Filter */}
      <TouchableOpacity
        style={[styles.filterButton, { backgroundColor: colors.card }]}
        onPress={() => setShowDeviceModal(true)}
      >
        <MaterialCommunityIcons
          name="devices"
          size={20}
          color={colors.primary}
        />
        <Text style={[styles.filterText, { color: colors.text }]}>
          {getDeviceLabel()}
        </Text>
        <MaterialCommunityIcons
          name="chevron-down"
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {/* Period Modal */}
      <Modal
        visible={showPeriodModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPeriodModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPeriodModal(false)}
        >
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Pilih Periode
            </Text>
            {ENERGY_PERIODS.map(period => (
              <TouchableOpacity
                key={period.key}
                style={[
                  styles.modalItem,
                  filter.period === period.key && {
                    backgroundColor: colors.primary + '20',
                  },
                ]}
                onPress={() => handlePeriodChange(period.key)}
              >
                <Text
                  style={[
                    styles.modalItemText,
                    {
                      color:
                        filter.period === period.key
                          ? colors.primary
                          : colors.text,
                    },
                  ]}
                >
                  {period.label}
                </Text>
                {filter.period === period.key && (
                  <MaterialCommunityIcons
                    name="check"
                    size={20}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Device Modal */}
      <Modal
        visible={showDeviceModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeviceModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDeviceModal(false)}
        >
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Pilih Perangkat
            </Text>
            <ScrollView style={styles.modalScroll}>
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  filter.deviceIds.length === 0 && {
                    backgroundColor: colors.primary + '20',
                  },
                ]}
                onPress={selectAllDevices}
              >
                <Text
                  style={[
                    styles.modalItemText,
                    {
                      color:
                        filter.deviceIds.length === 0
                          ? colors.primary
                          : colors.text,
                    },
                  ]}
                >
                  Semua Perangkat
                </Text>
                {filter.deviceIds.length === 0 && (
                  <MaterialCommunityIcons
                    name="check"
                    size={20}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>

              {energyDevices.map(device => {
                const isSelected = filter.deviceIds.includes(device.deviceId);
                return (
                  <TouchableOpacity
                    key={device.deviceId}
                    style={[
                      styles.modalItem,
                      isSelected && { backgroundColor: colors.primary + '20' },
                    ]}
                    onPress={() => toggleDevice(device.deviceId)}
                  >
                    <View style={styles.deviceInfo}>
                      <Text
                        style={[
                          styles.modalItemText,
                          { color: isSelected ? colors.primary : colors.text },
                        ]}
                      >
                        {device.deviceName}
                      </Text>
                      <Text
                        style={[
                          styles.deviceSubtext,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {device.currentPower
                          ? `${device.currentPower.toFixed(1)} W`
                          : 'Offline'}
                      </Text>
                    </View>
                    {isSelected && (
                      <MaterialCommunityIcons
                        name="check"
                        size={20}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Date Picker */}
      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={filter.selectedDate || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (event.type === 'set' && selectedDate) {
              handleDateConfirm(selectedDate);
            }
          }}
        />
      )}

      {showDatePicker && Platform.OS === 'ios' && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.datePickerModalOverlay}>
            <View
              style={[
                styles.datePickerModal,
                { backgroundColor: colors.background },
              ]}
            >
              <View style={styles.datePickerHeader}>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={styles.datePickerButton}
                >
                  <Text
                    style={[styles.datePickerTitle, { color: colors.primary }]}
                  >
                    Batal
                  </Text>
                </TouchableOpacity>
                <Text style={[styles.datePickerTitle, { color: colors.text }]}>
                  Pilih Tanggal
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    handleDateConfirm(filter.selectedDate || new Date());
                    setShowDatePicker(false);
                  }}
                  style={styles.datePickerButton}
                >
                  <Text
                    style={[styles.datePickerTitle, { color: colors.primary }]}
                  >
                    Pilih
                  </Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={filter.selectedDate || new Date()}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) => {
                  if (selectedDate) {
                    onFilterChange({ ...filter, selectedDate });
                  }
                }}
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  filterText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '70%',
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  modalItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  datePickerModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  datePickerModal: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 20,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  datePickerButton: {
    minWidth: 60,
  },
  datePickerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
});

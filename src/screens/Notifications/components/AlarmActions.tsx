import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Alarm} from '@/services/alarms';

type Props = {
  status: Alarm['status'];
  isAcking: boolean;
  isResolving: boolean;
  onAcknowledge: () => void;
  onResolve: () => void;
};

export const AlarmActions = ({
  status,
  isAcking,
  isResolving,
  onAcknowledge,
  onResolve,
}: Props) => {
  if (status === 'RESOLVED') return null;

  return (
    <View style={styles.container}>
      {status === 'OPEN' && (
        <TouchableOpacity
          style={[styles.btn, {backgroundColor: '#f59e0b', flex: 1}]}
          onPress={onAcknowledge}
          disabled={isAcking}>
          <Icon name="check" size={18} color="#fff" />
          <Text style={styles.btnText}>Akui</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={[styles.btn, {backgroundColor: '#10b981', flex: 1}]}
        onPress={onResolve}
        disabled={isResolving}>
        <Icon name="check-all" size={18} color="#fff" />
        <Text style={styles.btnText}>Selesaikan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  btnText: {color: '#fff', fontSize: 14, fontWeight: '700'},
});

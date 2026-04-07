import React, {useState} from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {EnergySettingsSheet} from './EnergySettingsSheet';

export const EnergyMenuButton = () => {
  const colors = useAppColors();
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.btn}
        onPress={() => setOpen(true)}
        hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
        <Icon name="dots-vertical" size={22} color={colors.text} />
      </TouchableOpacity>

      <EnergySettingsSheet
        visible={open}
        colors={colors}
        onClose={() => setOpen(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  btn: {paddingHorizontal: 12, paddingVertical: 8, marginRight: 4},
});

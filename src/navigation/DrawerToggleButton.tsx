import React from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, DrawerActions} from '@react-navigation/native';
import {useAppColors} from '@/theme';

export const DrawerToggleButton = () => {
  const navigation = useNavigation();
  const colors = useAppColors();

  return (
    <TouchableOpacity
      style={styles.btn}
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}>
      <Icon name="menu" size={24} color={colors.text} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {paddingLeft: 16, paddingRight: 12, paddingVertical: 8},
});

import React from 'react';
import {TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';

type Props = {onPress: () => void};

export const RefreshButton = ({onPress}: Props) => {
  const colors = useAppColors();
  return (
    <TouchableOpacity
      style={{paddingHorizontal: 16, paddingVertical: 8}}
      onPress={onPress}
      hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
      <Icon name="refresh" size={22} color={colors.text} />
    </TouchableOpacity>
  );
};

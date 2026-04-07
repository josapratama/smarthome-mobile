import React from 'react';
import {View, Text, StyleSheet, Dimensions} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {OnboardingItem} from '../onboarding.data';

const {width} = Dimensions.get('window');

type Props = {
  item: OnboardingItem;
  isDark: boolean;
};

export const OnboardingSlide = ({item, isDark}: Props) => (
  <View style={[styles.slide, {width}]}>
    <View
      style={[
        styles.iconContainer,
        {backgroundColor: isDark ? '#1f2937' : '#eff6ff'},
      ]}>
      <Icon name={item.icon} size={120} color="#3b82f6" />
    </View>
    <Text style={[styles.title, {color: isDark ? '#f9fafb' : '#111827'}]}>
      {item.title}
    </Text>
    <Text style={[styles.description, {color: isDark ? '#9ca3af' : '#6b7280'}]}>
      {item.description}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {fontSize: 16, textAlign: 'center', lineHeight: 24},
});

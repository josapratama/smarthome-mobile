import React from 'react';
import {ScrollView, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {FAQCategory, FAQCategoryCount} from '@/services/faq';
import {getCategoryConfig} from '../faq.types';

type Props = {
  categories: FAQCategoryCount[];
  activeCategory: FAQCategory | 'ALL';
  colors: AppColors;
  onSelect: (cat: FAQCategory | 'ALL') => void;
};

export const FAQCategoryChips = ({
  categories,
  activeCategory,
  colors,
  onSelect,
}: Props) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.content}>
    {/* "Semua" chip */}
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor:
            activeCategory === 'ALL' ? colors.primary : colors.chip,
          borderColor:
            activeCategory === 'ALL' ? colors.primary : colors.chipBorder,
        },
      ]}
      onPress={() => onSelect('ALL')}>
      <Text
        style={[
          styles.chipText,
          {color: activeCategory === 'ALL' ? '#fff' : colors.textSecondary},
        ]}>
        Semua
      </Text>
    </TouchableOpacity>

    {categories.map(cat => {
      const cfg = getCategoryConfig(cat.category);
      const active = activeCategory === cat.category;
      return (
        <TouchableOpacity
          key={cat.category}
          style={[
            styles.chip,
            {
              backgroundColor: active ? cfg.color : colors.chip,
              borderColor: active ? cfg.color : colors.chipBorder,
            },
          ]}
          onPress={() => onSelect(cat.category)}>
          <Icon name={cfg.icon} size={13} color={active ? '#fff' : cfg.color} />
          <Text
            style={[
              styles.chipText,
              {color: active ? '#fff' : colors.textSecondary},
            ]}>
            {cfg.label} ({cat.count})
          </Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  content: {paddingHorizontal: 16, paddingVertical: 8, gap: 8},
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {fontSize: 12, fontWeight: '600'},
});

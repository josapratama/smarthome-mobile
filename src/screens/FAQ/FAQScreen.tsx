import React, {useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useFAQData} from './hooks/useFAQData';
import {FAQSearchBar} from './components/FAQSearchBar';
import {FAQCategoryChips} from './components/FAQCategoryChips';
import {FAQItem} from './components/FAQItem';

export const FAQScreen = () => {
  const colors = useAppColors();
  const {
    search,
    setSearch,
    activeCategory,
    setActiveCategory,
    expandedId,
    toggleExpand,
    faqs,
    categories,
    isLoading,
    markFeedback,
    voted,
  } = useFAQData();

  // useCallback agar FlatList tidak anggap header berubah tiap render
  const ListHeader = useCallback(
    () => (
      <>
        <FAQSearchBar value={search} colors={colors} onChange={setSearch} />
        <FAQCategoryChips
          categories={categories}
          activeCategory={activeCategory}
          colors={colors}
          onSelect={setActiveCategory}
        />
      </>
    ),
    [search, activeCategory, categories, colors, setSearch, setActiveCategory],
  );

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <FlatList
        data={isLoading ? [] : faqs}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({item}) => (
          <FAQItem
            faq={item}
            expanded={expandedId === item.id}
            voted={voted[item.id]}
            colors={colors}
            onToggle={() => toggleExpand(item.id)}
            onFeedback={helpful => markFeedback({id: item.id, helpful})}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Icon
                name="help-circle-outline"
                size={64}
                color={colors.textMuted}
              />
              <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
                Tidak ada FAQ ditemukan
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  list: {padding: 16, gap: 10},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
});

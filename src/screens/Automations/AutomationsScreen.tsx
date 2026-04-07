import React, {useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {automationsApi, AIRule, RuleType} from '@/services/automations';
import {RuleCard} from './components/RuleCard';
import {TYPE_CONFIG} from './automations.utils';

const FILTERS: {label: string; value: RuleType | 'all'}[] = [
  {label: 'Semua', value: 'all'},
  {label: 'Otomasi', value: 'automation'},
  {label: 'Peringatan', value: 'alert'},
  {label: 'Optimasi', value: 'optimization'},
];

export const AutomationsScreen = () => {
  const colors = useAppColors();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<RuleType | 'all'>('all');

  const {
    data: rules = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['ai-rules', filter],
    queryFn: () => automationsApi.list(filter),
    retry: false,
  });

  const toggleMutation = useMutation({
    mutationFn: ({id, isActive}: {id: number; isActive: boolean}) =>
      automationsApi.toggle(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({queryKey: ['ai-rules']}),
    onError: () => Alert.alert('Error', 'Gagal mengubah status'),
  });

  const deleteMutation = useMutation({
    mutationFn: automationsApi.delete,
    onSuccess: () => queryClient.invalidateQueries({queryKey: ['ai-rules']}),
    onError: () => Alert.alert('Error', 'Gagal menghapus aturan'),
  });

  const handleDelete = (rule: AIRule) => {
    Alert.alert('Hapus Aturan', `Hapus "${rule.name}"?`, [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => deleteMutation.mutate(rule.id),
      },
    ]);
  };

  const activeCount = rules.filter(r => r.isActive).length;

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {/* Filter chips */}
      <View style={[styles.filterBar, {borderBottomColor: colors.cardBorder}]}>
        {FILTERS.map(f => {
          const active = filter === f.value;
          const color =
            f.value !== 'all'
              ? TYPE_CONFIG[f.value as RuleType].color
              : colors.primary;
          return (
            <TouchableOpacity
              key={f.value}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? color : colors.chip,
                  borderColor: active ? color : colors.chipBorder,
                },
              ]}
              onPress={() => setFilter(f.value)}>
              <Text
                style={[
                  styles.chipText,
                  {color: active ? '#fff' : colors.textSecondary},
                ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Stats */}
      {rules.length > 0 && (
        <View style={[styles.statsRow, {borderBottomColor: colors.cardBorder}]}>
          <Text style={[styles.statsText, {color: colors.textSecondary}]}>
            {rules.length} aturan ·{' '}
            <Text style={{color: '#10b981', fontWeight: '700'}}>
              {activeCount} aktif
            </Text>
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={rules}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => (
            <RuleCard
              rule={item}
              colors={colors}
              onToggle={isActive =>
                toggleMutation.mutate({id: item.id, isActive})
              }
              onDelete={() => handleDelete(item)}
              isToggling={toggleMutation.isPending}
            />
          )}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="robot-outline" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, {color: colors.text}]}>
                Belum ada aturan AI
              </Text>
              <Text style={[styles.emptyDesc, {color: colors.textSecondary}]}>
                Aturan AI dibuat otomatis oleh sistem berdasarkan pola
                penggunaan perangkat
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {fontSize: 12, fontWeight: '600'},
  statsRow: {paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1},
  statsText: {fontSize: 13},
  list: {padding: 16},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyTitle: {fontSize: 16, fontWeight: '700'},
  emptyDesc: {fontSize: 13, textAlign: 'center', lineHeight: 20},
});

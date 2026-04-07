import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, Switch, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AIRule} from '@/services/automations';
import {
  TYPE_CONFIG,
  TRIGGER_LABELS,
  ACTION_LABELS,
  formatLastRun,
} from '../automations.utils';

type Props = {
  rule: AIRule;
  colors: AppColors;
  onToggle: (isActive: boolean) => void;
  onDelete: () => void;
  isToggling?: boolean;
};

export const RuleCard = ({
  rule,
  colors,
  onToggle,
  onDelete,
  isToggling,
}: Props) => {
  const typeCfg = TYPE_CONFIG[rule.type];
  const trigger = TRIGGER_LABELS[rule.conditions.trigger];
  const action = ACTION_LABELS[rule.actions.actionType];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          borderLeftColor: typeCfg.color,
        },
      ]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.typeTag, {backgroundColor: `${typeCfg.color}15`}]}>
          <Icon name={typeCfg.icon} size={12} color={typeCfg.color} />
          <Text style={[styles.typeText, {color: typeCfg.color}]}>
            {typeCfg.label}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {rule.executionCount > 0 && (
            <Text style={[styles.execCount, {color: colors.textMuted}]}>
              {rule.executionCount}x
            </Text>
          )}
          <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
            <Icon name="delete-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Name & description */}
      <Text style={[styles.name, {color: colors.text}]}>{rule.name}</Text>
      {rule.description && (
        <Text
          style={[styles.desc, {color: colors.textSecondary}]}
          numberOfLines={2}>
          {rule.description}
        </Text>
      )}

      {/* Trigger → Action */}
      <View style={styles.flow}>
        <View
          style={[styles.flowItem, {backgroundColor: `${colors.primary}10`}]}>
          <Icon name={trigger.icon} size={14} color={colors.primary} />
          <Text style={[styles.flowText, {color: colors.primary}]}>
            {trigger.label}
          </Text>
        </View>
        <Icon name="arrow-right" size={14} color={colors.textMuted} />
        <View
          style={[styles.flowItem, {backgroundColor: `${typeCfg.color}10`}]}>
          <Icon name={action.icon} size={14} color={typeCfg.color} />
          <Text style={[styles.flowText, {color: typeCfg.color}]}>
            {action.label}
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={[styles.footer, {borderTopColor: colors.cardBorder}]}>
        <Text style={[styles.lastRun, {color: colors.textMuted}]}>
          Terakhir: {formatLastRun(rule.lastExecutedAt)}
        </Text>
        <View style={styles.toggleRow}>
          <Text
            style={[
              styles.toggleLabel,
              {color: rule.isActive ? '#10b981' : colors.textMuted},
            ]}>
            {rule.isActive ? 'Aktif' : 'Nonaktif'}
          </Text>
          <Switch
            value={rule.isActive}
            onValueChange={onToggle}
            disabled={isToggling}
            trackColor={{false: colors.cardBorder, true: '#10b98180'}}
            thumbColor={rule.isActive ? '#10b981' : colors.textMuted}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 12,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {fontSize: 11, fontWeight: '700'},
  headerRight: {flexDirection: 'row', alignItems: 'center', gap: 8},
  execCount: {fontSize: 11},
  deleteBtn: {padding: 4},
  name: {fontSize: 15, fontWeight: '700'},
  desc: {fontSize: 13, lineHeight: 18},
  flow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  flowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  flowText: {fontSize: 11, fontWeight: '600'},
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  lastRun: {fontSize: 11},
  toggleRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  toggleLabel: {fontSize: 12, fontWeight: '600'},
});

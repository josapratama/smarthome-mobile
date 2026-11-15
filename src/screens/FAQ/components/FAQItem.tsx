import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {FAQ} from '@/services/faq';
import {HtmlText} from '@/components/HtmlText';
import {getCategoryConfig} from '../faq.types';

type Props = {
  faq: FAQ;
  expanded: boolean;
  voted?: 'helpful' | 'not_helpful';
  colors: AppColors;
  onToggle: () => void;
  onFeedback: (helpful: boolean) => void;
};

export const FAQItem = ({
  faq,
  expanded,
  voted,
  colors,
  onToggle,
  onFeedback,
}: Props) => {
  const cfg = getCategoryConfig(faq.category);
  const isHtml = /<[a-z][\s\S]*>/i.test(faq.answer);

  return (
    <View
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}>
      {/* Question */}
      <TouchableOpacity
        style={styles.header}
        onPress={onToggle}
        activeOpacity={0.7}>
        <View
          style={[styles.categoryIcon, {backgroundColor: `${cfg.color}20`}]}>
          <Icon name={cfg.icon} size={14} color={cfg.color} />
        </View>
        <Text
          style={[styles.question, {color: colors.text}]}
          numberOfLines={expanded ? undefined : 2}>
          {faq.question}
        </Text>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textMuted}
        />
      </TouchableOpacity>

      {/* Answer */}
      {expanded && (
        <View style={styles.body}>
          <View
            style={[styles.divider, {backgroundColor: colors.cardBorder}]}
          />

          {isHtml ? (
            <HtmlText html={faq.answer} colors={colors} />
          ) : (
            <Text style={[styles.answer, {color: colors.textSecondary}]}>
              {faq.answer}
            </Text>
          )}

          {/* Feedback */}
          <View style={styles.feedbackRow}>
            {voted ? (
              <View style={styles.votedWrap}>
                <Icon
                  name={voted === 'helpful' ? 'thumb-up' : 'thumb-down'}
                  size={14}
                  color={voted === 'helpful' ? '#10b981' : '#ef4444'}
                />
                <Text style={[styles.votedText, {color: colors.textMuted}]}>
                  {voted === 'helpful'
                    ? 'Kamu menilai ini membantu'
                    : 'Kamu menilai ini tidak membantu'}
                </Text>
              </View>
            ) : (
              <>
                <Text style={[styles.feedbackLabel, {color: colors.textMuted}]}>
                  Apakah ini membantu?
                </Text>
                <TouchableOpacity
                  style={[styles.feedbackBtn, {backgroundColor: '#10b98115'}]}
                  onPress={() => onFeedback(true)}>
                  <Icon name="thumb-up-outline" size={14} color="#10b981" />
                  <Text style={[styles.feedbackBtnText, {color: '#10b981'}]}>
                    Ya ({faq.helpfulCount})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.feedbackBtn, {backgroundColor: '#ef444415'}]}
                  onPress={() => onFeedback(false)}>
                  <Icon name="thumb-down-outline" size={14} color="#ef4444" />
                  <Text style={[styles.feedbackBtnText, {color: '#ef4444'}]}>
                    Tidak ({faq.notHelpfulCount})
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {borderRadius: 14, borderWidth: 1, overflow: 'hidden'},
  header: {flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14},
  categoryIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  question: {flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 20},
  body: {paddingHorizontal: 14, paddingBottom: 14},
  divider: {height: 1, marginBottom: 12},
  answer: {fontSize: 14, lineHeight: 22},
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  feedbackLabel: {flex: 1, fontSize: 12},
  feedbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  feedbackBtnText: {fontSize: 12, fontWeight: '600'},
  votedWrap: {flexDirection: 'row', alignItems: 'center', gap: 6},
  votedText: {fontSize: 12, fontStyle: 'italic'},
});

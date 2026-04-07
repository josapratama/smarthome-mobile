/**
 * Lightweight HTML renderer for simple content (p, h4, strong, ul, ol, li).
 * Zero dependencies — uses only React Native Text/View.
 */
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {AppColors} from '@/theme';

type Props = {html: string; colors: AppColors};

type InlineNode = {bold: boolean; text: string};
type ParagraphBlock = {type: 'p' | 'h4'; content: InlineNode[]};
type ListBlock = {type: 'ul' | 'ol'; items: InlineNode[][]};
type Block = ParagraphBlock | ListBlock;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

function parseInline(raw: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const cleaned = raw.replace(/<(?!\/?(strong))[^>]+>/gi, '');
  const parts = cleaned.split(/(<strong>.*?<\/strong>)/gi);
  for (const part of parts) {
    const match = part.match(/^<strong>(.*?)<\/strong>$/i);
    if (match) {
      nodes.push({bold: true, text: decodeEntities(match[1])});
    } else if (part) {
      nodes.push({bold: false, text: decodeEntities(part)});
    }
  }
  return nodes;
}

function parseBlocks(html: string): Block[] {
  const blocks: Block[] = [];
  const src = html.replace(/\r?\n/g, '');
  const tagRe = /<(p|h4|ul|ol)(?: [^>]*)?>([^]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(src)) !== null) {
    const tag = match[1].toLowerCase() as 'p' | 'h4' | 'ul' | 'ol';
    const inner = match[2];

    if (tag === 'ul' || tag === 'ol') {
      const liRe = /<li[^>]*>([^]*?)<\/li>/gi;
      const items: InlineNode[][] = [];
      let li: RegExpExecArray | null;
      while ((li = liRe.exec(inner)) !== null) {
        items.push(parseInline(li[1]));
      }
      if (items.length) blocks.push({type: tag, items});
    } else {
      const content = parseInline(inner);
      if (content.some(n => n.text.trim())) {
        blocks.push({type: tag, content});
      }
    }
  }
  return blocks;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const InlineContent = ({
  nodes,
  colors,
}: {
  nodes: InlineNode[];
  colors: AppColors;
}) => (
  <>
    {nodes.map((node, i) =>
      node.bold ? (
        <Text key={i} style={[s.bold, {color: colors.text}]}>
          {node.text}
        </Text>
      ) : (
        <Text key={i}>{node.text}</Text>
      ),
    )}
  </>
);

// ─── Main component ───────────────────────────────────────────────────────────

export const HtmlText = ({html, colors}: Props) => {
  const blocks = parseBlocks(html);

  if (!blocks.length) {
    const plain = html
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return <Text style={[s.p, {color: colors.textSecondary}]}>{plain}</Text>;
  }

  return (
    <View style={s.container}>
      {blocks.map((block, i) => {
        if (block.type === 'h4') {
          return (
            <Text key={i} style={[s.h4, {color: colors.text}]}>
              {block.content.map(n => n.text).join('')}
            </Text>
          );
        }

        if (block.type === 'p') {
          return (
            <Text key={i} style={[s.p, {color: colors.textSecondary}]}>
              <InlineContent nodes={block.content} colors={colors} />
            </Text>
          );
        }

        // ul / ol — block.type is narrowed to 'ul' | 'ol' here
        const lb = block as ListBlock;
        return (
          <View key={i} style={s.list}>
            {lb.items.map((item: InlineNode[], j: number) => (
              <View key={j} style={s.listItem}>
                <Text style={[s.bullet, {color: colors.textMuted}]}>
                  {lb.type === 'ol' ? `${j + 1}.` : '•'}
                </Text>
                <Text style={[s.p, {color: colors.textSecondary, flex: 1}]}>
                  <InlineContent nodes={item} colors={colors} />
                </Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
};

const s = StyleSheet.create({
  container: {gap: 4},
  p: {fontSize: 14, lineHeight: 22},
  h4: {fontSize: 14, fontWeight: '700', marginTop: 8, marginBottom: 2},
  bold: {fontWeight: '700'},
  list: {gap: 4, marginBottom: 4},
  listItem: {flexDirection: 'row', gap: 8, alignItems: 'flex-start'},
  bullet: {fontSize: 14, lineHeight: 22, width: 16},
});

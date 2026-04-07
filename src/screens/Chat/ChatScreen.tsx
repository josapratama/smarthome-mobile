import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {useMutation} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {chatApi, ChatMessage} from '@/services/chat';

const SUGGESTIONS = [
  'Bagaimana cara menambah perangkat?',
  'Cara membuat otomasi?',
  'Apa itu sensor node?',
  'Cara mengatur jadwal lampu?',
];

export const ChatScreen = () => {
  const colors = useAppColors();
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [conversationId, setConversationId] = useState<number | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const flatListRef = useRef<FlatList>(null);

  const scrollToBottom = () =>
    setTimeout(() => flatListRef.current?.scrollToEnd({animated: true}), 100);

  const sendMutation = useMutation({
    mutationFn: (text: string) =>
      chatApi.sendMessage({message: text, conversationId, sessionId}),
    onSuccess: (data, _text) => {
      setSessionId(data?.sessionId);
      setConversationId(data?.conversationId);
      // Append assistant reply — don't replace all messages to preserve local state
      const reply = data?.reply ?? data?.message ?? '';
      if (reply) {
        setMessages(prev => [...prev, {role: 'assistant', content: reply}]);
        scrollToBottom();
      }
    },
    onError: () => {
      // Remove the optimistic user message on failure
      setMessages(prev => prev.slice(0, -1));
    },
  });

  const handleSend = (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || sendMutation.isPending) return;
    // Add user message immediately (optimistic)
    setMessages(prev => [...prev, {role: 'user', content: msg}]);
    setInput('');
    scrollToBottom();
    sendMutation.mutate(msg);
  };

  const showWelcome = messages.length === 0 && !sendMutation.isPending;

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: colors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}>
      {showWelcome ? (
        <WelcomeView colors={colors} onSuggestion={handleSend} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <MessageBubble message={item} colors={colors} />
          )}
          ListFooterComponent={
            sendMutation.isPending ? <TypingIndicator colors={colors} /> : null
          }
        />
      )}

      <View
        style={[
          styles.inputBar,
          {backgroundColor: colors.card, borderTopColor: colors.cardBorder},
        ]}>
        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
              backgroundColor: colors.inputBg,
              borderColor: colors.inputBorder,
            },
          ]}
          placeholder="Ketik pesan..."
          placeholderTextColor={colors.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
          blurOnSubmit={false}
          onSubmitEditing={() => handleSend()}
        />
        <TouchableOpacity
          style={[
            styles.sendBtn,
            {backgroundColor: input.trim() ? colors.primary : colors.chip},
          ]}
          onPress={() => handleSend()}
          disabled={!input.trim() || sendMutation.isPending}>
          <Icon
            name="send"
            size={20}
            color={input.trim() ? '#fff' : colors.textMuted}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const WelcomeView = ({
  colors,
  onSuggestion,
}: {
  colors: any;
  onSuggestion: (s: string) => void;
}) => (
  <View style={styles.welcome}>
    <View
      style={[styles.welcomeIcon, {backgroundColor: `${colors.primary}15`}]}>
      <Icon name="robot-happy-outline" size={48} color={colors.primary} />
    </View>
    <Text style={[styles.welcomeTitle, {color: colors.text}]}>
      Asisten Smart Home
    </Text>
    <Text style={[styles.welcomeSubtitle, {color: colors.textSecondary}]}>
      Tanyakan apa saja tentang smart home Anda
    </Text>
    <View style={styles.suggestions}>
      {SUGGESTIONS.map(s => (
        <TouchableOpacity
          key={s}
          style={[
            styles.suggestionChip,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}
          onPress={() => onSuggestion(s)}>
          <Icon name="lightbulb-outline" size={14} color={colors.primary} />
          <Text style={[styles.suggestionText, {color: colors.textSecondary}]}>
            {s}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const MessageBubble = ({
  message,
  colors,
}: {
  message: ChatMessage;
  colors: any;
}) => {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.bubbleRow, isUser && styles.bubbleRowUser]}>
      {!isUser && (
        <View style={[styles.avatar, {backgroundColor: `${colors.primary}20`}]}>
          <Icon name="robot-outline" size={16} color={colors.primary} />
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? {backgroundColor: colors.primary}
            : {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
                borderWidth: 1,
              },
        ]}>
        <Text
          style={[styles.bubbleText, {color: isUser ? '#fff' : colors.text}]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
};

const TypingIndicator = ({colors}: {colors: any}) => (
  <View style={[styles.typingBubble, {backgroundColor: colors.card}]}>
    <ActivityIndicator size="small" color={colors.primary} />
    <Text style={[styles.typingText, {color: colors.textMuted}]}>
      Sedang mengetik...
    </Text>
  </View>
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1},
  welcome: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  welcomeIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeTitle: {fontSize: 20, fontWeight: '700'},
  welcomeSubtitle: {fontSize: 14, textAlign: 'center'},
  suggestions: {width: '100%', gap: 8, marginTop: 8},
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  suggestionText: {fontSize: 13, flex: 1},
  messageList: {padding: 16, gap: 12},
  bubbleRow: {flexDirection: 'row', alignItems: 'flex-end', gap: 8},
  bubbleRowUser: {flexDirection: 'row-reverse'},
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {maxWidth: '78%', padding: 12, borderRadius: 16},
  bubbleText: {fontSize: 14, lineHeight: 20},
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    padding: 12,
    borderRadius: 16,
    marginTop: 4,
  },
  typingText: {fontSize: 13},
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

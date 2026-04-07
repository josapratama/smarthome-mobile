import React, {useRef, useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useAuthStore} from '@/store/authStore';
import {directMessagesApi} from '@/services/messaging';
import type {DirectMessage} from '@/services/messaging';

export const DirectChatScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const qc = useQueryClient();
  const user = useAuthStore(s => s.user);
  const {conversationId, recipientId, recipientName} = route.params as {
    conversationId: number;
    recipientId: number;
    recipientName: string;
  };

  const [input, setInput] = useState('');
  const flatRef = useRef<FlatList>(null);

  const [activeConvId, setActiveConvId] = useState(conversationId);

  const {data: messages = [], isLoading} = useQuery({
    queryKey: ['dm-messages', activeConvId],
    queryFn: () => directMessagesApi.getMessages(activeConvId, {limit: 50}),
    refetchInterval: 5000,
    enabled: activeConvId > 0,
  });

  // Mark as read on open
  useEffect(() => {
    if (activeConvId > 0) {
      directMessagesApi.markConversationRead(activeConvId).catch(() => {});
      qc.invalidateQueries({queryKey: ['dm-conversations']});
    }
  }, [activeConvId, qc]);

  const sendMutation = useMutation({
    mutationFn: (content: string) =>
      directMessagesApi.sendMessage(recipientId, content),
    onSuccess: newMsg => {
      if (activeConvId === 0) setActiveConvId(newMsg.conversationId);
      qc.invalidateQueries({queryKey: ['dm-messages', newMsg.conversationId]});
      qc.invalidateQueries({queryKey: ['dm-conversations']});
      setTimeout(() => flatRef.current?.scrollToEnd({animated: true}), 100);
    },
    onError: () => Alert.alert('Error', 'Gagal mengirim pesan'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => directMessagesApi.deleteMessage(id),
    onSuccess: () =>
      qc.invalidateQueries({queryKey: ['dm-messages', activeConvId]}),
  });

  const handleSend = () => {
    const text = input.trim();
    if (!text || sendMutation.isPending) return;
    setInput('');
    sendMutation.mutate(text);
  };

  const handleLongPress = (msg: DirectMessage) => {
    if (msg.senderId !== user?.id) return;
    Alert.alert('Pesan', 'Hapus pesan ini?', [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => deleteMutation.mutate(msg.id),
      },
    ]);
  };

  // Messages are returned newest-first, reverse for display
  const sorted = [...messages].reverse();

  return (
    <KeyboardAvoidingView
      style={[s.container, {backgroundColor: colors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}>
      {isLoading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          ref={flatRef}
          data={sorted}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={s.msgList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatRef.current?.scrollToEnd({animated: false})
          }
          renderItem={({item}) => (
            <MessageBubble
              msg={item}
              isMe={item.senderId === user?.id}
              colors={colors}
              onLongPress={() => handleLongPress(item)}
            />
          )}
          ListEmptyComponent={
            <View style={s.emptyChat}>
              <Icon name="message-outline" size={48} color={colors.textMuted} />
              <Text style={[s.emptyChatText, {color: colors.textMuted}]}>
                Mulai percakapan dengan {recipientName}
              </Text>
            </View>
          }
        />
      )}

      <View
        style={[
          s.inputBar,
          {backgroundColor: colors.card, borderTopColor: colors.cardBorder},
        ]}>
        <TextInput
          style={[
            s.input,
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
          maxLength={1000}
        />
        <TouchableOpacity
          style={[
            s.sendBtn,
            {backgroundColor: input.trim() ? colors.primary : colors.chip},
          ]}
          onPress={handleSend}
          disabled={!input.trim() || sendMutation.isPending}
          activeOpacity={0.8}>
          {sendMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Icon
              name="send"
              size={20}
              color={input.trim() ? '#fff' : colors.textMuted}
            />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

// ─── Message Bubble ───────────────────────────────────────────────────────────

const MessageBubble = ({
  msg,
  isMe,
  colors,
  onLongPress,
}: {
  msg: DirectMessage;
  isMe: boolean;
  colors: any;
  onLongPress: () => void;
}) => {
  const statusIcon = isMe
    ? msg.status === 'READ'
      ? 'check-all'
      : msg.status === 'DELIVERED'
        ? 'check-all'
        : 'check'
    : null;
  const statusColor = msg.status === 'READ' ? colors.primary : colors.textMuted;

  return (
    <View style={[s.bubbleRow, isMe && s.bubbleRowMe]}>
      {!isMe && (
        <View
          style={[s.bubbleAvatar, {backgroundColor: `${colors.primary}20`}]}>
          <Text style={[s.bubbleAvatarText, {color: colors.primary}]}>
            {msg.sender?.username?.charAt(0).toUpperCase() ?? '?'}
          </Text>
        </View>
      )}
      <TouchableOpacity
        onLongPress={onLongPress}
        activeOpacity={0.85}
        style={[
          s.bubble,
          isMe
            ? {backgroundColor: colors.primary}
            : {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
                borderWidth: 1,
              },
        ]}>
        <Text style={[s.bubbleText, {color: isMe ? '#fff' : colors.text}]}>
          {msg.content}
        </Text>
        <View style={s.bubbleMeta}>
          <Text
            style={[
              s.bubbleTime,
              {color: isMe ? 'rgba(255,255,255,0.65)' : colors.textMuted},
            ]}>
            {new Date(msg.createdAt).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {statusIcon && (
            <Icon
              name={statusIcon}
              size={13}
              color={isMe ? 'rgba(255,255,255,0.65)' : statusColor}
            />
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  msgList: {padding: 16, gap: 8, flexGrow: 1},
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 80,
  },
  emptyChatText: {fontSize: 14, textAlign: 'center'},
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '85%',
  },
  bubbleRowMe: {alignSelf: 'flex-end', flexDirection: 'row-reverse'},
  bubbleAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleAvatarText: {fontSize: 13, fontWeight: '700'},
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    maxWidth: '100%',
  },
  bubbleText: {fontSize: 14, lineHeight: 20},
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    justifyContent: 'flex-end',
  },
  bubbleTime: {fontSize: 11},
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

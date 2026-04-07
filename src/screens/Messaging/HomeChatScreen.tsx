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
import {homeChatApi} from '@/services/messaging';
import type {HomeMessage} from '@/services/messaging';

export const HomeChatScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const qc = useQueryClient();
  const user = useAuthStore(s => s.user);
  const {conversationId, homeId, homeName} = route.params as {
    conversationId: number;
    homeId: number;
    homeName: string;
  };

  const [input, setInput] = useState('');
  const [activeConvId, setActiveConvId] = useState(conversationId);
  const flatRef = useRef<FlatList>(null);

  const {data: messages = [], isLoading} = useQuery({
    queryKey: ['home-messages', activeConvId],
    queryFn: () => homeChatApi.getMessages(activeConvId, {limit: 50}),
    refetchInterval: 5000,
    enabled: activeConvId > 0,
  });

  // Mark latest messages as read on open
  useEffect(() => {
    if (messages.length > 0) {
      const unread = messages.filter(
        m => m.senderId !== user?.id && (!m.readBy || m.readBy.length === 0),
      );
      unread.forEach(m => homeChatApi.markMessageRead(m.id).catch(() => {}));
      if (unread.length > 0) {
        qc.invalidateQueries({queryKey: ['home-conversations']});
      }
    }
  }, [messages, qc, user?.id]);

  const sendMutation = useMutation({
    mutationFn: (content: string) => homeChatApi.sendMessage(homeId, content),
    onSuccess: newMsg => {
      if (activeConvId === 0) setActiveConvId(newMsg.conversationId);
      qc.invalidateQueries({
        queryKey: ['home-messages', newMsg.conversationId],
      });
      qc.invalidateQueries({queryKey: ['home-conversations']});
      setTimeout(() => flatRef.current?.scrollToEnd({animated: true}), 100);
    },
    onError: () => Alert.alert('Error', 'Gagal mengirim pesan'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => homeChatApi.deleteMessage(id),
    onSuccess: () =>
      qc.invalidateQueries({queryKey: ['home-messages', activeConvId]}),
  });

  const handleSend = () => {
    const text = input.trim();
    if (!text || sendMutation.isPending) return;
    setInput('');
    sendMutation.mutate(text);
  };

  const handleLongPress = (msg: HomeMessage) => {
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
          renderItem={({item}) => {
            const isMe = item.senderId === user?.id;
            return (
              <HomeBubble
                msg={item}
                isMe={isMe}
                colors={colors}
                onLongPress={() => handleLongPress(item)}
              />
            );
          }}
          ListEmptyComponent={
            <View style={s.emptyChat}>
              <Icon name="home-group" size={48} color={colors.textMuted} />
              <Text style={[s.emptyChatText, {color: colors.textMuted}]}>
                Mulai percakapan di {homeName}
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

// ─── Home Bubble ──────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#06b6d4',
];

const HomeBubble = ({
  msg,
  isMe,
  colors,
  onLongPress,
}: {
  msg: HomeMessage;
  isMe: boolean;
  colors: any;
  onLongPress: () => void;
}) => {
  const avatarColor = AVATAR_COLORS[msg.senderId % AVATAR_COLORS.length];
  const initial = msg.sender?.username?.charAt(0).toUpperCase() ?? '?';

  return (
    <View style={[s.bubbleRow, isMe && s.bubbleRowMe]}>
      {!isMe && (
        <View style={[s.bubbleAvatar, {backgroundColor: `${avatarColor}25`}]}>
          <Text style={[s.bubbleAvatarText, {color: avatarColor}]}>
            {initial}
          </Text>
        </View>
      )}
      <View style={s.bubbleContent}>
        {!isMe && (
          <Text style={[s.senderName, {color: avatarColor}]}>
            {msg.sender?.username ?? 'Seseorang'}
          </Text>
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
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  msgList: {padding: 16, gap: 10, flexGrow: 1},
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
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleAvatarText: {fontSize: 13, fontWeight: '700'},
  bubbleContent: {flex: 1, gap: 2},
  senderName: {fontSize: 11, fontWeight: '700', marginLeft: 4},
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleText: {fontSize: 14, lineHeight: 20},
  bubbleTime: {fontSize: 11, marginTop: 4, textAlign: 'right'},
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

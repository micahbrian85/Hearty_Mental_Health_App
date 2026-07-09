import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Image,
  ImageSourcePropType,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';

const LOCAL_AVATARS: Record<string, ImageSourcePropType> = {
  'local:Besigye_Angel': require('@/assets/counselors/Besigye_Angel.jpg'),
  'local:Bufambu_Flavia': require('@/assets/counselors/Bufambu_Flavia.jpg'),
  'local:Bahati_Micah': require('@/assets/counselors/Bahati_Micah.png.jpg'),
  'local:Jagenda_Zuhrah': require('@/assets/counselors/Jagenda_Zuhrah.jpg'),
  'local:Katumba_Isaac': require('@/assets/counselors/Katumba_Isaac.jpg'),
  'local:Ssebaduka_Peter': require('@/assets/counselors/Ssebaduka_Peter.jpg'),
};

function getAvatarSource(url: string | undefined): ImageSourcePropType | undefined {
  if (!url) return undefined;
  if (url.startsWith('local:')) return LOCAL_AVATARS[url];
  return { uri: url };
}
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

type Message = {
  id: string;
  sender: 'user' | 'counselor';
  content: string;
  created_at: string;
};

const COUNSELOR_REPLIES = [
  "Thank you for reaching out. I'm here to listen. Can you tell me more about what you're experiencing?",
  "That sounds really difficult. It takes courage to talk about these things. How long have you been feeling this way?",
  "I hear you, and what you're feeling is completely valid. Have you been able to talk to anyone else about this?",
  "It's important that you're taking this step. Let's work through this together. What feels most pressing for you right now?",
  "You're not alone in this. Many people experience similar challenges. What kind of support would feel most helpful to you?",
  "Thank you for sharing that with me. Can you tell me a bit about what a typical day looks like for you?",
  "I want to make sure I understand. When you say that, do you mean it affects you mostly in the mornings, or throughout the day?",
  "That's a really important insight. Have you noticed any patterns in when things feel better or worse?",
  "I'm glad you feel comfortable sharing this. Let's take it one step at a time. What would feel like a small win for you this week?",
  "Your feelings are valid, and there are things we can work on together. Would you be open to trying a simple grounding exercise?",
];

let replyIndex = 0;
function getNextReply() {
  const reply = COUNSELOR_REPLIES[replyIndex % COUNSELOR_REPLIES.length];
  replyIndex += 1;
  return reply;
}

export default function CounselorChatScreen() {
  const { counselorId, counselorName, counselorTitle, counselorRole, counselorPhoto } =
    useLocalSearchParams<{
      counselorId: string;
      counselorName: string;
      counselorTitle: string;
      counselorRole: string;
      counselorPhoto: string;
    }>();
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [chatId, setChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (user && counselorId) initChat();
  }, [user, counselorId]);

  const initChat = async () => {
    if (!user || !counselorId) return;

    // Get or create conversation
    let { data: existing } = await supabase
      .from('counselor_chats')
      .select('id')
      .eq('user_id', user.id)
      .eq('counselor_id', counselorId)
      .maybeSingle();

    let id = existing?.id;
    if (!id) {
      const { data: created } = await supabase
        .from('counselor_chats')
        .insert({ user_id: user.id, counselor_id: counselorId })
        .select('id')
        .single();
      id = created?.id;

      // Send counselor welcome message
      if (id) {
        await supabase.from('counselor_messages').insert({
          chat_id: id,
          sender: 'counselor',
          content: `Hello! I'm ${counselorTitle} ${counselorName}. I'm glad you reached out. How are you feeling today, and what brings you here?`,
        });
      }
    }

    if (id) {
      setChatId(id);
      loadMessages(id);
    }
    setLoading(false);
  };

  const loadMessages = async (id: string) => {
    const { data } = await supabase
      .from('counselor_messages')
      .select('*')
      .eq('chat_id', id)
      .order('created_at', { ascending: true });
    if (data) setMessages(data as Message[]);
  };

  const sendMessage = useCallback(async () => {
    const text = inputText.trim();
    if (!text || !chatId || !user || sending) return;

    setInputText('');
    setSending(true);

    const { data: sent } = await supabase
      .from('counselor_messages')
      .insert({ chat_id: chatId, sender: 'user', content: text })
      .select('*')
      .single();

    if (sent) {
      setMessages((prev) => [...prev, sent as Message]);
    }

    // Simulate counselor reply after 1.5s
    setTimeout(async () => {
      const reply = getNextReply();
      const { data: counselorMsg } = await supabase
        .from('counselor_messages')
        .insert({ chat_id: chatId, sender: 'counselor', content: reply })
        .select('*')
        .single();

      if (counselorMsg) {
        setMessages((prev) => [...prev, counselorMsg as Message]);
      }

      await supabase
        .from('counselor_chats')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', chatId);

      setSending(false);
    }, 1500);
  }, [inputText, chatId, user, sending]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowCounselor]}>
        {!isUser && (
          <Image
            source={getAvatarSource(counselorPhoto)}
            style={styles.avatarSmall}
          />
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleCounselor]}>
          <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextCounselor]}>
            {item.content}
          </Text>
          <Text style={[styles.bubbleTime, isUser ? styles.bubbleTimeUser : styles.bubbleTimeCounselor]}>
            {formatTime(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Image
          source={{ uri: counselorPhoto || undefined }}
          style={styles.headerAvatar}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>
            {counselorTitle} {counselorName}
          </Text>
          <Text style={styles.headerRole}>{counselorRole}</Text>
        </View>
        <View style={styles.onlineBadge}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>Online</Text>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      />

      {/* Typing indicator */}
      {sending && (
        <View style={styles.typingRow}>
          <Image
            source={getAvatarSource(counselorPhoto)}
            style={styles.avatarSmall}
          />
          <View style={styles.typingBubble}>
            <View style={styles.typingDots}>
              <View style={[styles.dot, styles.dot1]} />
              <View style={[styles.dot, styles.dot2]} />
              <View style={[styles.dot, styles.dot3]} />
            </View>
          </View>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={1000}
          returnKeyType="default"
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!inputText.trim() || sending}
          activeOpacity={0.8}
        >
          <Send size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
    ...shadows.sm,
  },
  backBtn: { padding: 4 },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLight,
  },
  headerInfo: { flex: 1 },
  headerName: {
    fontSize: typography.fontSize.md,
    fontWeight: '700',
    color: colors.text,
  },
  headerRole: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.success + '18',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  onlineText: {
    fontSize: typography.fontSize.xs,
    color: colors.success,
    fontWeight: '600',
  },
  messageList: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  bubbleRowUser: { justifyContent: 'flex-end' },
  bubbleRowCounselor: { justifyContent: 'flex-start' },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bubbleUser: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleCounselor: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    ...shadows.sm,
  },
  bubbleText: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.fontSize.md * 1.5,
  },
  bubbleTextUser: { color: '#fff' },
  bubbleTextCounselor: { color: colors.text },
  bubbleTime: { fontSize: 10, marginTop: 4 },
  bubbleTimeUser: { color: 'rgba(255,255,255,0.65)', textAlign: 'right' },
  bubbleTimeCounselor: { color: colors.textSecondary },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  typingBubble: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderBottomLeftRadius: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  typingDots: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.textSecondary,
  },
  dot1: { opacity: 1 },
  dot2: { opacity: 0.6 },
  dot3: { opacity: 0.3 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.text,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: colors.textDisabled },
});

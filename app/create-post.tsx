import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { ArrowLeft, ChevronDown } from 'lucide-react-native';

export default function CreatePostScreen() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string; topic?: string }>({});

  useEffect(() => {
    supabase
      .from('community_topics')
      .select('*')
      .eq('is_active', true)
      .order('name')
      .then(({ data }) => { if (data) setTopics(data); });
  }, []);

  const validate = () => {
    const e: typeof errors = {};
    if (!title.trim()) e.title = 'Please add a title.';
    if (!content.trim()) e.content = 'Please add some content.';
    if (!selectedTopic) e.topic = 'Please choose a topic.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !user) return;
    setSubmitting(true);
    const { error } = await supabase.from('community_posts').insert({
      user_id: user.id,
      topic_id: selectedTopic.id,
      title: title.trim(),
      content: content.trim(),
      is_anonymous: isAnonymous,
      like_count: 0,
      dislike_count: 0,
      comment_count: 0,
    });
    setSubmitting(false);
    if (!error) router.back();
  };

  const charCount = content.length;
  const maxChars = 1000;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Post</Text>
        <TouchableOpacity
          style={[styles.postBtn, (!title.trim() || !content.trim() || !selectedTopic || submitting) && styles.postBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.postBtnText}>Share</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Topic picker */}
        <Text style={styles.label}>Topic</Text>
        <TouchableOpacity
          style={[styles.topicPicker, errors.topic && styles.inputError]}
          onPress={() => setShowTopicPicker(!showTopicPicker)}
          activeOpacity={0.8}
        >
          <View
            style={[styles.topicDot, { backgroundColor: selectedTopic?.color ?? colors.border }]}
          />
          <Text style={[styles.topicPickerText, !selectedTopic && styles.placeholder]}>
            {selectedTopic ? selectedTopic.name : 'Select a topic...'}
          </Text>
          <ChevronDown color={colors.textSecondary} size={18} />
        </TouchableOpacity>
        {errors.topic && <Text style={styles.errorText}>{errors.topic}</Text>}

        {showTopicPicker && (
          <View style={styles.topicList}>
            {topics.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.topicOption, selectedTopic?.id === t.id && styles.topicOptionActive]}
                onPress={() => { setSelectedTopic(t); setShowTopicPicker(false); setErrors((e) => ({ ...e, topic: undefined })); }}
              >
                <View style={[styles.topicDot, { backgroundColor: t.color }]} />
                <Text style={[styles.topicOptionText, selectedTopic?.id === t.id && { color: t.color, fontWeight: '600' }]}>
                  {t.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Title */}
        <Text style={[styles.label, { marginTop: spacing.md }]}>Title</Text>
        <TextInput
          style={[styles.titleInput, errors.title && styles.inputError]}
          placeholder="What's on your mind?"
          placeholderTextColor={colors.textSecondary}
          value={title}
          onChangeText={(v) => { setTitle(v); setErrors((e) => ({ ...e, title: undefined })); }}
          maxLength={120}
          returnKeyType="next"
        />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

        {/* Content */}
        <Text style={[styles.label, { marginTop: spacing.md }]}>Content</Text>
        <TextInput
          style={[styles.contentInput, errors.content && styles.inputError]}
          placeholder="Share your thoughts, experiences or questions..."
          placeholderTextColor={colors.textSecondary}
          value={content}
          onChangeText={(v) => { setContent(v.slice(0, maxChars)); setErrors((e) => ({ ...e, content: undefined })); }}
          multiline
          textAlignVertical="top"
        />
        <Text style={[styles.charCount, charCount >= maxChars && { color: colors.error }]}>
          {charCount}/{maxChars}
        </Text>
        {errors.content && <Text style={styles.errorText}>{errors.content}</Text>}

        {/* Anonymous toggle */}
        <View style={styles.anonRow}>
          <View style={styles.anonInfo}>
            <Text style={styles.anonLabel}>Post anonymously</Text>
            <Text style={styles.anonSub}>Your name won't be shown on the post</Text>
          </View>
          <Switch
            value={isAnonymous}
            onValueChange={setIsAnonymous}
            trackColor={{ false: colors.border, true: colors.primary + '88' }}
            thumbColor={isAnonymous ? colors.primary : colors.textSecondary}
          />
        </View>

        {/* Guidelines */}
        <View style={styles.guidelines}>
          <Text style={styles.guidelinesTitle}>Community Guidelines</Text>
          <Text style={styles.guidelinesText}>
            Be kind and respectful. Don't share personal medical advice. Posts violating our guidelines may be removed.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  backBtn: { padding: 4 },
  headerTitle: {
    flex: 1,
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginLeft: spacing.sm,
  },
  postBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    minWidth: 64,
    alignItems: 'center',
  },
  postBtnDisabled: { backgroundColor: colors.textDisabled },
  postBtnText: { color: '#fff', fontSize: typography.fontSize.sm, fontWeight: '700' },
  body: { flex: 1 },
  bodyContent: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  topicPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  topicDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  topicPickerText: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.text,
  },
  placeholder: { color: colors.textSecondary },
  topicList: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  topicOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  topicOptionActive: { backgroundColor: colors.primary + '10' },
  topicOptionText: {
    fontSize: typography.fontSize.md,
    color: colors.text,
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contentInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 160,
  },
  inputError: { borderColor: colors.error },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.error,
    marginTop: 4,
  },
  charCount: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  anonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  anonInfo: { flex: 1 },
  anonLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  anonSub: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  guidelines: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary + '0D',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  guidelinesTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  guidelinesText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.xs * 1.6,
  },
});

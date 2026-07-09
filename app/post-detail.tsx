import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Send,
  User,
  MessageCircle,
} from 'lucide-react-native';

function formatTime(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function PostDetailScreen() {
  const { postId, focusComment } = useLocalSearchParams<{ postId: string; focusComment?: string }>();
  const { user } = useAuth();

  const [post, setPost] = useState<any>(null);
  const [topic, setTopic] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [reaction, setReaction] = useState<'like' | 'dislike' | null>(null);
  const [reported, setReported] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (postId) loadAll();
  }, [postId]);

  useEffect(() => {
    if (focusComment === '1') {
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [focusComment, loading]);

  const loadAll = async () => {
    const [postRes, commentsRes] = await Promise.all([
      supabase.from('community_posts').select('*').eq('id', postId).maybeSingle(),
      supabase
        .from('community_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true }),
    ]);

    if (postRes.data) {
      setPost(postRes.data);
      const topicRes = await supabase
        .from('community_topics')
        .select('*')
        .eq('id', postRes.data.topic_id)
        .maybeSingle();
      if (topicRes.data) setTopic(topicRes.data);
    }
    if (commentsRes.data) setComments(commentsRes.data);

    if (user && postId) {
      const [reactionRes, reportRes] = await Promise.all([
        supabase
          .from('community_likes')
          .select('reaction_type')
          .eq('user_id', user.id)
          .eq('post_id', postId)
          .maybeSingle(),
        supabase
          .from('community_reports')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', postId)
          .maybeSingle(),
      ]);
      if (reactionRes.data) setReaction(reactionRes.data.reaction_type);
      if (reportRes.data) setReported(true);
    }

    setLoading(false);
  };

  const handleReaction = async (type: 'like' | 'dislike') => {
    if (!user || !post) return;
    const existing = reaction;

    // Optimistic
    setPost((p: any) => {
      if (!p) return p;
      let likes = p.like_count;
      let dislikes = p.dislike_count;
      if (existing === type) {
        if (type === 'like') likes -= 1; else dislikes -= 1;
      } else {
        if (existing === 'like') likes -= 1;
        if (existing === 'dislike') dislikes -= 1;
        if (type === 'like') likes += 1; else dislikes += 1;
      }
      return { ...p, like_count: likes, dislike_count: dislikes };
    });
    setReaction(existing === type ? null : type);

    if (existing) {
      if (existing === type) {
        await supabase.from('community_likes').delete().eq('user_id', user.id).eq('post_id', postId);
      } else {
        await supabase.from('community_likes').update({ reaction_type: type }).eq('user_id', user.id).eq('post_id', postId);
      }
    } else {
      await supabase.from('community_likes').insert({ user_id: user.id, post_id: postId, reaction_type: type });
    }
  };

  const handleReport = async () => {
    if (!user || reported) return;
    setReported(true);
    await supabase.from('community_reports').insert({ user_id: user.id, post_id: postId, reason: 'inappropriate' });
  };

  const submitComment = useCallback(async () => {
    const text = commentText.trim();
    if (!text || !user || submittingComment) return;
    setSubmittingComment(true);
    setCommentText('');

    const { data: newComment } = await supabase
      .from('community_comments')
      .insert({ post_id: postId, user_id: user.id, content: text, is_anonymous: false })
      .select('*')
      .single();

    if (newComment) {
      setComments((prev) => [...prev, newComment]);
      setPost((p: any) => p ? { ...p, comment_count: p.comment_count + 1 } : p);
      // Update count in DB
      await supabase
        .from('community_posts')
        .update({ comment_count: (post?.comment_count ?? 0) + 1 })
        .eq('id', postId);
    }
    setSubmittingComment(false);
  }, [commentText, user, submittingComment, postId, post]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Post not found.</Text>
      </View>
    );
  }

  const isOwn = user && post.user_id === user.id;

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
        <Text style={styles.headerTitle} numberOfLines={1}>{post.title}</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Post card */}
        <View style={styles.postCard}>
          {/* Author row */}
          <View style={styles.cardHeader}>
            <View style={styles.avatarWrap}>
              <User color={colors.textSecondary} size={18} />
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>
                {post.is_anonymous || !post.user_id ? 'Anonymous' : isOwn ? 'You' : 'Community Member'}
              </Text>
              <Text style={styles.postTime}>{formatTime(post.created_at)}</Text>
            </View>
            {topic && (
              <View style={[styles.topicBadge, { backgroundColor: (topic.color ?? colors.primary) + '22' }]}>
                <Text style={[styles.topicBadgeText, { color: topic.color ?? colors.primary }]}>
                  {topic.name}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.postTitle}>{post.title}</Text>
          <Text style={styles.postContent}>{post.content}</Text>

          <View style={styles.sep} />

          {/* Reaction bar */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, reaction === 'like' && styles.actionBtnLiked]}
              onPress={() => handleReaction('like')}
              activeOpacity={0.7}
            >
              <ThumbsUp size={17} color={reaction === 'like' ? colors.primary : colors.textSecondary} fill={reaction === 'like' ? colors.primary : 'none'} />
              <Text style={[styles.actionLabel, reaction === 'like' && { color: colors.primary }]}>{post.like_count}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, reaction === 'dislike' && styles.actionBtnDisliked]}
              onPress={() => handleReaction('dislike')}
              activeOpacity={0.7}
            >
              <ThumbsDown size={17} color={reaction === 'dislike' ? colors.error : colors.textSecondary} fill={reaction === 'dislike' ? colors.error : 'none'} />
              {post.dislike_count > 0 && (
                <Text style={[styles.actionLabel, reaction === 'dislike' && { color: colors.error }]}>{post.dislike_count}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
              <MessageCircle size={17} color={colors.textSecondary} />
              <Text style={styles.actionLabel}>{post.comment_count}</Text>
            </TouchableOpacity>

            <View style={{ flex: 1 }} />

            <TouchableOpacity style={styles.actionBtn} onPress={handleReport} disabled={reported} activeOpacity={0.7}>
              <Flag size={17} color={reported ? colors.warning : colors.textSecondary} fill={reported ? colors.warning : 'none'} />
              {reported && <Text style={[styles.actionLabel, { color: colors.warning, fontSize: typography.fontSize.xs }]}>Reported</Text>}
            </TouchableOpacity>
          </View>
        </View>

        {/* Comments section */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>
            {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
          </Text>

          {comments.length === 0 && (
            <View style={styles.noComments}>
              <MessageCircle color={colors.textSecondary} size={32} />
              <Text style={styles.noCommentsText}>No comments yet. Be the first!</Text>
            </View>
          )}

          {comments.map((c) => {
            const isOwnComment = user && c.user_id === user.id;
            return (
              <View key={c.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentAvatar}>
                    <User color={colors.textSecondary} size={14} />
                  </View>
                  <View style={styles.commentMeta}>
                    <Text style={styles.commentAuthor}>
                      {c.is_anonymous || !c.user_id ? 'Anonymous' : isOwnComment ? 'You' : 'Community Member'}
                    </Text>
                    <Text style={styles.commentTime}>{formatTime(c.created_at)}</Text>
                  </View>
                </View>
                <Text style={styles.commentContent}>{c.content}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Comment input */}
      <View style={styles.commentInputBar}>
        <View style={styles.inputAvatar}>
          <User color={colors.textSecondary} size={14} />
        </View>
        <TextInput
          ref={inputRef}
          style={styles.commentInput}
          placeholder="Write a comment..."
          placeholderTextColor={colors.textSecondary}
          value={commentText}
          onChangeText={setCommentText}
          multiline
          maxLength={500}
          returnKeyType="default"
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!commentText.trim() || submittingComment) && styles.sendBtnDisabled]}
          onPress={submitComment}
          disabled={!commentText.trim() || submittingComment}
          activeOpacity={0.8}
        >
          {submittingComment
            ? <ActivityIndicator size="small" color="#fff" />
            : <Send size={18} color="#fff" />
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: colors.textSecondary, fontSize: typography.fontSize.md },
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
  headerTitle: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: spacing.md, paddingBottom: spacing.xxl },
  postCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  avatarWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  authorInfo: { flex: 1 },
  authorName: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.text },
  postTime: { fontSize: typography.fontSize.xs, color: colors.textSecondary, marginTop: 1 },
  topicBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  topicBadgeText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  postTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
    lineHeight: typography.fontSize.xl * 1.3,
  },
  postContent: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * 1.65,
    marginBottom: spacing.md,
  },
  sep: { height: 1, backgroundColor: colors.divider, marginBottom: spacing.sm },
  actions: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    gap: 5,
  },
  actionBtnLiked: { backgroundColor: colors.primary + '12' },
  actionBtnDisliked: { backgroundColor: colors.error + '12' },
  actionLabel: { fontSize: typography.fontSize.sm, color: colors.textSecondary, fontWeight: '500' },
  commentsSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.sm,
  },
  commentsTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  noComments: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  noCommentsText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  commentCard: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.md,
    marginTop: spacing.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  commentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  commentMeta: { flex: 1 },
  commentAuthor: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.text },
  commentTime: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  commentContent: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * 1.6,
    paddingLeft: 36,
  },
  commentInputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  inputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    flexShrink: 0,
  },
  commentInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.sm,
    color: colors.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  sendBtnDisabled: { backgroundColor: colors.textDisabled },
});

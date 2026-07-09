import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  LayoutRectangle,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect, useCallback, useRef } from 'react';
import { router, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import {
  Search,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Flag,
  ChevronDown,
  Plus,
  User,
  Newspaper,
  ArrowLeft,
  MoreVertical,
  Pencil,
  Trash2,
  X,
} from 'lucide-react-native';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Posts' },
  { id: 'trending', label: 'Trending' },
  { id: 'newest', label: 'Newest' },
  { id: 'mine', label: 'My Posts' },
];

function formatTime(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function CommunityScreen() {
  const { user } = useAuth();
  const routerHook = useRouter();
  const { colors: themeColors } = useTheme();
  const [posts, setPosts] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [userReactions, setUserReactions] = useState<Record<string, 'like' | 'dislike'>>({});
  const [reportedPosts, setReportedPosts] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filterBtnLayout, setFilterBtnLayout] = useState<LayoutRectangle | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const filterBtnRef = useRef<View>(null);

  // Post actions
  const [menuPostId, setMenuPostId] = useState<string | null>(null);
  const [menuLayout, setMenuLayout] = useState<{ top: number; right: number } | null>(null);
  const menuBtnRefs = useRef<Record<string, View | null>>({});
  const [editPost, setEditPost] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    fetchPosts();
    if (user) {
      fetchUserReactions();
      fetchUserReports();
    }
  }, [user, selectedTopicId, activeFilter]);

  const fetchTopics = async () => {
    const { data } = await supabase
      .from('community_topics')
      .select('*')
      .eq('is_active', true)
      .order('name');
    if (data) setTopics(data);
  };

  const fetchPosts = async () => {
    let query = supabase
      .from('community_posts')
      .select('*')
      .eq('is_flagged', false);

    if (selectedTopicId) query = query.eq('topic_id', selectedTopicId);
    if (activeFilter === 'mine' && user) query = query.eq('user_id', user.id);
    if (activeFilter === 'trending') {
      query = query.order('like_count', { ascending: false }).limit(30);
    } else {
      query = query.order('created_at', { ascending: false }).limit(30);
    }

    const { data } = await query;
    if (data) setPosts(data);
  };

  const fetchUserReactions = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('community_likes')
      .select('post_id, reaction_type')
      .eq('user_id', user.id)
      .not('post_id', 'is', null);
    if (data) {
      const map: Record<string, 'like' | 'dislike'> = {};
      data.forEach((r: any) => { if (r.post_id) map[r.post_id] = r.reaction_type; });
      setUserReactions(map);
    }
  };

  const fetchUserReports = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('community_reports')
      .select('post_id')
      .eq('user_id', user.id)
      .not('post_id', 'is', null);
    if (data) setReportedPosts(new Set(data.map((r: any) => r.post_id)));
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPosts();
    if (user) {
      await fetchUserReactions();
      await fetchUserReports();
    }
    setRefreshing(false);
  }, [user, selectedTopicId, activeFilter]);

  const handleReaction = async (post: any, type: 'like' | 'dislike') => {
    if (!user) return;
    const existing = userReactions[post.id];

    // Optimistic update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== post.id) return p;
        let likes = p.like_count;
        let dislikes = p.dislike_count;
        if (existing === type) {
          if (type === 'like') likes -= 1;
          else dislikes -= 1;
        } else {
          if (existing === 'like') likes -= 1;
          if (existing === 'dislike') dislikes -= 1;
          if (type === 'like') likes += 1;
          else dislikes += 1;
        }
        return { ...p, like_count: likes, dislike_count: dislikes };
      })
    );
    setUserReactions((prev) => {
      const next = { ...prev };
      if (existing === type) delete next[post.id];
      else next[post.id] = type;
      return next;
    });

    if (existing) {
      if (existing === type) {
        await supabase
          .from('community_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', post.id);
      } else {
        await supabase
          .from('community_likes')
          .update({ reaction_type: type })
          .eq('user_id', user.id)
          .eq('post_id', post.id);
      }
    } else {
      await supabase.from('community_likes').insert({
        user_id: user.id,
        post_id: post.id,
        reaction_type: type,
      });
    }
  };

  const handleReport = async (post: any) => {
    if (!user || reportedPosts.has(post.id)) return;
    setReportedPosts((prev) => new Set([...prev, post.id]));
    await supabase.from('community_reports').insert({
      user_id: user.id,
      post_id: post.id,
      reason: 'inappropriate',
    });
  };

  const openEditModal = (post: any) => {
    setMenuPostId(null);
    setEditPost(post);
    setEditTitle(post.title);
    setEditContent(post.content);
  };

  const handleEditSave = async () => {
    if (!editPost || !editTitle.trim() || !editContent.trim()) return;
    setEditSaving(true);
    const { error } = await supabase
      .from('community_posts')
      .update({ title: editTitle.trim(), content: editContent.trim() })
      .eq('id', editPost.id);
    setEditSaving(false);
    if (!error) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === editPost.id ? { ...p, title: editTitle.trim(), content: editContent.trim() } : p
        )
      );
      setEditPost(null);
    }
  };

  const confirmDelete = (postId: string) => {
    setMenuPostId(null);
    setDeletePostId(postId);
    setDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!deletePostId) return;
    await supabase.from('community_posts').delete().eq('id', deletePostId);
    setPosts((prev) => prev.filter((p) => p.id !== deletePostId));
    setDeleteConfirm(false);
    setDeletePostId(null);
  };

  const filteredPosts = posts.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title?.toLowerCase().includes(q) ||
      p.content?.toLowerCase().includes(q)
    );
  });

  const getTopicName = (topicId: string) =>
    topics.find((t) => t.id === topicId)?.name ?? '';

  const getTopicColor = (topicId: string) =>
    topics.find((t) => t.id === topicId)?.color ?? colors.primary;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {routerHook.canGoBack() && (
            <TouchableOpacity style={styles.backBtn} onPress={() => routerHook.back()}>
              <ArrowLeft color={themeColors.text} size={22} />
            </TouchableOpacity>
          )}
          <View>
            <Text style={styles.title}>Community</Text>
            <Text style={styles.subtitle}>Connect with others in a safe space</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push('/create-post')}
          activeOpacity={0.85}
        >
          <Plus color="#fff" size={18} />
          <Text style={styles.createBtnText}>Post</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Search color={colors.textSecondary} size={18} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter + topic chips */}
      <View style={styles.filterRow}>
        <View
          ref={filterBtnRef}
          onLayout={() => {
            filterBtnRef.current?.measureInWindow((x, y, w, h) =>
              setFilterBtnLayout({ x, y, width: w, height: h })
            );
          }}
        >
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => {
              filterBtnRef.current?.measureInWindow((x, y, w, h) =>
                setFilterBtnLayout({ x, y, width: w, height: h })
              );
              setShowFilterDropdown(!showFilterDropdown);
            }}
          >
            <Text style={styles.filterBtnText}>
              {FILTER_OPTIONS.find((f) => f.id === activeFilter)?.label}
            </Text>
            <ChevronDown color={colors.textSecondary} size={14} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicChips}
          style={styles.topicScroll}
        >
          <TouchableOpacity
            style={[styles.chip, !selectedTopicId && styles.chipActive]}
            onPress={() => setSelectedTopicId(null)}
          >
            <Text style={[styles.chipText, !selectedTopicId && styles.chipTextActive]}>All</Text>
          </TouchableOpacity>
          {topics.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[
                styles.chip,
                selectedTopicId === t.id && { borderColor: t.color, backgroundColor: t.color + '18' },
              ]}
              onPress={() => setSelectedTopicId(selectedTopicId === t.id ? null : t.id)}
            >
              <Text style={[styles.chipText, selectedTopicId === t.id && { color: t.color, fontWeight: '600' }]}>
                {t.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Feed */}
      <ScrollView
        style={styles.feed}
        contentContainerStyle={styles.feedContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        onScrollBeginDrag={() => setShowFilterDropdown(false)}
      >
        {filteredPosts.length === 0 && (
          <View style={styles.empty}>
            <Newspaper color={colors.textSecondary} size={48} />
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptySubtitle}>
              {activeFilter === 'mine' ? "You haven't posted anything yet." : 'Be the first to share!'}
            </Text>
          </View>
        )}

        {filteredPosts.map((post) => {
          const reaction = userReactions[post.id];
          const topicName = getTopicName(post.topic_id);
          const topicColor = getTopicColor(post.topic_id);
          const reported = reportedPosts.has(post.id);
          const isOwn = user && post.user_id === user.id;

          return (
            <TouchableOpacity
              key={post.id}
              style={styles.card}
              activeOpacity={0.97}
              onPress={() =>
                router.push({ pathname: '/post-detail', params: { postId: post.id } })
              }
            >
              {/* Card header */}
              <View style={styles.cardHeader}>
                <View style={styles.avatarWrap}>
                  <User color={colors.textSecondary} size={18} />
                </View>
                <View style={styles.authorInfo}>
                  <Text style={styles.authorName}>
                    {post.is_anonymous || !post.user_id
                      ? 'Anonymous'
                      : isOwn
                      ? 'You'
                      : 'Community Member'}
                  </Text>
                  <Text style={styles.postTime}>{formatTime(post.created_at)}</Text>
                </View>
                {topicName ? (
                  <View style={[styles.topicBadge, { backgroundColor: topicColor + '22' }]}>
                    <Text style={[styles.topicBadgeText, { color: topicColor }]}>{topicName}</Text>
                  </View>
                ) : null}
                {isOwn && (
                  <TouchableOpacity
                    ref={(r) => { menuBtnRefs.current[post.id] = r; }}
                    style={styles.moreBtn}
                    onPress={(e) => {
                      e.stopPropagation();
                      menuBtnRefs.current[post.id]?.measureInWindow((x, y, w, h) => {
                        setMenuLayout({ top: y + h + 4, right: 16 });
                        setMenuPostId(menuPostId === post.id ? null : post.id);
                      });
                    }}
                    activeOpacity={0.6}
                  >
                    <MoreVertical color={colors.textSecondary} size={18} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Title + content */}
              <Text style={styles.postTitle}>{post.title}</Text>
              <Text style={styles.postContent} numberOfLines={4}>
                {post.content}
              </Text>

              <View style={styles.sep} />

              {/* Action bar */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionBtn, reaction === 'like' && styles.actionBtnLiked]}
                  onPress={() => handleReaction(post, 'like')}
                  activeOpacity={0.7}
                >
                  <ThumbsUp
                    size={16}
                    color={reaction === 'like' ? colors.primary : colors.textSecondary}
                    fill={reaction === 'like' ? colors.primary : 'none'}
                  />
                  <Text style={[styles.actionLabel, reaction === 'like' && { color: colors.primary }]}>
                    {post.like_count}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, reaction === 'dislike' && styles.actionBtnDisliked]}
                  onPress={() => handleReaction(post, 'dislike')}
                  activeOpacity={0.7}
                >
                  <ThumbsDown
                    size={16}
                    color={reaction === 'dislike' ? colors.error : colors.textSecondary}
                    fill={reaction === 'dislike' ? colors.error : 'none'}
                  />
                  {post.dislike_count > 0 && (
                    <Text style={[styles.actionLabel, reaction === 'dislike' && { color: colors.error }]}>
                      {post.dislike_count}
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() =>
                    router.push({
                      pathname: '/post-detail',
                      params: { postId: post.id, focusComment: '1' },
                    })
                  }
                  activeOpacity={0.7}
                >
                  <MessageCircle size={16} color={colors.textSecondary} />
                  <Text style={styles.actionLabel}>{post.comment_count}</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }} />

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleReport(post)}
                  disabled={reported}
                  activeOpacity={0.7}
                >
                  <Flag
                    size={16}
                    color={reported ? colors.warning : colors.textSecondary}
                    fill={reported ? colors.warning : 'none'}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Filter dropdown overlay */}
      {showFilterDropdown && filterBtnLayout && (
        <View
          style={[
            styles.overlayMenu,
            {
              top: filterBtnLayout.y + filterBtnLayout.height + 4,
              left: filterBtnLayout.x,
              width: Math.max(filterBtnLayout.width, 160),
            },
          ]}
        >
          {FILTER_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.overlayItem, activeFilter === opt.id && styles.overlayItemActive]}
              onPress={() => {
                setActiveFilter(opt.id);
                setShowFilterDropdown(false);
              }}
            >
              <Text
                style={[
                  styles.overlayItemText,
                  activeFilter === opt.id && styles.overlayItemTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Post actions dropdown */}
      {menuPostId && menuLayout && (
        <>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            onPress={() => setMenuPostId(null)}
            activeOpacity={0}
          />
          <View style={[styles.postMenu, { top: menuLayout.top, right: menuLayout.right }]}>
            <TouchableOpacity
              style={styles.postMenuItem}
              onPress={() => {
                const post = posts.find((p) => p.id === menuPostId);
                if (post) openEditModal(post);
              }}
            >
              <Pencil color={colors.text} size={15} />
              <Text style={styles.postMenuItemText}>Edit Post</Text>
            </TouchableOpacity>
            <View style={styles.postMenuDivider} />
            <TouchableOpacity
              style={styles.postMenuItem}
              onPress={() => confirmDelete(menuPostId)}
            >
              <Trash2 color={colors.error} size={15} />
              <Text style={[styles.postMenuItemText, { color: colors.error }]}>Delete Post</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Edit modal */}
      <Modal visible={!!editPost} transparent animationType="slide" onRequestClose={() => setEditPost(null)}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Post</Text>
              <TouchableOpacity onPress={() => setEditPost(null)} style={styles.modalClose}>
                <X color={colors.textSecondary} size={20} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Title</Text>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Post title"
              placeholderTextColor={colors.textSecondary}
              maxLength={120}
            />
            <Text style={styles.modalLabel}>Content</Text>
            <TextInput
              style={[styles.modalInput, styles.modalTextarea]}
              value={editContent}
              onChangeText={setEditContent}
              placeholder="What's on your mind?"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.saveBtn, (!editTitle.trim() || !editContent.trim()) && styles.saveBtnDisabled]}
              onPress={handleEditSave}
              disabled={editSaving || !editTitle.trim() || !editContent.trim()}
              activeOpacity={0.8}
            >
              {editSaving
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.saveBtnText}>Save Changes</Text>
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete confirm modal */}
      <Modal visible={deleteConfirm} transparent animationType="fade" onRequestClose={() => setDeleteConfirm(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmSheet}>
            <Trash2 color={colors.error} size={32} style={{ marginBottom: spacing.sm }} />
            <Text style={styles.confirmTitle}>Delete Post?</Text>
            <Text style={styles.confirmText}>This action cannot be undone. The post and all its comments will be removed.</Text>
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setDeleteConfirm(false)} activeOpacity={0.8}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  createBtnText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: typography.fontSize.sm,
    color: colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBtnText: {
    fontSize: typography.fontSize.xs,
    color: colors.text,
    fontWeight: '600',
  },
  topicScroll: { flex: 1 },
  topicChips: { gap: spacing.xs, paddingRight: spacing.sm },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary + '15',
    borderColor: colors.primary,
  },
  chipText: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '600' },
  feed: { flex: 1 },
  feedContent: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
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
  authorName: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.text,
  },
  postTime: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
  topicBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  topicBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  postTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: typography.fontSize.md * 1.4,
  },
  postContent: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * 1.6,
    marginBottom: spacing.sm,
  },
  sep: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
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
  actionLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  overlayMenu: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    ...shadows.md,
    zIndex: 9999,
    elevation: 20,
    overflow: 'hidden',
  },
  overlayItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  overlayItemActive: { backgroundColor: colors.primary + '12' },
  overlayItemText: { fontSize: typography.fontSize.sm, color: colors.text },
  overlayItemTextActive: { color: colors.primary, fontWeight: '600' },
  moreBtn: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  postMenu: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    ...shadows.md,
    zIndex: 9999,
    elevation: 20,
    overflow: 'hidden',
    minWidth: 160,
  },
  postMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    gap: spacing.sm,
  },
  postMenuItemText: {
    fontSize: typography.fontSize.sm,
    color: colors.text,
    fontWeight: '500',
  },
  postMenuDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  modalClose: {
    padding: spacing.xs,
  },
  modalLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modalInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  modalTextarea: {
    height: 120,
    paddingTop: spacing.sm,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: typography.fontSize.md,
    fontWeight: '700',
  },
  confirmSheet: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    margin: spacing.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  confirmText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.fontSize.sm * 1.6,
    marginBottom: spacing.xl,
  },
  deleteBtn: {
    backgroundColor: colors.error,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.sm,
  },
  deleteBtnText: {
    color: '#fff',
    fontSize: typography.fontSize.md,
    fontWeight: '700',
  },
  cancelBtn: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    width: '100%',
  },
  cancelBtnText: {
    color: colors.text,
    fontSize: typography.fontSize.md,
    fontWeight: '600',
  },
});

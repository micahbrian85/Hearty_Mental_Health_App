import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, BookOpen, Video, Headphones, Lightbulb, Bookmark, ListFilter as Filter, ArrowUpDown, ChevronDown, FileText, ChevronLeft as AlignLeft, ArrowLeft } from 'lucide-react-native';

const CONTENT_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'article', label: 'Articles' },
  { id: 'video', label: 'Videos' },
  { id: 'podcast', label: 'Podcasts' },
  { id: 'tip', label: 'Tips' },
];

const SORT_OPTIONS = [
  { id: 'date', label: 'By Date' },
  { id: 'views', label: 'By Views' },
  { id: 'rating', label: 'By Rating' },
];

export default function ResourcesScreen() {
  const { user } = useAuth();
  const routerHook = useRouter();
  const { colors: themeColors } = useTheme();
  const [resources, setResources] = useState<any[]>([]);
  const [filteredResources, setFilteredResources] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedSort, setSelectedSort] = useState('date');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<Record<string, string>>({});
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  useEffect(() => {
    fetchResources();
    if (user) fetchBookmarks();
  }, [user]);

  useEffect(() => {
    filterResources();
  }, [selectedType, selectedSort, searchQuery, resources]);

  const fetchResources = async () => {
    const { data } = await supabase
      .from('resources')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setResources(data);
  };

  const fetchBookmarks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('resource_bookmarks')
      .select('id, resource_id')
      .eq('user_id', user.id);
    if (data) {
      const map: Record<string, string> = {};
      data.forEach((b) => { map[b.resource_id] = b.id; });
      setBookmarks(map);
    }
  };

  const filterResources = () => {
    let filtered = resources;

    if (selectedType !== 'all') {
      filtered = filtered.filter((r) => r.content_type === selectedType);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.category?.toLowerCase().includes(q)
      );
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (selectedSort) {
        case 'date':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'views':
          return (b.view_count || 0) - (a.view_count || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        default:
          return 0;
      }
    });

    setFilteredResources(sorted);
  };

  const toggleBookmark = useCallback(
    async (resource: any) => {
      if (!user) return;
      const existingId = bookmarks[resource.id];
      if (existingId) {
        await supabase.from('resource_bookmarks').delete().eq('id', existingId);
        setBookmarks((prev) => {
          const next = { ...prev };
          delete next[resource.id];
          return next;
        });
      } else {
        const { data } = await supabase
          .from('resource_bookmarks')
          .insert({ user_id: user.id, resource_id: resource.id })
          .select('id')
          .single();
        if (data) setBookmarks((prev) => ({ ...prev, [resource.id]: data.id }));
      }
    },
    [user, bookmarks]
  );

  const openResource = (resource: any) => {
    if (resource.html_content_key) {
      router.push({
        pathname: '/article-reader',
        params: {
          resourceId: resource.id,
          title: resource.title,
          articleKey: resource.html_content_key,
          category: resource.category ?? '',
          duration: resource.duration_minutes ? String(resource.duration_minutes) : '',
        },
      });
    } else if (resource.pdf_asset_key) {
      router.push({
        pathname: '/pdf-reader',
        params: { resourceId: resource.id, title: resource.title, pdfKey: resource.pdf_asset_key },
      });
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'article': return BookOpen;
      case 'video': return Video;
      case 'podcast': return Headphones;
      case 'tip': return Lightbulb;
      default: return BookOpen;
    }
  };

  const isSpecialCard = (r: any) => !!r.pdf_asset_key || !!r.html_content_key;
  const specialResources = filteredResources.filter(isSpecialCard);
  const regularResources = filteredResources.filter((r) => !isSpecialCard(r));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {routerHook.canGoBack() && (
            <TouchableOpacity style={styles.backBtn} onPress={() => routerHook.back()}>
              <ArrowLeft color={themeColors.text} size={22} />
            </TouchableOpacity>
          )}
          <View>
            <Text style={styles.title}>Resources</Text>
            <Text style={styles.headerSubtitle}>Articles, videos & tools for your wellbeing</Text>
          </View>
        </View>
        <View style={styles.searchContainer}>
          <Search color={colors.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search resources..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.controlsContainer}>
        {/* Filter dropdown */}
        <View style={[styles.dropdownWrapper, { zIndex: 20 }]}>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => { setShowFilterDropdown(!showFilterDropdown); setShowSortDropdown(false); }}
          >
            <Filter color={colors.primary} size={20} />
            <Text style={styles.dropdownButtonText}>Filter</Text>
            <ChevronDown color={colors.textSecondary} size={16} />
          </TouchableOpacity>
          {showFilterDropdown && (
            <View style={styles.dropdownMenu}>
              {CONTENT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.dropdownItem, selectedType === type.id && styles.dropdownItemActive]}
                  onPress={() => { setSelectedType(type.id); setShowFilterDropdown(false); }}
                >
                  <Text style={[styles.dropdownItemText, selectedType === type.id && styles.dropdownItemTextActive]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Sort dropdown */}
        <View style={[styles.dropdownWrapper, { zIndex: 10 }]}>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => { setShowSortDropdown(!showSortDropdown); setShowFilterDropdown(false); }}
          >
            <ArrowUpDown color={colors.primary} size={20} />
            <Text style={styles.dropdownButtonText}>Sort</Text>
            <ChevronDown color={colors.textSecondary} size={16} />
          </TouchableOpacity>
          {showSortDropdown && (
            <View style={styles.dropdownMenu}>
              {SORT_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[styles.dropdownItem, selectedSort === option.id && styles.dropdownItemActive]}
                  onPress={() => { setSelectedSort(option.id); setShowSortDropdown(false); }}
                >
                  <Text style={[styles.dropdownItemText, selectedSort === option.id && styles.dropdownItemTextActive]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        onScrollBeginDrag={() => { setShowFilterDropdown(false); setShowSortDropdown(false); }}
      >
        {/* ── Featured thumbnail cards ── */}
        {specialResources.map((resource) => (
            <TouchableOpacity
              key={resource.id}
              style={styles.thumbCard}
              activeOpacity={0.88}
              onPress={() => openResource(resource)}
            >
              <Image
                source={{ uri: resource.thumbnail_url }}
                style={styles.thumbImage}
                resizeMode="cover"
              />
              <View style={styles.thumbBadgeWrap}>
                <View style={[styles.thumbBadge, resource.html_content_key ? styles.thumbBadgeHtml : null]}>
                  {resource.html_content_key
                    ? <AlignLeft color="#fff" size={11} />
                    : <FileText color="#fff" size={11} />
                  }
                  <Text style={styles.thumbBadgeText}>
                    {resource.html_content_key ? 'Article' : 'PDF Article'}
                  </Text>
                </View>
              </View>
              <View style={styles.thumbBody}>
                <View style={styles.thumbMeta}>
                  <Text style={styles.thumbCategory}>{resource.category}</Text>
                  {resource.duration_minutes && (
                    <Text style={styles.thumbDuration}>{resource.duration_minutes} min read</Text>
                  )}
                </View>
                <Text style={styles.thumbTitle}>{resource.title}</Text>
                {resource.description && (
                  <Text style={styles.thumbDesc} numberOfLines={2}>{resource.description}</Text>
                )}
                <View style={styles.thumbFooter}>
                  <Text style={styles.readLabel}>Tap to read →</Text>
                  <TouchableOpacity
                    style={styles.bookmarkBtn}
                    onPress={() => toggleBookmark(resource)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Bookmark
                      color={bookmarks[resource.id] ? colors.primary : colors.textSecondary}
                      size={20}
                      fill={bookmarks[resource.id] ? colors.primary : 'none'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
        ))}

        {/* ── Regular cards ── */}
        {regularResources.map((resource) => {
          const Icon = getIcon(resource.content_type);
          return (
            <TouchableOpacity key={resource.id} style={styles.resourceCard} activeOpacity={0.7}>
              <View style={styles.resourceHeader}>
                <View style={[styles.resourceIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Icon color={colors.primary} size={24} />
                </View>
                <View style={styles.resourceMeta}>
                  <Text style={styles.categoryBadge}>{resource.category}</Text>
                  {resource.duration_minutes && (
                    <Text style={styles.duration}>{resource.duration_minutes} min</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.bookmarkBtn}
                  onPress={() => toggleBookmark(resource)}
                >
                  <Bookmark
                    color={bookmarks[resource.id] ? colors.primary : colors.textSecondary}
                    size={20}
                    fill={bookmarks[resource.id] ? colors.primary : 'none'}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.resourceTitle}>{resource.title}</Text>
              {resource.description && (
                <Text style={styles.resourceDesc} numberOfLines={2}>{resource.description}</Text>
              )}
            </TouchableOpacity>
          );
        })}

        {filteredResources.length === 0 && (
          <View style={styles.emptyState}>
            <BookOpen color={colors.textSecondary} size={48} />
            <Text style={styles.emptyText}>No resources found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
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
    marginBottom: spacing.md,
  },
  backBtn: { padding: spacing.xs },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text,
  },
  controlsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
    zIndex: 100,
    elevation: 100,
  },
  dropdownWrapper: { flex: 1, position: 'relative' },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
    ...shadows.sm,
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text,
    fontWeight: '600',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    marginTop: spacing.xs,
    ...shadows.md,
    zIndex: 9999,
    elevation: 20,
  },
  dropdownItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemActive: { backgroundColor: colors.primary + '10' },
  dropdownItemText: { fontSize: typography.fontSize.sm, color: colors.text },
  dropdownItemTextActive: { color: colors.primary, fontWeight: '600' },
  list: { flex: 1 },
  listContent: { padding: spacing.lg },

  /* Thumbnail cards */
  thumbCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  thumbImage: { width: '100%', height: 190 },
  thumbBadgeWrap: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  thumbBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  thumbBadgeHtml: {
    backgroundColor: '#2e7d32',
  },
  thumbBadgeText: {
    color: '#fff',
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
  },
  thumbBody: { padding: spacing.md },
  thumbMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  thumbCategory: {
    fontSize: typography.fontSize.xs,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  thumbDuration: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  thumbTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: typography.fontSize.lg * 1.3,
  },
  thumbDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * 1.5,
    marginBottom: spacing.sm,
  },
  thumbFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  readLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.primary,
    fontWeight: '600',
  },

  /* Regular cards */
  resourceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  resourceIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    flexShrink: 0,
  },
  resourceMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryBadge: {
    fontSize: typography.fontSize.xs,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  duration: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  bookmarkBtn: { padding: spacing.xs },
  resourceTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  resourceDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});

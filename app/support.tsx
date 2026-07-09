import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ImageSourcePropType,
  LayoutRectangle,
} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';

const LOCAL_AVATARS: Record<string, ImageSourcePropType> = {
  'local:Besigye_Angel': require('@/assets/counselors/Besigye_Angel.jpg'),
  'local:Bufambu_Flavia': require('@/assets/counselors/Bufambu_Flavia.jpg'),
  'local:Bahati_Micah': require('@/assets/counselors/Bahati_Micah.png.jpg'),
  'local:Jagenda_Zuhrah': require('@/assets/counselors/Jagenda_Zuhrah.jpg'),
  'local:Katumba_Isaac': require('@/assets/counselors/Katumba_Isaac.jpg'),
  'local:Ssebaduka_Peter': require('@/assets/counselors/Ssebaduka_Peter.jpg'),
};

function getAvatarSource(avatarUrl: string): ImageSourcePropType {
  if (avatarUrl?.startsWith('local:')) return LOCAL_AVATARS[avatarUrl] ?? { uri: '' };
  return { uri: avatarUrl };
}
import {
  ArrowLeft,
  Search,
  ArrowUpDown,
  ChevronDown,
  Star,
  MessageCircle,
  Clock,
} from 'lucide-react-native';

const SORT_OPTIONS = [
  { id: 'rating', label: 'Top Rated' },
  { id: 'sessions', label: 'Most Experienced' },
  { id: 'name', label: 'Name A-Z' },
];

const SPECIALTY_FILTERS = [
  'All',
  'Depression',
  'Anxiety',
  'Trauma',
  'Relationships',
  'Grief',
  'Stress',
  'Adolescents',
  'Mood Disorders',
  'Eating Disorders',
];

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={ratingStyles.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          color={n <= Math.round(rating) ? '#F4B400' : colors.border}
          fill={n <= Math.round(rating) ? '#F4B400' : colors.border}
        />
      ))}
      <Text style={ratingStyles.label}>{rating.toFixed(1)}</Text>
    </View>
  );
}

const ratingStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  label: { fontSize: typography.fontSize.sm, color: colors.textSecondary, marginLeft: 4 },
});

export default function SupportScreen() {
  const [counselors, setCounselors] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedSort, setSelectedSort] = useState('rating');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filterBtnLayout, setFilterBtnLayout] = useState<LayoutRectangle | null>(null);
  const [sortBtnLayout, setSortBtnLayout] = useState<LayoutRectangle | null>(null);
  const filterBtnRef = useRef<View>(null);
  const sortBtnRef = useRef<View>(null);

  useEffect(() => {
    fetchCounselors();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [counselors, searchQuery, selectedSpecialty, selectedSort]);

  const fetchCounselors = async () => {
    const { data } = await supabase.from('counselors').select('*');
    if (data) setCounselors(data);
  };

  const applyFilters = () => {
    let result = [...counselors];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.role?.toLowerCase().includes(q) ||
          c.specializations?.some((s: string) => s.toLowerCase().includes(q))
      );
    }

    if (selectedSpecialty !== 'All') {
      result = result.filter((c) =>
        c.specializations?.some((s: string) =>
          s.toLowerCase().includes(selectedSpecialty.toLowerCase())
        )
      );
    }

    result.sort((a, b) => {
      switch (selectedSort) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'sessions':
          return (b.experience_years || 0) - (a.experience_years || 0);
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFiltered(result);
  };

  const openChat = (counselor: any) => {
    router.push({
      pathname: '/counselor-chat',
      params: {
        counselorId: counselor.id,
        counselorName: counselor.name,
        counselorTitle: counselor.title || 'Dr.',
        counselorRole: counselor.role || 'Therapist',
        counselorPhoto: counselor.avatar_url || '',
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Get Support</Text>
          <Text style={styles.subtitle}>Connect with a licensed counselor</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search color={colors.textSecondary} size={20} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or specialty..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Controls */}
      <View style={styles.controlsRow}>
        {/* Specialty filter button */}
        <View
          ref={filterBtnRef}
          style={[styles.dropdownWrapper, { flex: 1.4 }]}
          onLayout={() => {
            filterBtnRef.current?.measureInWindow((x, y, width, height) => {
              setFilterBtnLayout({ x, y, width, height });
            });
          }}
        >
          <TouchableOpacity
            style={styles.dropdownBtn}
            onPress={() => {
              filterBtnRef.current?.measureInWindow((x, y, width, height) => {
                setFilterBtnLayout({ x, y, width, height });
              });
              setShowFilterDropdown(!showFilterDropdown);
              setShowSortDropdown(false);
            }}
          >
            <Text style={styles.dropdownBtnText} numberOfLines={1}>
              {selectedSpecialty === 'All' ? 'Filter' : selectedSpecialty}
            </Text>
            <ChevronDown color={colors.textSecondary} size={15} />
          </TouchableOpacity>
        </View>

        {/* Sort button */}
        <View
          ref={sortBtnRef}
          style={[styles.dropdownWrapper, { flex: 1 }]}
          onLayout={() => {
            sortBtnRef.current?.measureInWindow((x, y, width, height) => {
              setSortBtnLayout({ x, y, width, height });
            });
          }}
        >
          <TouchableOpacity
            style={styles.dropdownBtn}
            onPress={() => {
              sortBtnRef.current?.measureInWindow((x, y, width, height) => {
                setSortBtnLayout({ x, y, width, height });
              });
              setShowSortDropdown(!showSortDropdown);
              setShowFilterDropdown(false);
            }}
          >
            <ArrowUpDown color={colors.primary} size={15} />
            <Text style={styles.dropdownBtnText} numberOfLines={1}>
              {SORT_OPTIONS.find((o) => o.id === selectedSort)?.label}
            </Text>
            <ChevronDown color={colors.textSecondary} size={15} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Counselor list */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        onScrollBeginDrag={() => {
          setShowFilterDropdown(false);
          setShowSortDropdown(false);
        }}
      >
        {filtered.map((counselor) => (
          <TouchableOpacity
            key={counselor.id}
            style={styles.card}
            activeOpacity={0.88}
            onPress={() => openChat(counselor)}
          >
            <View style={styles.cardInner}>
              {/* Photo */}
              <View style={styles.photoWrap}>
                <Image
                  source={getAvatarSource(counselor.avatar_url)}
                  style={styles.photo}
                  resizeMode="cover"
                />
                {counselor.is_available && <View style={styles.onlineDot} />}
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={styles.cardTitle}>{counselor.title || 'Dr.'}</Text>
                <Text style={styles.cardName}>{counselor.name}</Text>
                <Text style={styles.cardRole}>{counselor.role || 'Therapist'}</Text>
                <StarRating rating={counselor.rating || 0} />
                <View style={styles.metaRow}>
                  {counselor.experience_years != null && (
                    <View style={styles.metaBadge}>
                      <Clock size={11} color={colors.primary} />
                      <Text style={styles.metaText}>{counselor.experience_years} yrs</Text>
                    </View>
                  )}
                  {counselor.review_count > 0 && (
                    <Text style={styles.reviewCount}>{counselor.review_count} reviews</Text>
                  )}
                </View>
              </View>
            </View>

            {/* Specialties */}
            {counselor.specializations?.length > 0 && (
              <View style={styles.specialtyRow}>
                {counselor.specializations.slice(0, 3).map((s: string) => (
                  <View key={s} style={styles.specialtyChip}>
                    <Text style={styles.specialtyText}>{s}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* CTA */}
            <TouchableOpacity
              style={[styles.chatBtn, !counselor.is_available && styles.chatBtnDisabled]}
              onPress={() => counselor.is_available && openChat(counselor)}
              activeOpacity={0.8}
            >
              <MessageCircle size={16} color={counselor.is_available ? '#fff' : colors.textSecondary} />
              <Text style={[styles.chatBtnText, !counselor.is_available && styles.chatBtnTextDisabled]}>
                {counselor.is_available ? 'Start Chat' : 'Unavailable'}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <MessageCircle color={colors.textSecondary} size={48} />
            <Text style={styles.emptyText}>No counselors found</Text>
          </View>
        )}
      </ScrollView>

      {/* Filter dropdown overlay — rendered outside ScrollView so it floats above cards */}
      {showFilterDropdown && filterBtnLayout && (
        <View
          style={[
            styles.overlayMenu,
            {
              top: filterBtnLayout.y + filterBtnLayout.height + 4,
              left: filterBtnLayout.x,
              width: filterBtnLayout.width,
            },
          ]}
        >
          <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
            {SPECIALTY_FILTERS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.dropdownItem, selectedSpecialty === s && styles.dropdownItemActive]}
                onPress={() => { setSelectedSpecialty(s); setShowFilterDropdown(false); }}
              >
                <Text style={[styles.dropdownItemText, selectedSpecialty === s && styles.dropdownItemTextActive]}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Sort dropdown overlay */}
      {showSortDropdown && sortBtnLayout && (
        <View
          style={[
            styles.overlayMenu,
            {
              top: sortBtnLayout.y + sortBtnLayout.height + 4,
              left: sortBtnLayout.x,
              width: sortBtnLayout.width,
            },
          ]}
        >
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.dropdownItem, selectedSort === opt.id && styles.dropdownItemActive]}
              onPress={() => { setSelectedSort(opt.id); setShowSortDropdown(false); }}
            >
              <Text style={[styles.dropdownItemText, selectedSort === opt.id && styles.dropdownItemTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  backBtn: { padding: 4, marginRight: spacing.sm },
  headerText: { flex: 1 },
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text,
  },
  controlsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  dropdownWrapper: { position: 'relative' },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: 6,
    ...shadows.sm,
  },
  dropdownBtnText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text,
    fontWeight: '600',
  },
  dropdownItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemActive: { backgroundColor: colors.primary + '12' },
  dropdownItemText: { fontSize: typography.fontSize.sm, color: colors.text },
  dropdownItemTextActive: { color: colors.primary, fontWeight: '600' },
  overlayMenu: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    ...shadows.md,
    zIndex: 9999,
    elevation: 20,
    overflow: 'hidden',
  },
  list: { flex: 1 },
  listContent: { padding: spacing.lg, paddingTop: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  cardInner: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  photoWrap: { position: 'relative' },
  photo: {
    width: 100,
    height: 120,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  info: { flex: 1, justifyContent: 'flex-start' },
  cardTitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  cardName: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: typography.fontSize.xl * 1.2,
    marginBottom: spacing.xs,
  },
  cardRole: {
    fontSize: typography.fontSize.md,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  metaText: { fontSize: typography.fontSize.xs, color: colors.primary, fontWeight: '600' },
  reviewCount: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  specialtyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  specialtyChip: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  specialtyText: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  chatBtnDisabled: { backgroundColor: colors.surfaceLight, borderWidth: 1, borderColor: colors.border },
  chatBtnText: { fontSize: typography.fontSize.sm, fontWeight: '700', color: '#fff' },
  chatBtnTextDisabled: { color: colors.textSecondary },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});

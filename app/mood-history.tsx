import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { ArrowLeft, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react-native';

interface MoodEntry {
  id: string;
  mood_level: number;
  stress_level: number | null;
  emotions: string[];
  activities: string[];
  journal_entry: string | null;
  entry_date: string;
  created_at: string;
}

const MOOD_EMOJIS = ['😢', '😕', '😐', '🙂', '😊'];
const MOOD_LABELS = ['Very Bad', 'Bad', 'Okay', 'Good', 'Great'];

export default function MoodHistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | '7days' | '30days'>('7days');

  useEffect(() => {
    fetchEntries();
  }, [filter]);

  const fetchEntries = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    let query = supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false });

    if (filter === '7days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      query = query.gte('entry_date', sevenDaysAgo.toISOString().split('T')[0]);
    } else if (filter === '30days') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      query = query.gte('entry_date', thirtyDaysAgo.toISOString().split('T')[0]);
    }

    const { data } = await query;
    if (data) setEntries(data);
    setLoading(false);
  };

  const getAverageMood = () => {
    if (entries.length === 0) return 0;
    return entries.reduce((sum, entry) => sum + entry.mood_level, 0) / entries.length;
  };

  const getAverageStress = () => {
    const entriesWithStress = entries.filter((e) => e.stress_level !== null);
    if (entriesWithStress.length === 0) return 0;
    return entriesWithStress.reduce((sum, entry) => sum + (entry.stress_level || 0), 0) / entriesWithStress.length;
  };

  const getMoodTrend = () => {
    if (entries.length < 2) return 'stable';
    const recent = entries.slice(0, Math.min(3, entries.length));
    const older = entries.slice(Math.min(3, entries.length), Math.min(6, entries.length));

    if (older.length === 0) return 'stable';

    const recentAvg = recent.reduce((sum, e) => sum + e.mood_level, 0) / recent.length;
    const olderAvg = older.reduce((sum, e) => sum + e.mood_level, 0) / older.length;

    if (recentAvg > olderAvg + 0.3) return 'improving';
    if (recentAvg < olderAvg - 0.3) return 'declining';
    return 'stable';
  };

  const getTopEmotions = () => {
    const emotionCounts: { [key: string]: number } = {};
    entries.forEach((entry) => {
      entry.emotions.forEach((emotion) => {
        emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
      });
    });
    return Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([emotion]) => emotion);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const avgMood = getAverageMood();
  const avgStress = getAverageStress();
  const trend = getMoodTrend();
  const topEmotions = getTopEmotions();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mood History</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        <View style={styles.filterContainer}>
          {(['7days', '30days', 'all'] as const).map((filterOption) => (
            <TouchableOpacity
              key={filterOption}
              style={[styles.filterButton, filter === filterOption && styles.filterButtonActive]}
              onPress={() => setFilter(filterOption)}
            >
              <Text style={[styles.filterText, filter === filterOption && styles.filterTextActive]}>
                {filterOption === '7days' ? 'Last 7 Days' : filterOption === '30days' ? 'Last 30 Days' : 'All Time'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {!user ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Sign in to view your mood history</Text>
          </View>
        ) : entries.length > 0 ? (
          <>
            <View style={styles.insightsCard}>
              <Text style={styles.insightsTitle}>Insights</Text>
              <View style={styles.insightsGrid}>
                <View style={styles.insightItem}>
                  <Text style={styles.insightLabel}>Average Mood</Text>
                  <Text style={styles.insightValue}>{avgMood.toFixed(1)}</Text>
                  <Text style={styles.insightEmoji}>{MOOD_EMOJIS[Math.round(avgMood) - 1]}</Text>
                </View>
                <View style={styles.insightItem}>
                  <Text style={styles.insightLabel}>Average Stress</Text>
                  <Text style={styles.insightValue}>{avgStress.toFixed(1)}</Text>
                  <Text style={styles.insightSubtext}>Out of 5</Text>
                </View>
                <View style={styles.insightItem}>
                  <Text style={styles.insightLabel}>Trend</Text>
                  <View style={styles.trendContainer}>
                    {trend === 'improving' && <TrendingUp color={colors.success} size={28} />}
                    {trend === 'declining' && <TrendingDown color={colors.error} size={28} />}
                    {trend === 'stable' && <Minus color={colors.textSecondary} size={28} />}
                  </View>
                  <Text style={styles.insightSubtext}>
                    {trend === 'improving' ? 'Improving' : trend === 'declining' ? 'Declining' : 'Stable'}
                  </Text>
                </View>
              </View>

              {topEmotions.length > 0 && (
                <View style={styles.topEmotionsContainer}>
                  <Text style={styles.topEmotionsLabel}>Most Common Emotions</Text>
                  <View style={styles.emotionTags}>
                    {topEmotions.map((emotion) => (
                      <View key={emotion} style={styles.emotionTag}>
                        <Text style={styles.emotionTagText}>{emotion}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>

            <View style={styles.entriesSection}>
              <Text style={styles.sectionTitle}>Entries ({entries.length})</Text>
              {entries.map((entry) => (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <View style={styles.entryDate}>
                      <Calendar color={colors.textSecondary} size={16} />
                      <Text style={styles.entryDateText}>{formatDate(entry.entry_date)}</Text>
                    </View>
                    <View style={styles.entryMood}>
                      <Text style={styles.entryMoodEmoji}>{MOOD_EMOJIS[entry.mood_level - 1]}</Text>
                      <Text style={styles.entryMoodLabel}>{MOOD_LABELS[entry.mood_level - 1]}</Text>
                    </View>
                  </View>

                  {entry.stress_level !== null && (
                    <View style={styles.entryDetail}>
                      <Text style={styles.entryDetailLabel}>Stress Level:</Text>
                      <Text style={styles.entryDetailValue}>{entry.stress_level}/5</Text>
                    </View>
                  )}

                  {entry.emotions.length > 0 && (
                    <View style={styles.entryDetail}>
                      <Text style={styles.entryDetailLabel}>Emotions:</Text>
                      <View style={styles.entryTags}>
                        {entry.emotions.map((emotion) => (
                          <View key={emotion} style={styles.entryTag}>
                            <Text style={styles.entryTagText}>{emotion}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {entry.activities.length > 0 && (
                    <View style={styles.entryDetail}>
                      <Text style={styles.entryDetailLabel}>Activities:</Text>
                      <View style={styles.entryTags}>
                        {entry.activities.map((activity) => (
                          <View key={activity} style={styles.entryTag}>
                            <Text style={styles.entryTagText}>{activity}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {entry.journal_entry && (
                    <View style={styles.entryJournal}>
                      <Text style={styles.entryJournalText} numberOfLines={3}>
                        {entry.journal_entry}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </>
        ) : loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Loading...</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No mood entries found</Text>
            <Text style={styles.emptySubtext}>Start tracking your mood to see insights</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  headerSpacer: {
    width: 40,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filterButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterButtonActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  insightsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  insightsTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  insightsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  insightItem: {
    flex: 1,
    alignItems: 'center',
  },
  insightLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  insightValue: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  insightEmoji: {
    fontSize: 24,
  },
  insightSubtext: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  trendContainer: {
    marginVertical: spacing.xs,
  },
  topEmotionsContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  topEmotionsLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emotionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  emotionTag: {
    backgroundColor: colors.primary + '20',
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  emotionTagText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary,
    fontWeight: '600',
  },
  entriesSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  entryDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  entryDateText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  entryMood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  entryMoodEmoji: {
    fontSize: 20,
  },
  entryMoodLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.text,
  },
  entryDetail: {
    marginTop: spacing.sm,
  },
  entryDetailLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  entryDetailValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text,
    fontWeight: '500',
  },
  entryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  entryTag: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  entryTagText: {
    fontSize: typography.fontSize.xs,
    color: colors.text,
  },
  entryJournal: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  entryJournalText: {
    fontSize: typography.fontSize.sm,
    color: colors.text,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});

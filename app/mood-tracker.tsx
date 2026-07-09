import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { Heart, TrendingUp, ArrowLeft } from 'lucide-react-native';

const MOOD_OPTIONS = [
  { emoji: '😢', label: 'Very Bad', value: 1 },
  { emoji: '😕', label: 'Bad', value: 2 },
  { emoji: '😐', label: 'Okay', value: 3 },
  { emoji: '🙂', label: 'Good', value: 4 },
  { emoji: '😊', label: 'Great', value: 5 },
];

const EMOTION_TAGS = [
  'Happy', 'Sad', 'Anxious', 'Calm', 'Stressed',
  'Grateful', 'Tired', 'Energetic', 'Angry', 'Peaceful',
];

const ACTIVITY_TAGS = [
  'Exercise', 'Work', 'Social', 'Sleep', 'Meditation',
  'Reading', 'Music', 'Outdoors', 'Cooking', 'Gaming',
];

export default function MoodTrackerScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [moodLevel, setMoodLevel] = useState<number | null>(null);
  const [stressLevel, setStressLevel] = useState<number | null>(null);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [journalEntry, setJournalEntry] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentEntries, setRecentEntries] = useState<any[]>([]);

  useEffect(() => {
    fetchRecentEntries();
  }, []);

  const fetchRecentEntries = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false })
      .limit(7);

    if (data) setRecentEntries(data);
  };

  const toggleTag = (tag: string, list: string[], setList: (list: string[]) => void) => {
    if (list.includes(tag)) {
      setList(list.filter((t) => t !== tag));
    } else {
      setList([...list, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!user || !moodLevel) return;

    setLoading(true);
    const { error } = await supabase.from('mood_entries').insert({
      user_id: user.id,
      mood_level: moodLevel,
      stress_level: stressLevel,
      emotions: selectedEmotions,
      journal_entry: journalEntry || null,
      activities: selectedActivities,
    });

    setLoading(false);

    if (!error) {
      setMoodLevel(null);
      setStressLevel(null);
      setSelectedEmotions([]);
      setSelectedActivities([]);
      setJournalEntry('');
      fetchRecentEntries();
    }
  };

  const averageMood = recentEntries.length > 0
    ? (recentEntries.reduce((sum, entry) => sum + entry.mood_level, 0) / recentEntries.length).toFixed(1)
    : '0';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={colors.text} size={22} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Mood Tracker</Text>
            <Text style={styles.headerSubtitle}>Track your daily emotions and patterns</Text>
          </View>
        </View>
      </View>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>

      {recentEntries.length > 0 && (
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Heart color={colors.primary} size={24} />
            <Text style={styles.statValue}>{averageMood}</Text>
            <Text style={styles.statLabel}>7-Day Average</Text>
          </View>
          <View style={styles.statItem}>
            <TrendingUp color={colors.accent} size={24} />
            <Text style={styles.statValue}>{recentEntries.length}</Text>
            <Text style={styles.statLabel}>Entries Logged</Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How do you feel today?</Text>
        <View style={styles.moodGrid}>
          {MOOD_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.moodOption,
                moodLevel === option.value && styles.moodOptionSelected,
              ]}
              onPress={() => setMoodLevel(option.value)}
            >
              <Text style={styles.moodEmoji}>{option.emoji}</Text>
              <Text style={styles.moodLabel}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stress Level</Text>
        <View style={styles.moodGrid}>
          {[1, 2, 3, 4, 5].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.stressOption,
                stressLevel === level && styles.stressOptionSelected,
                { backgroundColor: colors.moodColors[level as keyof typeof colors.moodColors] + '20' },
              ]}
              onPress={() => setStressLevel(level)}
            >
              <Text style={styles.stressValue}>{level}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emotions</Text>
        <View style={styles.tagGrid}>
          {EMOTION_TAGS.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tag,
                selectedEmotions.includes(tag) && styles.tagSelected,
              ]}
              onPress={() => toggleTag(tag, selectedEmotions, setSelectedEmotions)}
            >
              <Text
                style={[
                  styles.tagText,
                  selectedEmotions.includes(tag) && styles.tagTextSelected,
                ]}
              >
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activities</Text>
        <View style={styles.tagGrid}>
          {ACTIVITY_TAGS.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tag,
                selectedActivities.includes(tag) && styles.tagSelected,
              ]}
              onPress={() => toggleTag(tag, selectedActivities, setSelectedActivities)}
            >
              <Text
                style={[
                  styles.tagText,
                  selectedActivities.includes(tag) && styles.tagTextSelected,
                ]}
              >
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Journal Entry (Optional)</Text>
        <TextInput
          style={styles.journalInput}
          multiline
          numberOfLines={4}
          placeholder="Write about your day..."
          placeholderTextColor={colors.textSecondary}
          value={journalEntry}
          onChangeText={setJournalEntry}
        />
      </View>

      <Button
        title="Save Entry"
        onPress={handleSubmit}
        loading={loading}
        disabled={!moodLevel}
        fullWidth
      />

      <View style={styles.buttonSpacing} />

      <Button
        title="View History"
        onPress={() => router.push('/mood-history')}
        variant="outline"
        fullWidth
      />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  moodOption: {
    flex: 1,
    minWidth: 64,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  moodLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text,
  },
  stressOption: {
    flex: 1,
    minWidth: 56,
    height: 56,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  stressOptionSelected: {
    borderColor: colors.primary,
  },
  stressValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tagSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.text,
  },
  tagTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  journalInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  buttonSpacing: {
    height: spacing.md,
  },
});

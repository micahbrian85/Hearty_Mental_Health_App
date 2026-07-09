import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { Activity, Heart, BookOpen, Users, Phone, CircleAlert as AlertCircle } from 'lucide-react-native';

const MOOD_EMOJIS = ['😢', '😕', '😐', '🙂', '😊'];

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [greeting, setGreeting] = useState('Hello');
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const quickActions = [
    {
      title: 'Self-Assessment',
      subtitle: 'Check your mental health',
      icon: Activity,
      color: colors.primary,
      onPress: () => router.push('/assess'),
    },
    {
      title: 'Mood Tracker',
      subtitle: 'Log your daily mood',
      icon: Heart,
      color: colors.accent,
      onPress: () => router.push('/mood-tracker'),
    },
    {
      title: 'Resources',
      subtitle: 'Learn and grow',
      icon: BookOpen,
      color: colors.secondary,
      onPress: () => router.push('/resources'),
    },
    {
      title: 'Community',
      subtitle: 'Connect with others',
      icon: Users,
      color: colors.info,
      onPress: () => router.push('/community'),
    },
    {
      title: 'Get Support',
      subtitle: 'Talk to a counselor',
      icon: Phone,
      color: colors.warning,
      onPress: () => router.push('/support'),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.userName}>{user?.user_metadata?.display_name || 'Friend'}</Text>
        </View>

        <View style={styles.moodCheckIn}>
          <Text style={styles.sectionTitle}>How are you feeling today?</Text>
          <View style={styles.moodSelector}>
            {MOOD_EMOJIS.map((emoji, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.moodButton,
                  selectedMood === index + 1 && styles.moodButtonSelected,
                ]}
                onPress={() => setSelectedMood(index + 1)}
              >
                <Text style={styles.moodEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={action.onPress}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                  <Icon color={action.color} size={24} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.sosButton} activeOpacity={0.9} onPress={() => router.push('/emergency-call')}>
        <AlertCircle color="#FFFFFF" size={24} />
        <Text style={styles.sosText}>SOS</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: '700',
    color: colors.text,
  },
  moodCheckIn: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: spacing.xs,
  },
  moodButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  moodEmoji: {
    fontSize: 24,
  },
  quickActions: {
    marginBottom: spacing.xl,
  },
  actionCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  actionSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  sosButton: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  sosText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: spacing.xs,
  },
});

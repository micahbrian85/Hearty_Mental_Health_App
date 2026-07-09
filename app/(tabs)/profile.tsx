import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { User, Bell, Moon, Shield, HelpCircle, LogOut, Settings } from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user!.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
      setDarkMode(data.preferences?.dark_mode ?? true);
      setNotifications(data.preferences?.notifications ?? true);
    }
  };

  const updatePreferences = async (key: string, value: boolean) => {
    if (!user) return;

    const newPreferences = {
      ...profile?.preferences,
      [key]: value,
    };

    await supabase
      .from('profiles')
      .update({ preferences: newPreferences })
      .eq('id', user.id);
  };

  const handleDarkModeToggle = (value: boolean) => {
    setDarkMode(value);
    updatePreferences('dark_mode', value);
  };

  const handleNotificationsToggle = (value: boolean) => {
    setNotifications(value);
    updatePreferences('notifications', value);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/auth/sign-in');
  };

  const menuItems = [
    {
      icon: Bell,
      label: 'Notifications',
      value: notifications,
      onToggle: handleNotificationsToggle,
      hasToggle: true,
    },
    {
      icon: Moon,
      label: 'Dark Mode',
      value: darkMode,
      onToggle: handleDarkModeToggle,
      hasToggle: true,
    },
    {
      icon: Shield,
      label: 'Privacy & Security',
      onPress: () => {},
    },
    {
      icon: HelpCircle,
      label: 'Help & Support',
      onPress: () => {},
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <User color={colors.text} size={48} />
        </View>
        <Text style={styles.userName}>{profile?.display_name || 'User'}</Text>
        {profile?.is_anonymous && (
          <Text style={styles.anonymousBadge}>Anonymous Mode</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              disabled={item.hasToggle}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIcon}>
                  <Icon color={colors.primary} size={20} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              {item.hasToggle ? (
                <Switch
                  value={item.value}
                  onValueChange={item.onToggle}
                  trackColor={{ false: colors.surfaceLight, true: colors.primary }}
                  thumbColor={colors.text}
                />
              ) : (
                <Settings color={colors.textSecondary} size={20} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <LogOut color={colors.error} size={20} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Hearty v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  userName: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  anonymousBadge: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuLabel: {
    fontSize: typography.fontSize.md,
    color: colors.text,
    fontWeight: '500',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '20',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  signOutText: {
    fontSize: typography.fontSize.md,
    color: colors.error,
    fontWeight: '600',
  },
  version: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

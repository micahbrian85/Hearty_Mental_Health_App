import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { Phone, X, PhoneCall, Shield } from 'lucide-react-native';

const EMERGENCY_NUMBER = '0771838807';

export default function EmergencyCallScreen() {
  const handleCall = () => {
    const phoneUrl = Platform.select({
      ios: `tel:${EMERGENCY_NUMBER}`,
      android: `tel:${EMERGENCY_NUMBER}`,
      default: `tel:${EMERGENCY_NUMBER}`,
    });
    Linking.openURL(phoneUrl);
  };

  return (
    <View style={styles.container}>
      {/* Close button */}
      <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()} activeOpacity={0.8}>
        <X color="#fff" size={24} />
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.iconRing}>
          <View style={styles.iconInner}>
            <Shield color="#fff" size={40} />
          </View>
        </View>

        <Text style={styles.title}>Emergency Hotline</Text>
        <Text style={styles.subtitle}>
          You are not alone. Help is available 24/7.
        </Text>

        <View style={styles.numberCard}>
          <PhoneCall color={colors.error} size={20} />
          <Text style={styles.numberText}>{EMERGENCY_NUMBER}</Text>
        </View>

        <Text style={styles.description}>
          If you or someone you know is in immediate danger or experiencing a mental health crisis, please reach out. Trained counselors are ready to help.
        </Text>

        {/* Call button */}
        <TouchableOpacity style={styles.callBtn} onPress={handleCall} activeOpacity={0.85}>
          <Phone color="#fff" size={24} />
          <Text style={styles.callBtnText}>Call Now</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.cancelBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>
        All calls are confidential and free of charge.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.xxl,
    right: spacing.lg,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(211, 47, 47, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  numberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  numberText: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 1.5,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: typography.fontSize.sm * 1.7,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: borderRadius.full,
    gap: spacing.sm,
    width: '100%',
    ...shadows.lg,
  },
  callBtnText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: '#fff',
  },
  cancelBtn: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelBtnText: {
    fontSize: typography.fontSize.md,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },
  footer: {
    textAlign: 'center',
    fontSize: typography.fontSize.xs,
    color: 'rgba(255,255,255,0.4)',
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});

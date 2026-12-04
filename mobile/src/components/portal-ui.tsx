import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ScrollViewProps,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';

import { BrandColors } from '@/constants/theme';

export function AppText({ style, ...props }: TextProps) {
  return <Text {...props} style={[{ color: BrandColors.text, fontFamily: 'JakartaRegular' }, style]} />;
}

export function Screen({
  title,
  subtitle,
  children,
  contentContainerStyle,
  ...scrollProps
}: ScrollViewProps & { title: string; subtitle: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        {...scrollProps}
        contentContainerStyle={[styles.content, contentContainerStyle]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image source={require('@/assets/images/yanga-seal.png')} style={styles.brandLogo} resizeMode="contain" />
            <View style={styles.brandTextBlock}>
              <AppText style={styles.brandName}>YANGA ASSET</AppText>
              <AppText style={styles.brandCaption}>REQUESTER PORTAL</AppText>
            </View>
          </View>
          <View style={styles.headerRule} />
          <AppText style={styles.pageTitle}>{title}</AppText>
          <AppText style={styles.pageSubtitle}>{subtitle}</AppText>
        </View>
        {children}
        <AppText style={styles.footer}>DR. YANGA&apos;S COLLEGES, INC. · BOCAUE, BULACAN</AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  maxLength,
  autoCapitalize,
  ...props
}: TextInputProps & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
}) {
  return (
    <View style={styles.field}>
      <AppText style={styles.fieldLabel}>{label}</AppText>
      <TextInput
        {...props}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        multiline={multiline}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize ?? (keyboardType === 'email-address' ? 'none' : 'sentences')}
        style={[styles.input, multiline && styles.multiline, props.style]}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
}

export function Surface({ children, style, ...props }: ViewProps) {
  return <View {...props} style={[styles.surface, style]}>{children}</View>;
}

export function MetricCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <View style={styles.metricCard}>
      <AppText style={styles.metricValue}>{value}</AppText>
      <AppText style={styles.metricLabel}>{label}</AppText>
      {note ? <AppText style={styles.metricNote}>{note}</AppText> : null}
    </View>
  );
}

export function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeading}>
      <AppText style={styles.sectionTitle}>{title}</AppText>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button">
          <AppText style={styles.sectionAction}>{action}</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ActionButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  secondary = false,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary && styles.secondaryButton,
        pressed && !disabled && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}>
      <AppText style={[styles.actionText, secondary && styles.secondaryActionText]}>
        {loading ? 'Please wait…' : title}
      </AppText>
    </Pressable>
  );
}

export function Notice({ message, tone = 'error' }: { message: string; tone?: 'error' | 'info' | 'success' }) {
  const toneStyle = tone === 'error'
    ? styles.errorNotice
    : tone === 'success'
      ? styles.successNotice
      : styles.infoNotice;
  return <AppText accessibilityRole={tone === 'error' ? 'alert' : 'text'} style={[styles.notice, toneStyle]}>{message}</AppText>;
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.centerState}>
      <AppText style={styles.mutedText}>{label}</AppText>
    </View>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.emptyState}>
      <SymbolView
        name={{ ios: 'tray', android: 'inbox', web: 'inbox' }}
        tintColor={BrandColors.navy}
        size={25}
      />
      <AppText style={styles.emptyTitle}>{title}</AppText>
      <AppText style={styles.mutedText}>{description}</AppText>
    </View>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone = /approved|issued|returned|closed|verified|complete|read/i.test(status)
    ? styles.statusGood
    : /reject|cancel|overdue|correction/i.test(status)
      ? styles.statusBad
      : /pending|review|submitted|information|pickup|progress/i.test(status)
        ? styles.statusWaiting
        : styles.statusNeutral;
  return <AppText style={[styles.statusPill, tone]}>{status}</AppText>;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' }).format(date);
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BrandColors.background },
  content: { flexGrow: 1, gap: 16, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 22 },
  header: {
    overflow: 'hidden',
    borderRadius: 22,
    backgroundColor: BrandColors.navyDeep,
    padding: 18,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#FFFFFF', padding: 3 },
  brandTextBlock: { gap: 2 },
  brandName: { color: '#FFFFFF', fontFamily: 'JakartaExtraBold', fontSize: 13, letterSpacing: 0.4 },
  brandCaption: { color: '#C3CDF7', fontFamily: 'JakartaBold', fontSize: 8, letterSpacing: 1.15 },
  headerRule: { height: 1, marginTop: 14, marginBottom: 13, backgroundColor: 'rgba(255,255,255,0.16)' },
  pageTitle: { color: '#FFFFFF', fontFamily: 'JakartaExtraBold', fontSize: 22, lineHeight: 29 },
  pageSubtitle: { marginTop: 4, color: '#DCE4FF', fontFamily: 'JakartaRegular', fontSize: 11, lineHeight: 17 },
  surface: {
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: 16,
    shadowColor: '#152866',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  field: { gap: 6 },
  fieldLabel: { color: BrandColors.text, fontFamily: 'JakartaBold', fontSize: 11 },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#DCE3ED',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: BrandColors.text,
    fontFamily: 'JakartaRegular',
    fontSize: 12,
  },
  multiline: { minHeight: 90, paddingTop: 12 },
  metricCard: {
    flex: 1,
    minWidth: 120,
    gap: 5,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: 14,
  },
  metricValue: { color: BrandColors.navy, fontFamily: 'JakartaExtraBold', fontSize: 23 },
  metricLabel: { color: BrandColors.text, fontFamily: 'JakartaBold', fontSize: 10 },
  metricNote: { color: BrandColors.textSecondary, fontFamily: 'JakartaRegular', fontSize: 9, lineHeight: 14 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionTitle: { color: BrandColors.text, fontFamily: 'JakartaBold', fontSize: 15 },
  sectionAction: { color: BrandColors.navy, fontFamily: 'JakartaBold', fontSize: 11 },
  actionButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: BrandColors.gold,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  secondaryButton: { borderWidth: 1, borderColor: '#D6DDF4', backgroundColor: '#FFFFFF' },
  actionText: { color: BrandColors.navyDeep, fontFamily: 'JakartaBold', fontSize: 12 },
  secondaryActionText: { color: BrandColors.navy },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.55 },
  notice: { borderRadius: 12, padding: 12, fontFamily: 'JakartaMedium', fontSize: 11, lineHeight: 17 },
  errorNotice: { borderWidth: 1, borderColor: '#FECACA', backgroundColor: '#FEF2F2', color: '#B91C1C' },
  infoNotice: { borderWidth: 1, borderColor: '#C7D2FE', backgroundColor: '#EEF2FF', color: '#1E3A8A' },
  successNotice: { borderWidth: 1, borderColor: '#A7F3D0', backgroundColor: '#ECFDF5', color: '#047857' },
  centerState: { minHeight: 120, alignItems: 'center', justifyContent: 'center' },
  emptyState: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 18 },
  emptyTitle: { color: BrandColors.text, fontFamily: 'JakartaBold', fontSize: 13, textAlign: 'center' },
  mutedText: { color: BrandColors.textSecondary, fontFamily: 'JakartaRegular', fontSize: 11, lineHeight: 17, textAlign: 'center' },
  statusPill: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 5,
    fontFamily: 'JakartaBold',
    fontSize: 9,
  },
  statusGood: { backgroundColor: '#DCFCE7', color: '#166534' },
  statusBad: { backgroundColor: '#FEE2E2', color: '#991B1B' },
  statusWaiting: { backgroundColor: '#FEF3C7', color: '#92400E' },
  statusNeutral: { backgroundColor: '#E2E8F0', color: '#475569' },
  footer: { paddingVertical: 8, color: '#94A3B8', fontFamily: 'JakartaMedium', fontSize: 8, letterSpacing: 0.5, textAlign: 'center' },
});

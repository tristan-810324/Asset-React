import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';

import { useSession } from '@/auth/session';
import { BrandColors } from '@/constants/theme';

export default function BrandLoginScreen() {
  const router = useRouter();
  const { user, loading: sessionLoading, signInWithPassword, error: sessionError } = useSession();
  const [fontsLoaded] = useFonts({
    JakartaRegular: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
    JakartaMedium: require('@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf'),
    JakartaSemiBold: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
    JakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
    JakartaExtraBold: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const font = (family: string) => (fontsLoaded ? { fontFamily: family } : undefined);

  useEffect(() => {
    if (!sessionLoading && user) router.replace('/(requester)/(tabs)');
  }, [router, sessionLoading, user]);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setFormMessage('Enter your email address and password to continue.');
      return;
    }

    setFormMessage('');
    setIsSubmitting(true);
    try {
      await signInWithPassword(email, password);
      router.replace('/(requester)/(tabs)');
    } catch (reason) {
      setFormMessage(reason instanceof Error ? reason.message : 'Hindi makapag-sign in. Subukan ulit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ImageBackground
            source={require('@/assets/images/campus-hero.jpg')}
            imageStyle={styles.heroImage}
            style={styles.hero}>
            <View style={styles.heroOverlay} />
            <View style={styles.heroContent}>
              <View style={styles.brandLockup}>
                <Image
                  source={require('@/assets/images/yanga-seal.png')}
                  style={styles.seal}
                  resizeMode="contain"
                  accessibilityLabel="Dr. Yanga's Colleges seal"
                />
                <View style={styles.brandDivider} />
                <Image
                  source={require('@/assets/images/asset-icon.png')}
                  style={styles.assetLogo}
                  resizeMode="contain"
                  accessibilityLabel="ASSET logo"
                />
              </View>

              <View style={styles.heroCopy}>
                <View style={styles.systemBadge}>
                  <View style={styles.statusDot} />
                  <Text style={[styles.systemBadgeText, font('JakartaBold')]}>ASSET CAMPUS SYSTEM</Text>
                </View>
                <Text style={[styles.heroTitle, font('JakartaExtraBold')]}>Welcome back</Text>
                <Text style={[styles.heroSubtitle, font('JakartaMedium')]}>
                  Your campus equipment, requests, and returns — all in one place.
                </Text>
              </View>
            </View>
          </ImageBackground>

          <View style={styles.loginCard}>
            <View style={styles.cardHeading}>
              <View style={styles.headingMark} />
              <View style={styles.headingCopy}>
                <Text style={[styles.cardTitle, font('JakartaExtraBold')]}>Sign in</Text>
                <Text style={[styles.cardSubtitle, font('JakartaRegular')]}>
                  Use your school account to continue.
                </Text>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, font('JakartaSemiBold')]}>EMAIL ADDRESS</Text>
              <View style={[styles.inputShell, emailFocused && styles.inputShellFocused]}>
                <SymbolView
                  name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                  size={19}
                  tintColor={BrandColors.navy}
                />
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    setFormMessage('');
                  }}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  style={[styles.input, font('JakartaMedium')]}
                  placeholder="name@school.edu.ph"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  accessibilityLabel="Email address"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, font('JakartaSemiBold')]}>PASSWORD</Text>
              <View style={[styles.inputShell, passwordFocused && styles.inputShellFocused]}>
                <SymbolView
                  name={{ ios: 'lock', android: 'lock', web: 'lock' }}
                  size={19}
                  tintColor={BrandColors.navy}
                />
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setFormMessage('');
                  }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  style={[styles.input, font('JakartaMedium')]}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  textContentType="password"
                  autoComplete="current-password"
                  autoCapitalize="none"
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleSignIn}
                  accessibilityLabel="Password"
                />
                <Pressable
                  onPress={() => setShowPassword((visible) => !visible)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
                  <SymbolView
                    name={{
                      ios: showPassword ? 'eye.slash' : 'eye',
                      android: showPassword ? 'visibility_off' : 'visibility',
                      web: showPassword ? 'visibility_off' : 'visibility',
                    }}
                    size={20}
                    tintColor={BrandColors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              style={styles.forgotPassword}
              onPress={() => setFormMessage('Password reset is not connected in the mobile app yet.')}
              accessibilityRole="button">
              <Text style={[styles.forgotPasswordText, font('JakartaBold')]}>Forgot password?</Text>
            </Pressable>

            {sessionError && !formMessage ? (
              <Text style={[styles.formMessage, font('JakartaMedium')]} accessibilityLiveRegion="polite">
                {sessionError}
              </Text>
            ) : null}
            {formMessage ? (
              <Text style={[styles.formMessage, font('JakartaMedium')]} accessibilityLiveRegion="polite">
                {formMessage}
              </Text>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.signInButton, pressed && styles.signInButtonPressed]}
              onPress={handleSignIn}
              disabled={isSubmitting || sessionLoading}
              accessibilityRole="button">
              {isSubmitting
                ? <ActivityIndicator color={BrandColors.navyDeep} />
                : <>
                  <Text style={[styles.signInButtonText, font('JakartaBold')]}>Sign in</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    size={19}
                    tintColor={BrandColors.navyDeep}
                  />
                </>}
            </Pressable>

            <View style={styles.securityNote}>
              <SymbolView
                name={{
                  ios: 'checkmark.shield',
                  android: 'verified_user',
                  web: 'verified_user',
                }}
                size={16}
                tintColor={BrandColors.navy}
              />
              <Text style={[styles.securityText, font('JakartaMedium')]}>
                Secure access for authorized school personnel
              </Text>
            </View>
          </View>

          <Text style={[styles.footer, font('JakartaMedium')]}>
            DR. YANGA&apos;S COLLEGES, INC.  ·  BOCAUE, BULACAN
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BrandColors.background,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 18,
  },
  hero: {
    height: 330,
    backgroundColor: BrandColors.navyDeep,
  },
  heroImage: {
    opacity: 0.9,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(21, 40, 102, 0.76)',
  },
  heroContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 48,
  },
  brandLockup: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  seal: {
    width: 43,
    height: 43,
  },
  brandDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#E2E8F0',
  },
  assetLogo: {
    width: 62,
    height: 43,
  },
  heroCopy: {
    gap: 8,
  },
  systemBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderColor: 'rgba(249,204,80,0.48)',
    borderWidth: 1,
    borderRadius: 99,
    backgroundColor: 'rgba(21,40,102,0.46)',
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: BrandColors.gold,
  },
  systemBadgeText: {
    color: BrandColors.gold,
    fontSize: 9,
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 39,
  },
  heroSubtitle: {
    maxWidth: 330,
    color: '#E0E7FF',
    fontSize: 13,
    lineHeight: 20,
  },
  loginCard: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
    marginTop: -25,
    borderRadius: 26,
    backgroundColor: BrandColors.surface,
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 22,
    shadowColor: BrandColors.navyDeep,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 7,
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  headingMark: {
    width: 4,
    height: 43,
    borderRadius: 2,
    backgroundColor: BrandColors.gold,
  },
  headingCopy: {
    gap: 2,
  },
  cardTitle: {
    color: BrandColors.text,
    fontSize: 23,
  },
  cardSubtitle: {
    color: BrandColors.textSecondary,
    fontSize: 12,
  },
  fieldGroup: {
    gap: 8,
    marginBottom: 16,
  },
  fieldLabel: {
    color: '#334155',
    fontSize: 10,
    letterSpacing: 0.8,
  },
  inputShell: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderColor: BrandColors.border,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
  },
  inputShellFocused: {
    borderColor: BrandColors.navy,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    height: '100%',
    color: BrandColors.text,
    fontSize: 13,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
    marginTop: -3,
    marginBottom: 14,
  },
  forgotPasswordText: {
    color: BrandColors.navy,
    fontSize: 11,
  },
  formMessage: {
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    color: '#854D0E',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 11,
    lineHeight: 16,
  },
  signInButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 15,
    backgroundColor: BrandColors.gold,
  },
  signInButtonPressed: {
    backgroundColor: BrandColors.goldHover,
    transform: [{ scale: 0.99 }],
  },
  signInButtonText: {
    color: BrandColors.navyDeep,
    fontSize: 13,
    letterSpacing: 0.4,
  },
  securityNote: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 17,
  },
  securityText: {
    color: BrandColors.textSecondary,
    fontSize: 10,
  },
  footer: {
    marginTop: 19,
    paddingHorizontal: 16,
    color: '#64748B',
    textAlign: 'center',
    fontSize: 9,
    letterSpacing: 0.7,
  },
});

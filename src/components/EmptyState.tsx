import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Animated,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Colors } from '../theme/colors';
import { LockIcon, VideoIcon } from './icons';

interface EmptyStateProps {
  permissionGranted: boolean;
  loading: boolean;
  onRefresh: () => void;
}

export default function EmptyState({
  permissionGranted,
  loading,
  onRefresh,
}: EmptyStateProps) {
  const { t } = useTranslation();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!loading) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [loading, shimmerAnim]);

  const handleOpenSettings = useCallback(async () => {
    try {
      if (Platform.OS === 'ios') {
        await Linking.openURL('app-settings:');
      } else {
        await Linking.openSettings();
      }
    } catch {
      Alert.alert(
        t('empty.settingsAlertTitle'),
        t('empty.settingsAlertMessage'),
      );
    }
  }, [t]);

  if (loading) {
    const shimmerOpacity = shimmerAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.25, 0.6],
    });

    return (
      <View style={styles.container}>
        <Animated.View style={[styles.iconCircle, { opacity: shimmerOpacity }]}>
          <View style={styles.shimmerIcon} />
        </Animated.View>
        <Animated.View
          style={[styles.shimmerBar, { opacity: shimmerOpacity }]}
        />
        <Animated.View
          style={[
            styles.shimmerBar,
            styles.shimmerShort,
            { opacity: shimmerOpacity },
          ]}
        />
      </View>
    );
  }

  if (!permissionGranted) {
    return (
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <LockIcon size={34} color={Colors.textSecondary} />
        </View>
        <Text style={styles.title}>{t('empty.permissionTitle')}</Text>
        <Text style={styles.subtitle}>{t('empty.permissionSubtitle')}</Text>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={handleOpenSettings}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{t('empty.openSettings')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <VideoIcon size={36} color={Colors.textSecondary} />
      </View>
      <Text style={styles.title}>{t('empty.noVideosTitle')}</Text>
      <Text style={styles.subtitle}>{t('empty.noVideosSubtitle')}</Text>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={onRefresh}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{t('empty.scanAgain')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  title: {
    fontSize: 19,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 26,
  },
  button: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 26,
    paddingVertical: 12,
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  pressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  shimmerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: Colors.surfaceElevated,
  },
  shimmerBar: {
    height: 13,
    width: 200,
    backgroundColor: Colors.surface,
    borderRadius: 7,
    marginTop: 8,
  },
  shimmerShort: {
    width: 140,
  },
});

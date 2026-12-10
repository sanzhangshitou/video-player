import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../theme/colors';
import { SEEK_STEP_SECONDS } from '../theme/constants';
import type { VideoResizeMode } from '../hooks/useVideoPlayback';
import SeekBar from './SeekBar';
import {
  AspectIcon,
  ChevronLeftIcon,
  PauseIcon,
  PlayIcon,
  SeekStepIcon,
  SkipIcon,
  SpeakerIcon,
} from './icons';

interface PlayerControlsProps {
  title: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  volume: number;
  ended: boolean;
  visible: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  resizeMode: VideoResizeMode;
  onBack: () => void;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onSpeed: () => void;
  onToggleMute: () => void;
  onToggleResizeMode: () => void;
  onInteraction: () => void;
}

function formatRate(rate: number): string {
  return `${Number.isInteger(rate) ? rate.toFixed(0) : rate}×`;
}

export default function PlayerControls({
  title,
  isPlaying,
  currentTime,
  duration,
  rate,
  volume,
  ended,
  visible,
  hasPrev,
  hasNext,
  resizeMode,
  onBack,
  onPlayPause,
  onSeek,
  onPrev,
  onNext,
  onSpeed,
  onToggleMute,
  onToggleResizeMode,
  onInteraction,
}: PlayerControlsProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const opacity = useRef(new Animated.Value(1)).current;

  const compact = width < 360;
  const playSize = compact ? 42 : 46;
  const stepSize = compact ? 32 : 36;
  const smallSize = compact ? 22 : 24;
  const sideWidth = compact ? 42 : 46;
  const transportGap = compact ? 2 : 4;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  const handleSeekBack = useCallback(() => {
    onSeek(Math.max(0, currentTime - SEEK_STEP_SECONDS));
  }, [onSeek, currentTime]);

  const handleSeekForward = useCallback(() => {
    onSeek(Math.min(duration, currentTime + SEEK_STEP_SECONDS));
  }, [onSeek, duration, currentTime]);

  const activeStyle = rate !== 1 ? styles.pillActive : undefined;

  return (
    <View
      style={styles.container}
      pointerEvents={visible ? 'box-none' : 'none'}
    >
      <Animated.View
        style={[
          styles.topBar,
          {
            opacity,
            paddingTop: insets.top + 6,
            paddingLeft: Math.max(16, insets.left),
            paddingRight: Math.max(16, insets.right),
          },
        ]}
        pointerEvents="box-none"
        onTouchStart={onInteraction}
      >
        <Pressable
          onPress={onBack}
          style={styles.glassButton}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('player.back')}
        >
          <ChevronLeftIcon size={20} color={Colors.textPrimary} />
        </Pressable>

        <View style={styles.titleWrap}>
          <View style={styles.titlePill}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onToggleResizeMode}
          style={styles.glassButton}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            resizeMode === 'contain'
              ? t('player.aspectFill')
              : t('player.aspectFit')
          }
        >
          <AspectIcon size={18} color={Colors.textPrimary} />
        </Pressable>
      </Animated.View>

      <Animated.View
        style={[styles.centerWrap, { opacity }]}
        pointerEvents="box-none"
      >
        {!isPlaying && (
          <View style={styles.centerContent}>
            <Pressable
              onPress={onPlayPause}
              style={styles.centerButton}
              accessibilityRole="button"
              accessibilityLabel={t('player.play')}
            >
              <PlayIcon size={26} color={Colors.black} />
            </Pressable>
            {ended && (
              <Text style={styles.replayText}>{t('player.replay')}</Text>
            )}
          </View>
        )}
      </Animated.View>

      <Animated.View
        style={[
          styles.bottomWrap,
          {
            opacity,
            paddingLeft: Math.max(12, insets.left),
            paddingRight: Math.max(12, insets.right),
            paddingBottom: Math.max(10, insets.bottom),
          },
        ]}
        onTouchStart={onInteraction}
      >
        <View style={styles.panel}>
          <SeekBar
            currentTime={currentTime}
            duration={duration}
            onSeek={onSeek}
            onInteraction={onInteraction}
          />

          <View style={styles.controlRow}>
            <View style={[styles.side, { width: sideWidth }]}>
              <Pressable
                onPress={onSpeed}
                style={({ pressed }) => [
                  styles.pill,
                  activeStyle,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('player.speed')}
              >
                <Text
                  style={[styles.pillText, rate !== 1 && styles.pillTextActive]}
                >
                  {formatRate(rate)}
                </Text>
              </Pressable>
            </View>

            <View style={[styles.transport, { gap: transportGap }]}>
              <Pressable
                onPress={onPrev}
                disabled={!hasPrev}
                style={({ pressed }) => [
                  styles.smallButton,
                  !hasPrev && styles.disabled,
                  pressed && styles.pressed,
                ]}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('player.previous')}
              >
                <SkipIcon
                  direction="prev"
                  size={smallSize - 6}
                  color={Colors.textPrimary}
                />
              </Pressable>

              <Pressable
                onPress={handleSeekBack}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    width: stepSize,
                    height: stepSize,
                    borderRadius: stepSize / 2,
                  },
                  pressed && styles.pressed,
                ]}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={t('player.skipBack')}
              >
                <SeekStepIcon
                  direction="back"
                  size={smallSize - 2}
                  color={Colors.textPrimary}
                />
              </Pressable>

              <Pressable
                onPress={onPlayPause}
                style={({ pressed }) => [
                  styles.playButton,
                  {
                    width: playSize,
                    height: playSize,
                    borderRadius: playSize / 2,
                  },
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={
                  isPlaying ? t('player.pause') : t('player.play')
                }
              >
                {isPlaying ? (
                  <PauseIcon size={19} color={Colors.black} />
                ) : (
                  <PlayIcon size={20} color={Colors.black} />
                )}
              </Pressable>

              <Pressable
                onPress={handleSeekForward}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    width: stepSize,
                    height: stepSize,
                    borderRadius: stepSize / 2,
                  },
                  pressed && styles.pressed,
                ]}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={t('player.skipForward')}
              >
                <SeekStepIcon
                  direction="forward"
                  size={smallSize - 2}
                  color={Colors.textPrimary}
                />
              </Pressable>

              <Pressable
                onPress={onNext}
                disabled={!hasNext}
                style={({ pressed }) => [
                  styles.smallButton,
                  !hasNext && styles.disabled,
                  pressed && styles.pressed,
                ]}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('player.next')}
              >
                <SkipIcon
                  direction="next"
                  size={smallSize - 6}
                  color={Colors.textPrimary}
                />
              </Pressable>
            </View>

            <View style={[styles.sideEnd, { width: sideWidth }]}>
              <Pressable
                onPress={onToggleMute}
                style={({ pressed }) => [
                  styles.roundButton,
                  pressed && styles.pressed,
                ]}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('player.volume')}
              >
                <SpeakerIcon
                  size={17}
                  color={Colors.textPrimary}
                  muted={volume === 0}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
  },
  glassButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  titlePill: {
    maxWidth: '100%',
    paddingHorizontal: 13,
    height: 30,
    borderRadius: 15,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(0,0,0,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    letterSpacing: -0.1,
  },
  centerWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  centerButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
  },
  replayText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  bottomWrap: {
    paddingTop: 8,
  },
  panel: {
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(20,20,22,0.88)',
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 10,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  side: {
    alignItems: 'flex-start',
  },
  sideEnd: {
    alignItems: 'flex-end',
  },
  pill: {
    minWidth: 40,
    height: 27,
    paddingHorizontal: 7,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: Colors.controlBackground,
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: Colors.accentMuted,
    borderColor: Colors.accent,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  pillTextActive: {
    color: Colors.accent,
  },
  transport: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButton: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.controlBackground,
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  pressed: {
    opacity: 0.6,
  },
});

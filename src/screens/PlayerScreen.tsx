import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Video from 'react-native-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import type { VideoItem } from '../types/video';
import { Colors } from '../theme/colors';
import PlayerControls from '../components/PlayerControls';
import SpeedSheet from '../components/SpeedSheet';
import { SeekStepIcon, SpeakerIcon, SunIcon } from '../components/icons';
import { useVideoPlayback } from '../hooks/useVideoPlayback';
import { usePlayerGestures } from '../hooks/usePlayerGestures';
import { useLibrary } from '../context/LibraryContext';
import { encodeFilePath } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

const HUD_TRACK_WIDTH = 96;

export default function PlayerScreen({ route, navigation }: Props) {
  const { folderId, videoId } = route.params;
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { getFolder } = useLibrary();

  const folder = getFolder(folderId);
  const videos = useMemo<VideoItem[]>(() => folder?.videos ?? [], [folder]);
  const index = useMemo(
    () => videos.findIndex(item => item.id === videoId),
    [videos, videoId],
  );
  const video = index >= 0 ? videos[index] : undefined;

  const playback = useVideoPlayback(video?.id ?? '');
  const [brightness, setBrightness] = useState(1);
  const [speedVisible, setSpeedVisible] = useState(false);

  const videoPath = video?.path ?? '';
  const videoSource = useMemo(
    () => ({ uri: encodeFilePath(videoPath) }),
    [videoPath],
  );

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const { currentTime, duration, handleSeek, showControls, setRate } = playback;

  const handleSeekBy = useCallback(
    (delta: number) => {
      handleSeek(Math.min(duration, Math.max(0, currentTime + delta)));
    },
    [handleSeek, duration, currentTime],
  );

  const { panHandlers, handleTap, hud, seekFeedback } = usePlayerGestures({
    width,
    height,
    brightness,
    volume: playback.volume,
    onBrightnessChange: setBrightness,
    onVolumeChange: playback.setVolume,
    onSeekBy: handleSeekBy,
    onToggleControls: playback.toggleControls,
    onPlayPause: playback.handlePlayPause,
  });

  const goToOffset = useCallback(
    (offset: number) => {
      const target = videos[index + offset];
      if (!target) {
        return;
      }
      navigation.setParams({ videoId: target.id });
    },
    [videos, index, navigation],
  );

  const handlePrev = useCallback(() => goToOffset(-1), [goToOffset]);
  const handleNext = useCallback(() => goToOffset(1), [goToOffset]);

  const handleOpenSpeed = useCallback(() => {
    showControls();
    setSpeedVisible(true);
  }, [showControls]);

  const handleCloseSpeed = useCallback(() => {
    setSpeedVisible(false);
    showControls();
  }, [showControls]);

  const handleSelectRate = useCallback(
    (rate: number) => {
      setRate(rate);
      setSpeedVisible(false);
      showControls();
    },
    [setRate, showControls],
  );

  if (!video) {
    return (
      <View style={[styles.container, styles.centered]}>
        <View style={styles.errorIcon}>
          <Text style={styles.errorMark}>!</Text>
        </View>
        <Text style={styles.errorTitle}>{t('empty.noVideosTitle')}</Text>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>{t('player.goBack')}</Text>
        </Pressable>
      </View>
    );
  }

  if (playback.hasError) {
    return (
      <View style={[styles.container, styles.centered]}>
        <View style={styles.errorIcon}>
          <Text style={styles.errorMark}>!</Text>
        </View>
        <Text style={styles.errorTitle}>{t('player.playbackError')}</Text>
        <Text style={styles.errorMessage}>
          {t('player.errorMessage', { name: video.name })}
        </Text>
        <View style={styles.errorActions}>
          <Pressable
            onPress={playback.retry}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>{t('player.retry')}</Text>
          </Pressable>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>{t('player.goBack')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const hudPercent = hud ? Math.round(hud.value * 100) : 0;

  return (
    <View style={styles.container}>
      <Video
        ref={playback.videoRef}
        source={videoSource}
        style={StyleSheet.absoluteFill}
        paused={!playback.isPlaying}
        resizeMode={playback.resizeMode}
        rate={playback.rate}
        volume={playback.volume}
        controls={false}
        ignoreSilentSwitch="ignore"
        onLoad={playback.handleLoad}
        onProgress={playback.handleProgress}
        onEnd={playback.handleEnd}
        onError={playback.handleError}
        onBuffer={playback.handleBuffer}
        progressUpdateInterval={playback.progressUpdateInterval}
      />

      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.dim,
          { opacity: 1 - brightness },
        ]}
      />

      <View style={StyleSheet.absoluteFill} {...panHandlers}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleTap}
          accessible={false}
        />

        {playback.buffering && playback.isPlaying && (
          <View style={styles.buffering} pointerEvents="none">
            <ActivityIndicator color={Colors.textPrimary} />
          </View>
        )}

        {seekFeedback !== null && (
          <View
            style={[
              styles.seekFeedback,
              seekFeedback === 'back'
                ? styles.seekFeedbackLeft
                : styles.seekFeedbackRight,
            ]}
            pointerEvents="none"
          >
            <View style={styles.seekCircle}>
              <SeekStepIcon
                direction={seekFeedback}
                size={30}
                color={Colors.textPrimary}
              />
            </View>
            <Text style={styles.seekFeedbackText}>
              {seekFeedback === 'back'
                ? t('player.skipBack')
                : t('player.skipForward')}
            </Text>
          </View>
        )}

        {hud && (
          <View
            style={[styles.hud, { top: insets.top + 58 }]}
            pointerEvents="none"
          >
            {hud.type === 'brightness' ? (
              <SunIcon size={17} color={Colors.textPrimary} />
            ) : (
              <SpeakerIcon
                size={17}
                color={Colors.textPrimary}
                muted={hud.value === 0}
              />
            )}
            <View style={styles.hudTrack}>
              <View
                style={[styles.hudFill, { transform: [{ scaleX: hud.value }] }]}
              />
            </View>
            <Text style={styles.hudText}>{hudPercent}</Text>
          </View>
        )}

        <PlayerControls
          title={video.name}
          isPlaying={playback.isPlaying}
          currentTime={playback.currentTime}
          duration={playback.duration}
          rate={playback.rate}
          volume={playback.volume}
          ended={playback.ended}
          visible={playback.controlsVisible}
          hasPrev={index > 0}
          hasNext={index >= 0 && index < videos.length - 1}
          resizeMode={playback.resizeMode}
          onBack={handleBack}
          onPlayPause={playback.handlePlayPause}
          onSeek={playback.handleSeek}
          onPrev={handlePrev}
          onNext={handleNext}
          onSpeed={handleOpenSpeed}
          onToggleMute={playback.toggleMute}
          onToggleResizeMode={playback.toggleResizeMode}
          onInteraction={showControls}
        />
      </View>

      <SpeedSheet
        visible={speedVisible}
        rate={playback.rate}
        onSelect={handleSelectRate}
        onClose={handleCloseSpeed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
  },
  dim: {
    backgroundColor: Colors.black,
  },
  buffering: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekFeedback: {
    position: 'absolute',
    top: '38%',
    width: '26%',
    alignItems: 'center',
  },
  seekFeedbackLeft: {
    left: '12%',
  },
  seekFeedbackRight: {
    right: '12%',
  },
  seekCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekFeedbackText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  hud: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(0,0,0,0.62)',
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    gap: 9,
  },
  hudTrack: {
    width: HUD_TRACK_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.24)',
    overflow: 'hidden',
  },
  hudFill: {
    width: HUD_TRACK_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textPrimary,
    transformOrigin: 'left',
  },
  hudText: {
    minWidth: 26,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
  errorIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  errorMark: {
    fontSize: 34,
    fontWeight: '700',
    color: Colors.error,
  },
  errorTitle: {
    fontSize: 19,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 26,
  },
  errorActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  secondaryButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.7,
  },
});

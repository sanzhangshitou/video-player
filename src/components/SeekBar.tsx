import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Colors } from '../theme/colors';
import { formatDuration } from '../utils/format';

interface SeekBarProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  onInteraction?: () => void;
}

const THUMB_SIZE = 12;
const BUBBLE_WIDTH = 58;

export default function SeekBar({
  currentTime,
  duration,
  onSeek,
  onInteraction,
}: SeekBarProps) {
  const { t } = useTranslation();
  const [trackWidth, setTrackWidth] = useState(0);
  const [dragTime, setDragTime] = useState<number | null>(null);

  const durationRef = useRef(duration);
  const widthRef = useRef(0);
  const onSeekRef = useRef(onSeek);
  const onInteractionRef = useRef(onInteraction);
  const dragTimeRef = useRef<number | null>(null);
  durationRef.current = duration;
  onSeekRef.current = onSeek;
  onInteractionRef.current = onInteraction;

  const getTimeFromX = useCallback((x: number) => {
    const width = widthRef.current;
    if (width <= 0) {
      return 0;
    }
    const fraction = Math.max(0, Math.min(1, x / width));
    return fraction * durationRef.current;
  }, []);

  const updateDragTime = useCallback(
    (x: number) => {
      onInteractionRef.current?.();
      const time = getTimeFromX(x);
      dragTimeRef.current = time;
      setDragTime(time);
    },
    [getTimeFromX],
  );

  const finishDrag = useCallback(() => {
    const time = dragTimeRef.current;
    dragTimeRef.current = null;
    setDragTime(null);
    if (time !== null) {
      onSeekRef.current(time);
    }
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: event => {
        updateDragTime(event.nativeEvent.locationX);
      },
      onPanResponderMove: event => {
        updateDragTime(event.nativeEvent.locationX);
      },
      onPanResponderRelease: finishDrag,
      onPanResponderTerminate: finishDrag,
    }),
  ).current;

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    widthRef.current = event.nativeEvent.layout.width;
    setTrackWidth(event.nativeEvent.layout.width);
  }, []);

  const displayTime = dragTime ?? currentTime;
  const progress =
    duration > 0 ? Math.min(1, Math.max(0, displayTime / duration)) : 0;
  const progressWidth = progress * trackWidth;
  const bubbleLeft = Math.min(
    Math.max(progressWidth - BUBBLE_WIDTH / 2, 0),
    Math.max(0, trackWidth - BUBBLE_WIDTH),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.time}>{formatDuration(displayTime, t)}</Text>

      <View
        style={styles.track}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
        accessibilityRole="adjustable"
        accessibilityLabel={t('player.seek')}
        accessibilityValue={{
          min: 0,
          max: Math.round(duration),
          now: Math.round(displayTime),
        }}
      >
        <View style={styles.trackBg} />
        <View style={[styles.progress, { width: progressWidth }]} />
        {dragTime !== null && trackWidth > 0 && (
          <View style={[styles.bubble, { left: bubbleLeft }]}>
            <Text style={styles.bubbleText}>
              {formatDuration(displayTime, t)}
            </Text>
          </View>
        )}
        <View
          style={[
            styles.thumb,
            dragTime !== null && styles.thumbActive,
            { left: progressWidth },
          ]}
        />
      </View>

      <Text style={styles.time}>{formatDuration(duration, t)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    color: Colors.textSecondary,
    minWidth: 44,
    textAlign: 'center',
  },
  track: {
    flex: 1,
    height: 34,
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  trackBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  progress: {
    position: 'absolute',
    left: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textPrimary,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: Colors.textPrimary,
    marginLeft: -(THUMB_SIZE / 2),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 4,
  },
  thumbActive: {
    transform: [{ scale: 1.35 }],
  },
  bubble: {
    position: 'absolute',
    bottom: 30,
    width: BUBBLE_WIDTH,
    height: 26,
    borderRadius: 8,
    backgroundColor: 'rgba(28,28,30,0.96)',
    borderWidth: 1,
    borderColor: Colors.controlBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
});

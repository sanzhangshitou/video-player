import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { VideoItem } from '../types/video';
import { Colors } from '../theme/colors';
import { formatDate, formatDuration, formatFileSize } from '../utils/format';
import { PlayIcon } from './icons';

interface VideoTileProps {
  video: VideoItem;
  width: number;
  onPress: (video: VideoItem) => void;
}

function VideoTile({ video, width, onPress }: VideoTileProps) {
  const { t } = useTranslation();
  const handlePress = useCallback(() => onPress(video), [onPress, video]);
  const badge =
    video.duration > 0
      ? formatDuration(video.duration, t)
      : formatFileSize(video.size, t);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        { width },
        styles.container,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
    >
      <View style={[styles.thumb, { height: width * 0.62 }]}>
        <View style={styles.playCircle}>
          <PlayIcon size={13} color={Colors.textPrimary} />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      </View>
      <Text style={styles.name} numberOfLines={1} ellipsizeMode="middle">
        {video.name}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {formatDate(video.mtime, t)}
      </Text>
    </Pressable>
  );
}

export default memo(VideoTile);

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  thumb: {
    borderRadius: 12,
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    paddingHorizontal: 6,
    height: 19,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.66)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  name: {
    marginTop: 7,
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  meta: {
    marginTop: 2,
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

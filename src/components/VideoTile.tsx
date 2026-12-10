import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { PlayIcon } from './icons';

interface VideoTileProps {
  videoId: string;
  name: string;
  badge: string;
  dateLabel: string;
  width: number;
  onPress: (videoId: string) => void;
}

function VideoTile({
  videoId,
  name,
  badge,
  dateLabel,
  width,
  onPress,
}: VideoTileProps) {
  const handlePress = useCallback(() => onPress(videoId), [onPress, videoId]);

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

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1} ellipsizeMode="middle">
          {name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {dateLabel}
        </Text>
      </View>
    </Pressable>
  );
}

export default memo(VideoTile);

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
    gap: 7,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  thumb: {
    borderRadius: 12,
    borderCurve: 'continuous',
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
  info: {
    gap: 2,
  },
  name: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

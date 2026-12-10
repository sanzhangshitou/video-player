import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { FolderIcon } from './icons';

interface FolderCardProps {
  folderId: string;
  name: string;
  videoCount: number;
  meta: string;
  width: number;
  onPress: (folderId: string) => void;
}

function FolderCard({
  folderId,
  name,
  videoCount,
  meta,
  width,
  onPress,
}: FolderCardProps) {
  const handlePress = useCallback(() => onPress(folderId), [onPress, folderId]);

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
      <View style={[styles.cover, { height: width * 0.84 }]}>
        <View style={styles.glow} />
        <FolderIcon size={44} color={Colors.textSecondary} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{videoCount}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
          {name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
    </Pressable>
  );
}

export default memo(FolderCard);

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    gap: 10,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
  cover: {
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: Colors.accentMuted,
    top: -48,
    right: -36,
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    minWidth: 26,
    height: 22,
    paddingHorizontal: 7,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  info: {
    gap: 3,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});

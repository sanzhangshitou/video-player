import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { VideoFolder } from '../types/video';
import { Colors } from '../theme/colors';
import { formatFileSize } from '../utils/format';
import { FolderIcon } from './icons';

interface FolderCardProps {
  folder: VideoFolder;
  width: number;
  onPress: (folder: VideoFolder) => void;
}

function FolderCard({ folder, width, onPress }: FolderCardProps) {
  const { t } = useTranslation();
  const handlePress = useCallback(() => onPress(folder), [onPress, folder]);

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
          <Text style={styles.badgeText}>{folder.videos.length}</Text>
        </View>
      </View>
      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
        {folder.name}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {t('folder.videoCount', { count: folder.videos.length })} ·{' '}
        {formatFileSize(folder.totalSize, t)}
      </Text>
    </Pressable>
  );
}

export default memo(FolderCard);

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
  cover: {
    borderRadius: 18,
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
  name: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  meta: {
    marginTop: 3,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});

import { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';
import type { VideoItem } from '../types/video';
import { useLibrary } from '../context/LibraryContext';
import { formatDate, formatDuration, formatFileSize } from '../utils/format';
import VideoTile from '../components/VideoTile';
import EmptyState from '../components/EmptyState';
import { ChevronLeftIcon, RefreshIcon } from '../components/icons';

type Props = NativeStackScreenProps<RootStackParamList, 'Folder'>;

const H_PADDING = 16;
const GAP = 10;

export default function FolderScreen({ route, navigation }: Props) {
  const { folderId } = route.params;
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { getFolder, loading, permissionGranted, refresh } = useLibrary();

  const folder = getFolder(folderId);
  const videos = folder?.videos ?? [];

  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const itemWidth = (width - H_PADDING * 2 - GAP * (columns - 1)) / columns;

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleVideoPress = useCallback(
    (videoId: string) => {
      navigation.navigate('Player', { folderId, videoId });
    },
    [navigation, folderId],
  );

  const renderItem = useCallback(
    ({ item }: { item: VideoItem }) => (
      <VideoTile
        videoId={item.id}
        name={item.name}
        badge={
          item.duration > 0
            ? formatDuration(item.duration, t)
            : formatFileSize(item.size, t)
        }
        dateLabel={formatDate(item.mtime, t)}
        width={itemWidth}
        onPress={handleVideoPress}
      />
    ),
    [itemWidth, handleVideoPress, t],
  );

  const keyExtractor = useCallback((item: VideoItem) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('player.back')}
        >
          <ChevronLeftIcon size={20} color={Colors.textPrimary} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {folder?.name ?? t('empty.noVideosTitle')}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {t('folder.videoCount', { count: videos.length })}
            {folder ? ` · ${formatFileSize(folder.totalSize, t)}` : ''}
          </Text>
        </View>

        <Pressable
          onPress={refresh}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('empty.scanAgain')}
        >
          <RefreshIcon size={17} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <FlatList
        key={`folder-grid-${columns}`}
        data={videos}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={columns}
        columnWrapperStyle={styles.column}
        contentContainerStyle={[
          styles.listContent,
          videos.length === 0 && styles.listContentEmpty,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={refresh}
        maxToRenderPerBatch={12}
        windowSize={7}
        removeClippedSubviews
        initialNumToRender={8}
        ListEmptyComponent={
          <EmptyState
            permissionGranted={permissionGranted}
            loading={loading}
            onRefresh={refresh}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: H_PADDING,
    paddingTop: 8,
    paddingBottom: 12,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  headerText: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: H_PADDING,
    paddingTop: 4,
  },
  listContentEmpty: {
    flexGrow: 1,
    paddingHorizontal: 0,
  },
  column: {
    gap: GAP,
  },
});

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
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import type { VideoFolder } from '../types/video';
import type { RootStackParamList } from '../types/navigation';
import { useLibrary } from '../context/LibraryContext';
import { formatFileSize } from '../utils/format';
import FolderCard from '../components/FolderCard';
import EmptyState from '../components/EmptyState';
import { RefreshIcon, SettingsIcon } from '../components/icons';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const H_PADDING = 18;
const GAP = 14;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { folders, totalVideos, loading, permissionGranted, refresh } =
    useLibrary();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();

  const columns = width >= 700 ? 3 : 2;
  const itemWidth = (width - H_PADDING * 2 - GAP * (columns - 1)) / columns;

  const handleFolderPress = useCallback(
    (folderId: string) => {
      navigation.navigate('Folder', { folderId });
    },
    [navigation],
  );

  const handleSettingsPress = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: VideoFolder }) => (
      <FolderCard
        folderId={item.id}
        name={item.name}
        videoCount={item.videos.length}
        meta={`${t('folder.videoCount', {
          count: item.videos.length,
        })} · ${formatFileSize(item.totalSize, t)}`}
        width={itemWidth}
        onPress={handleFolderPress}
      />
    ),
    [itemWidth, handleFolderPress, t],
  );

  const keyExtractor = useCallback((item: VideoFolder) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{t('home.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? t('home.scanning')
              : t('home.summary', {
                  videos: totalVideos,
                  folders: folders.length,
                })}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={handleSettingsPress}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('settings.title')}
          >
            <SettingsIcon size={18} color={Colors.textSecondary} />
          </Pressable>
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
      </View>

      <FlatList
        key={`home-grid-${columns}`}
        data={folders}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={columns}
        columnWrapperStyle={styles.column}
        contentContainerStyle={[
          styles.listContent,
          folders.length === 0 && styles.listContentEmpty,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={refresh}
        maxToRenderPerBatch={8}
        windowSize={5}
        removeClippedSubviews
        initialNumToRender={6}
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
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: H_PADDING,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerText: {
    flex: 1,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.separator,
  },
  pressed: {
    opacity: 0.6,
  },
  listContent: {
    paddingHorizontal: H_PADDING,
    paddingTop: 2,
  },
  listContentEmpty: {
    flexGrow: 1,
    paddingHorizontal: 0,
  },
  column: {
    gap: GAP,
  },
});

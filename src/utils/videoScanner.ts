import RNFS from 'react-native-fs';
import { Platform } from 'react-native';
import type { VideoFolder, VideoItem } from '../types/video';
import { SUPPORTED_VIDEO_EXTENSIONS, MAX_SCAN_DEPTH } from '../theme/constants';
import { buildVideoFolders, type ScanRoot } from './library';

function getScanRoots(): ScanRoot[] {
  if (Platform.OS === 'android') {
    const base = RNFS.ExternalStorageDirectoryPath;
    return [
      { path: `${base}/DCIM`, label: 'DCIM' },
      { path: `${base}/Movies`, label: 'Movies' },
      { path: `${base}/Download`, label: 'Downloads' },
      { path: `${base}/Pictures`, label: 'Pictures' },
      { path: `${base}/Android/media`, label: 'Media' },
    ];
  }

  return [{ path: RNFS.DocumentDirectoryPath, label: 'Files' }];
}

async function scanDirectory(
  dirPath: string,
  depth: number = 0,
): Promise<VideoItem[]> {
  if (depth > MAX_SCAN_DEPTH) {
    return [];
  }

  try {
    const items = await RNFS.readDir(dirPath);
    const results: VideoItem[] = [];

    for (const item of items) {
      if (item.isDirectory()) {
        const subResults = await scanDirectory(item.path, depth + 1);
        results.push(...subResults);
      } else if (item.isFile()) {
        const dotIndex = item.name.lastIndexOf('.');
        if (dotIndex === -1) {
          continue;
        }
        const ext = item.name.substring(dotIndex).toLowerCase();
        if (SUPPORTED_VIDEO_EXTENSIONS.includes(ext)) {
          results.push({
            id: item.path,
            name: item.name,
            path: item.path,
            size:
              typeof item.size === 'number'
                ? item.size
                : Number(item.size) || 0,
            duration: 0,
            mtime: item.mtime ? new Date(item.mtime) : new Date(0),
            extension: ext,
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.warn(
      `[VideoScanner] Failed to scan directory "${dirPath}":`,
      error,
    );
    return [];
  }
}

export async function scanVideoLibrary(): Promise<VideoFolder[]> {
  const roots = getScanRoots();
  const seen = new Set<string>();
  const videos: VideoItem[] = [];

  for (const root of roots) {
    const found = await scanDirectory(root.path);
    for (const video of found) {
      if (!seen.has(video.path)) {
        seen.add(video.path);
        videos.push(video);
      }
    }
  }

  return buildVideoFolders(videos, roots);
}

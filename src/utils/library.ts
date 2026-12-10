import type { VideoFolder, VideoItem } from '../types/video';

export interface ScanRoot {
  path: string;
  label: string;
}

function getDirectory(filePath: string): string {
  const index = filePath.lastIndexOf('/');
  return index > 0 ? filePath.slice(0, index) : '/';
}

function getFolderName(dirPath: string, roots: ScanRoot[]): string {
  const root = roots.find(
    item => dirPath === item.path || dirPath.startsWith(`${item.path}/`),
  );

  if (!root) {
    const segments = dirPath.split('/').filter(Boolean);
    return segments[segments.length - 1] ?? dirPath;
  }

  const segments = dirPath.slice(root.path.length).split('/').filter(Boolean);

  if (segments.length === 0) {
    return root.label;
  }

  return segments.slice(-2).join(' · ');
}

export function buildVideoFolders(
  videos: VideoItem[],
  roots: ScanRoot[],
): VideoFolder[] {
  const groups = new Map<string, VideoItem[]>();

  for (const video of videos) {
    const directory = getDirectory(video.path);
    const existing = groups.get(directory);
    if (existing) {
      existing.push(video);
    } else {
      groups.set(directory, [video]);
    }
  }

  const folders: VideoFolder[] = [];

  groups.forEach((groupVideos, path) => {
    const sorted = [...groupVideos].sort(
      (a, b) => b.mtime.getTime() - a.mtime.getTime(),
    );
    const totalSize = sorted.reduce((sum, video) => sum + video.size, 0);

    folders.push({
      id: path,
      name: getFolderName(path, roots),
      path,
      videos: sorted,
      totalSize,
      updatedAt: sorted[0]?.mtime ?? new Date(0),
    });
  });

  return folders.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

import type { VideoItem } from '../src/types/video';
import { buildVideoFolders, type ScanRoot } from '../src/utils/library';

const roots: ScanRoot[] = [{ path: '/storage/DCIM', label: 'DCIM' }];

function makeVideo(path: string, mtime: number, size = 1024): VideoItem {
  const name = path.split('/').pop() ?? '';
  const dotIndex = name.lastIndexOf('.');
  return {
    id: path,
    name,
    path,
    size,
    duration: 0,
    mtime: new Date(mtime),
    extension: dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : '',
  };
}

describe('buildVideoFolders', () => {
  it('groups videos by their containing directory', () => {
    const folders = buildVideoFolders(
      [
        makeVideo('/storage/DCIM/Camera/a.mp4', 1000),
        makeVideo('/storage/DCIM/Camera/b.mp4', 2000),
        makeVideo('/storage/DCIM/Screen/c.mp4', 3000),
      ],
      roots,
    );

    expect(folders).toHaveLength(2);
    expect(folders.map(folder => folder.name)).toEqual(['Screen', 'Camera']);
    expect(folders[1]?.videos).toHaveLength(2);
  });

  it('sorts videos and folders by modification time descending', () => {
    const folders = buildVideoFolders(
      [
        makeVideo('/storage/DCIM/Camera/old.mp4', 1000),
        makeVideo('/storage/DCIM/Camera/new.mp4', 5000),
        makeVideo('/storage/DCIM/Screen/mid.mp4', 3000),
      ],
      roots,
    );

    expect(folders[0]?.name).toBe('Camera');
    expect(folders[0]?.videos.map(video => video.name)).toEqual([
      'new.mp4',
      'old.mp4',
    ]);
    expect(folders[0]?.updatedAt.getTime()).toBe(5000);
  });

  it('sums folder sizes', () => {
    const folders = buildVideoFolders(
      [
        makeVideo('/storage/DCIM/Camera/a.mp4', 1000, 100),
        makeVideo('/storage/DCIM/Camera/b.mp4', 2000, 250),
      ],
      roots,
    );

    expect(folders[0]?.totalSize).toBe(350);
  });

  it('uses the root label for videos directly inside a root', () => {
    const folders = buildVideoFolders(
      [makeVideo('/storage/DCIM/top.mp4', 1000)],
      roots,
    );

    expect(folders[0]?.name).toBe('DCIM');
  });

  it('joins the last two segments for deeply nested folders', () => {
    const folders = buildVideoFolders(
      [makeVideo('/storage/DCIM/Camera/Burst/a.mp4', 1000)],
      roots,
    );

    expect(folders[0]?.name).toBe('Camera · Burst');
  });
});

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import type { VideoFolder } from '../types/video';
import { useLocalVideos } from '../hooks/useLocalVideos';

interface LibraryContextValue {
  folders: VideoFolder[];
  totalVideos: number;
  loading: boolean;
  permissionGranted: boolean;
  refresh: () => void;
  getFolder: (id: string) => VideoFolder | undefined;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { folders, totalVideos, loading, permissionGranted, refresh } =
    useLocalVideos();

  const getFolder = useCallback(
    (id: string) => folders.find(folder => folder.id === id),
    [folders],
  );

  const value = useMemo(
    () => ({
      folders,
      totalVideos,
      loading,
      permissionGranted,
      refresh,
      getFolder,
    }),
    [folders, totalVideos, loading, permissionGranted, refresh, getFolder],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return context;
}

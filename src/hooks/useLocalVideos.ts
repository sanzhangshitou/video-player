import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import type { VideoFolder } from '../types/video';
import { requestStoragePermission } from '../utils/permissions';
import { scanVideoLibrary } from '../utils/videoScanner';
import { useAppState } from './useAppState';

export function useLocalVideos() {
  const [folders, setFolders] = useState<VideoFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const refreshGuard = useRef(false);
  const { t } = useTranslation();
  const tRef = useRef<TFunction>(t);
  tRef.current = t;

  const refresh = useCallback(async () => {
    if (refreshGuard.current) {
      return;
    }
    refreshGuard.current = true;
    setLoading(true);
    try {
      const granted = await requestStoragePermission(tRef.current);
      setPermissionGranted(granted);
      if (granted) {
        const found = await scanVideoLibrary();
        setFolders(found);
      } else {
        setFolders([]);
      }
    } finally {
      setLoading(false);
      refreshGuard.current = false;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useAppState(refresh);

  const totalVideos = useMemo(
    () => folders.reduce((sum, folder) => sum + folder.videos.length, 0),
    [folders],
  );

  return { folders, totalVideos, loading, permissionGranted, refresh };
}

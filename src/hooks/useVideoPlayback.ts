import { useCallback, useEffect, useRef, useState } from 'react';
import type { VideoRef, OnLoadData, OnProgressData } from 'react-native-video';
import {
  CONTROLS_AUTO_HIDE_MS,
  PROGRESS_UPDATE_INTERVAL,
} from '../theme/constants';

export type VideoResizeMode = 'contain' | 'cover';

interface BufferEvent {
  isBuffering: boolean;
}

export function useVideoPlayback(sourceKey: string) {
  const videoRef = useRef<VideoRef>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [ended, setEnded] = useState(false);
  const [rate, setRateState] = useState(1);
  const [volume, setVolumeState] = useState(1);
  const [resizeMode, setResizeMode] = useState<VideoResizeMode>('contain');

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const controlsVisibleRef = useRef(controlsVisible);
  const lastVolumeRef = useRef(1);
  isPlayingRef.current = isPlaying;
  controlsVisibleRef.current = controlsVisible;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, CONTROLS_AUTO_HIDE_MS);
  }, [clearHideTimer]);

  useEffect(() => {
    if (isPlaying) {
      scheduleHide();
    } else {
      clearHideTimer();
      setControlsVisible(true);
    }
  }, [isPlaying, scheduleHide, clearHideTimer]);

  useEffect(() => {
    setIsPlaying(true);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
    setBuffering(false);
    setEnded(false);
    setControlsVisible(true);
    scheduleHide();
  }, [sourceKey, scheduleHide]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  const toggleControls = useCallback(() => {
    if (controlsVisibleRef.current) {
      clearHideTimer();
      setControlsVisible(false);
    } else {
      setControlsVisible(true);
      if (isPlayingRef.current) {
        scheduleHide();
      }
    }
  }, [clearHideTimer, scheduleHide]);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (isPlayingRef.current) {
      scheduleHide();
    }
  }, [scheduleHide]);

  const handleLoad = useCallback((data: OnLoadData) => {
    setDuration(data.duration);
    setHasError(false);
    setBuffering(false);
  }, []);

  const handleProgress = useCallback((data: OnProgressData) => {
    setCurrentTime(data.currentTime);
  }, []);

  const handleEnd = useCallback(() => {
    setIsPlaying(false);
    setEnded(true);
    clearHideTimer();
    setControlsVisible(true);
  }, [clearHideTimer]);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsPlaying(false);
  }, []);

  const handleBuffer = useCallback((event: BufferEvent) => {
    setBuffering(event.isBuffering);
  }, []);

  const handlePlayPause = useCallback(() => {
    if (ended) {
      setEnded(false);
      setCurrentTime(0);
      videoRef.current?.seek(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying(prev => !prev);
  }, [ended]);

  const handleSeek = useCallback(
    (time: number) => {
      const clamped = Math.max(0, Math.min(time, duration || time));
      setCurrentTime(clamped);
      setEnded(false);
      videoRef.current?.seek(clamped);
      if (isPlayingRef.current) {
        scheduleHide();
      }
    },
    [duration, scheduleHide],
  );

  const setRate = useCallback(
    (nextRate: number) => {
      setRateState(nextRate);
      if (isPlayingRef.current) {
        scheduleHide();
      }
    },
    [scheduleHide],
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (clamped > 0) {
      lastVolumeRef.current = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setVolumeState(prev => {
      if (prev > 0) {
        lastVolumeRef.current = prev;
        return 0;
      }
      return lastVolumeRef.current || 1;
    });
  }, []);

  const toggleResizeMode = useCallback(() => {
    setResizeMode(prev => (prev === 'contain' ? 'cover' : 'contain'));
  }, []);

  const retry = useCallback(() => {
    setHasError(false);
    setEnded(false);
    setIsPlaying(true);
  }, []);

  return {
    videoRef,
    isPlaying,
    currentTime,
    duration,
    controlsVisible,
    hasError,
    buffering,
    ended,
    rate,
    volume,
    resizeMode,
    toggleControls,
    showControls,
    handleLoad,
    handleProgress,
    handleEnd,
    handleError,
    handleBuffer,
    handlePlayPause,
    handleSeek,
    setRate,
    setVolume,
    toggleMute,
    toggleResizeMode,
    retry,
    progressUpdateInterval: PROGRESS_UPDATE_INTERVAL,
  };
}

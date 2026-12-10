import { useCallback, useEffect, useRef, useState } from 'react';
import { PanResponder, type GestureResponderEvent } from 'react-native';
import {
  DOUBLE_TAP_DELAY_MS,
  GESTURE_THRESHOLD,
  HUD_VISIBLE_MS,
  MIN_BRIGHTNESS,
  SEEK_FEEDBACK_MS,
  SEEK_STEP_SECONDS,
} from '../theme/constants';

export type PlayerHudType = 'brightness' | 'volume';

export interface PlayerHud {
  type: PlayerHudType;
  value: number;
}

export type SeekFeedbackType = 'back' | 'forward';

interface UsePlayerGesturesParams {
  width: number;
  height: number;
  brightness: number;
  volume: number;
  onBrightnessChange: (value: number) => void;
  onVolumeChange: (value: number) => void;
  onSeekBy: (delta: number) => void;
  onToggleControls: () => void;
  onPlayPause: () => void;
}

function isVerticalGesture(dx: number, dy: number): boolean {
  return Math.abs(dy) > GESTURE_THRESHOLD && Math.abs(dy) > Math.abs(dx) * 1.2;
}

export function usePlayerGestures(params: UsePlayerGesturesParams) {
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const [hud, setHud] = useState<PlayerHud | null>(null);
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackType | null>(
    null,
  );

  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef(0);
  const sideRef = useRef<PlayerHudType>('brightness');
  const startValueRef = useRef(1);

  const showHud = useCallback((type: PlayerHudType, value: number) => {
    setHud({ type, value });
    if (hudTimerRef.current) {
      clearTimeout(hudTimerRef.current);
    }
    hudTimerRef.current = setTimeout(() => {
      setHud(null);
    }, HUD_VISIBLE_MS);
  }, []);

  const showSeekFeedback = useCallback((type: SeekFeedbackType) => {
    setSeekFeedback(type);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setSeekFeedback(null);
    }, SEEK_FEEDBACK_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (hudTimerRef.current) {
        clearTimeout(hudTimerRef.current);
      }
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) =>
        isVerticalGesture(gesture.dx, gesture.dy),
      onMoveShouldSetPanResponderCapture: (_, gesture) =>
        isVerticalGesture(gesture.dx, gesture.dy),
      onPanResponderGrant: event => {
        const { width, brightness, volume } = paramsRef.current;
        const side =
          event.nativeEvent.pageX < width / 2 ? 'brightness' : 'volume';
        sideRef.current = side;
        const value = side === 'brightness' ? brightness : volume;
        startValueRef.current = value;
        showHud(side, value);
      },
      onPanResponderMove: (_, gesture) => {
        const { height, onBrightnessChange, onVolumeChange } =
          paramsRef.current;
        const range = Math.max(140, height * 0.6);
        const delta = -gesture.dy / range;
        const min = sideRef.current === 'brightness' ? MIN_BRIGHTNESS : 0;
        const value = Math.min(1, Math.max(min, startValueRef.current + delta));
        if (sideRef.current === 'brightness') {
          onBrightnessChange(value);
        } else {
          onVolumeChange(value);
        }
        showHud(sideRef.current, value);
      },
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  const handleTap = useCallback(
    (event: GestureResponderEvent) => {
      const now = Date.now();
      const { width, onSeekBy, onToggleControls, onPlayPause } =
        paramsRef.current;
      const x = event.nativeEvent.locationX;

      if (now - lastTapRef.current < DOUBLE_TAP_DELAY_MS) {
        lastTapRef.current = 0;
        if (tapTimerRef.current) {
          clearTimeout(tapTimerRef.current);
          tapTimerRef.current = null;
        }
        if (x < width * 0.35) {
          onSeekBy(-SEEK_STEP_SECONDS);
          showSeekFeedback('back');
        } else if (x > width * 0.65) {
          onSeekBy(SEEK_STEP_SECONDS);
          showSeekFeedback('forward');
        } else {
          onPlayPause();
        }
      } else {
        lastTapRef.current = now;
        tapTimerRef.current = setTimeout(() => {
          lastTapRef.current = 0;
          tapTimerRef.current = null;
          onToggleControls();
        }, DOUBLE_TAP_DELAY_MS);
      }
    },
    [showSeekFeedback],
  );

  return {
    panHandlers: panResponder.panHandlers,
    handleTap,
    hud,
    seekFeedback,
  };
}

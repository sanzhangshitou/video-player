import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';

interface IconProps {
  size?: number;
  color?: string;
}

export function ChevronLeftIcon({
  size = 22,
  color = Colors.textPrimary,
}: IconProps) {
  const thickness = Math.max(1.5, size * 0.1);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.52,
          height: size * 0.52,
          borderLeftWidth: thickness,
          borderBottomWidth: thickness,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginLeft: size * 0.1,
        }}
      />
    </View>
  );
}

export function PlayIcon({ size = 20, color = Colors.black }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 0,
          height: 0,
          borderTopWidth: size * 0.42,
          borderBottomWidth: size * 0.42,
          borderLeftWidth: size * 0.72,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: color,
          marginLeft: size * 0.12,
        }}
      />
    </View>
  );
}

export function PauseIcon({ size = 20, color = Colors.black }: IconProps) {
  const barWidth = size * 0.24;
  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, flexDirection: 'row' },
      ]}
    >
      <View
        style={{
          width: barWidth,
          height: size * 0.74,
          borderRadius: barWidth * 0.3,
          backgroundColor: color,
          marginHorizontal: size * 0.08,
        }}
      />
      <View
        style={{
          width: barWidth,
          height: size * 0.74,
          borderRadius: barWidth * 0.3,
          backgroundColor: color,
          marginHorizontal: size * 0.08,
        }}
      />
    </View>
  );
}

export function SkipIcon({
  direction,
  size = 18,
  color = Colors.textPrimary,
}: IconProps & { direction: 'prev' | 'next' }) {
  const triangle = {
    width: 0,
    height: 0,
    borderTopWidth: size * 0.3,
    borderBottomWidth: size * 0.3,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  };
  const bar = {
    width: Math.max(2, size * 0.14),
    height: size * 0.66,
    borderRadius: 1,
    backgroundColor: color,
  };

  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, flexDirection: 'row' },
      ]}
    >
      {direction === 'prev' && <View style={bar} />}
      <View
        style={[
          triangle,
          direction === 'next'
            ? { borderLeftWidth: size * 0.46, borderLeftColor: color }
            : { borderRightWidth: size * 0.46, borderRightColor: color },
        ]}
      />
      {direction === 'next' && <View style={bar} />}
    </View>
  );
}

export function SeekStepIcon({
  direction,
  size = 24,
  color = Colors.textPrimary,
}: IconProps & { direction: 'back' | 'forward' }) {
  const arrowPosition =
    direction === 'back' ? { left: size * 0.08 } : { right: size * 0.08 };

  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          position: 'absolute',
          width: size * 0.92,
          height: size * 0.92,
          borderRadius: size * 0.46,
          borderWidth: Math.max(1.4, size * 0.07),
          borderColor: color,
        }}
      />
      <View
        style={[
          {
            position: 'absolute',
            top: -size * 0.04,
            width: 0,
            height: 0,
            borderLeftWidth: size * 0.16,
            borderRightWidth: size * 0.16,
            borderBottomWidth: size * 0.22,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
            transform: [{ rotate: direction === 'back' ? '-35deg' : '35deg' }],
          },
          arrowPosition,
        ]}
      />
      <Text
        style={{
          fontSize: size * 0.32,
          fontWeight: '600',
          color,
          fontVariant: ['tabular-nums'],
        }}
      >
        10
      </Text>
    </View>
  );
}

export function RefreshIcon({
  size = 18,
  color = Colors.textSecondary,
}: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          position: 'absolute',
          width: size * 0.86,
          height: size * 0.86,
          borderRadius: size * 0.43,
          borderWidth: Math.max(1.4, size * 0.08),
          borderColor: color,
          borderTopColor: 'transparent',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: -size * 0.06,
          right: size * 0.08,
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.16,
          borderRightWidth: size * 0.16,
          borderBottomWidth: size * 0.2,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
          transform: [{ rotate: '30deg' }],
        }}
      />
    </View>
  );
}

const RAY_ANGLES = [
  '0deg',
  '45deg',
  '90deg',
  '135deg',
  '180deg',
  '225deg',
  '270deg',
  '315deg',
];

export function SunIcon({ size = 20, color = Colors.textPrimary }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {RAY_ANGLES.map(angle => (
        <View
          key={angle}
          style={{
            position: 'absolute',
            width: Math.max(1.4, size * 0.055),
            height: size * 0.16,
            borderRadius: 1,
            backgroundColor: color,
            transform: [{ rotate: angle }, { translateY: -size * 0.36 }],
          }}
        />
      ))}
      <View
        style={{
          width: size * 0.4,
          height: size * 0.4,
          borderRadius: size * 0.2,
          borderWidth: Math.max(1.4, size * 0.06),
          borderColor: color,
        }}
      />
    </View>
  );
}

export function SettingsIcon({
  size = 20,
  color = Colors.textPrimary,
}: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {RAY_ANGLES.map(angle => (
        <View
          key={angle}
          style={{
            position: 'absolute',
            width: Math.max(2, size * 0.13),
            height: size * 0.26,
            borderRadius: 1,
            backgroundColor: color,
            transform: [{ rotate: angle }, { translateY: -size * 0.4 }],
          }}
        />
      ))}
      <View
        style={{
          width: size * 0.6,
          height: size * 0.6,
          borderRadius: size * 0.3,
          borderWidth: Math.max(1.6, size * 0.09),
          borderColor: color,
        }}
      />
    </View>
  );
}

export function SpeakerIcon({
  size = 20,
  color = Colors.textPrimary,
  muted = false,
}: IconProps & { muted?: boolean }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginLeft: size * 0.08,
        }}
      >
        <View
          style={{
            width: size * 0.16,
            height: size * 0.28,
            backgroundColor: color,
            borderTopLeftRadius: 2,
            borderBottomLeftRadius: 2,
          }}
        />
        <View
          style={{
            width: 0,
            height: 0,
            borderTopWidth: size * 0.28,
            borderBottomWidth: size * 0.28,
            borderRightWidth: size * 0.32,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            borderRightColor: color,
            marginLeft: size * 0.02,
          }}
        />
      </View>
      {!muted && (
        <View
          style={{
            position: 'absolute',
            right: size * 0.04,
            width: size * 0.5,
            height: size * 0.5,
            borderRadius: size * 0.25,
            borderWidth: Math.max(1.3, size * 0.075),
            borderColor: color,
            borderLeftColor: 'transparent',
          }}
        />
      )}
      {muted && (
        <View
          style={{
            position: 'absolute',
            width: Math.max(1.6, size * 0.08),
            height: size * 0.9,
            borderRadius: 2,
            backgroundColor: color,
            transform: [{ rotate: '-45deg' }],
          }}
        />
      )}
    </View>
  );
}

export function AspectIcon({
  size = 20,
  color = Colors.textPrimary,
}: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.94,
          height: size * 0.72,
          borderRadius: size * 0.16,
          borderWidth: Math.max(1.4, size * 0.08),
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.4,
            height: size * 0.26,
            borderRadius: 1,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function FolderIcon({
  size = 32,
  color = Colors.textSecondary,
}: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          position: 'absolute',
          top: size * 0.16,
          left: size * 0.04,
          width: size * 0.42,
          height: size * 0.18,
          backgroundColor: color,
          borderTopLeftRadius: size * 0.07,
          borderTopRightRadius: size * 0.07,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.28,
          left: size * 0.02,
          width: size * 0.96,
          height: size * 0.56,
          backgroundColor: color,
          borderRadius: size * 0.09,
        }}
      />
    </View>
  );
}

export function VideoIcon({
  size = 32,
  color = Colors.textTertiary,
}: IconProps) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.72,
        borderRadius: size * 0.14,
        borderWidth: Math.max(1.4, size * 0.055),
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <PlayIcon size={size * 0.32} color={color} />
    </View>
  );
}

export function LockIcon({
  size = 32,
  color = Colors.textSecondary,
}: IconProps) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: size * 0.06,
          width: size * 0.46,
          height: size * 0.46,
          borderWidth: Math.max(1.6, size * 0.06),
          borderColor: color,
          borderBottomWidth: 0,
          borderTopLeftRadius: size * 0.23,
          borderTopRightRadius: size * 0.23,
        }}
      />
      <View
        style={{
          width: size * 0.68,
          height: size * 0.5,
          borderRadius: size * 0.08,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function CheckIcon({ size = 18, color = Colors.accent }: IconProps) {
  const thickness = Math.max(1.6, size * 0.11);
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          position: 'absolute',
          left: size * 0.1,
          top: size * 0.62,
          width: size * 0.34,
          height: thickness,
          borderRadius: thickness,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.32,
          top: size * 0.5,
          width: size * 0.6,
          height: thickness,
          borderRadius: thickness,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

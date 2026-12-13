import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { radii, spacing, typography, useTheme, type Palette } from '@/theme';

type MessageProps = {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
};

function MessageView({ icon, title, message, actionLabel, onAction, testID }: MessageProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.center} testID={testID}>
      <View style={styles.iconCircle}>
        <Icon name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

export function ErrorState(props: { message: string; onRetry: () => void }) {
  return (
    <MessageView
      testID="error-state"
      icon="wifi-off"
      title="That didn't load"
      message={props.message}
      actionLabel="Try again"
      onAction={props.onRetry}
    />
  );
}

export function EmptyState(props: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return <MessageView testID="empty-state" icon="compass" {...props} />;
}

export function LoadingScreen({ label }: { label?: string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.center} accessibilityLabel={label ?? 'Loading'} testID="loading-screen">
      <ActivityIndicator size="large" color={colors.primary} />
      {label ? <Text style={styles.message}>{label}</Text> : null}
    </View>
  );
}

/** A softly pulsing placeholder tile, shown while the first page loads. */
export function SkeletonBlock({ width, height }: { width: number; height: number }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop(); // Session 5: stop what you start
  }, [opacity]);

  return (
    <Animated.View
      style={{ width, height, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt, opacity }}
    />
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
      gap: spacing.md,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { ...typography.title, color: colors.text, textAlign: 'center' },
    message: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  });

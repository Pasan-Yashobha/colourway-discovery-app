import React, { useMemo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components';
import { regionColors, spacing, typography, useTheme, type Palette } from '@/theme';

const BRAND_DOTS = [
  regionColors.Africa,
  regionColors.Americas,
  regionColors.Asia,
  regionColors.Europe,
  regionColors.Oceania,
  regionColors.Antarctic,
];

type AuthLayoutProps = { title: string; subtitle: string; children: React.ReactNode };

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no">
              {BRAND_DOTS.map(color => (
                <View key={color} style={[styles.dot, { backgroundColor: color }]} />
              ))}
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <View style={styles.fields}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    fill: { flex: 1 },
    // maxWidth keeps the form readable on tablets
    content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    form: { width: '100%', maxWidth: 440, gap: spacing.sm },
    dots: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
    dot: { width: 26, height: 26, borderRadius: 13 },
    title: { ...typography.display, color: colors.text },
    subtitle: { ...typography.body, color: colors.textMuted },
    fields: { gap: spacing.lg, marginTop: spacing.xl },
  });

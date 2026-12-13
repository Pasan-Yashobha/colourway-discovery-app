import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { IconButton } from './IconButton';
import { MIN_TOUCH, radii, spacing, typography, useTheme, type Palette } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  secure?: boolean;
};

export function TextField({ label, error, secure = false, ...inputProps }: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, !!error && styles.fieldError]}>
        <TextInput
          {...inputProps}
          style={styles.input}
          secureTextEntry={hidden}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          autoCapitalize={inputProps.autoCapitalize ?? 'none'}
        />
        {secure ? (
          <IconButton
            icon={hidden ? 'eye' : 'eye-off'}
            label={hidden ? 'Show password' : 'Hide password'}
            color={colors.textMuted}
            onPress={() => setHidden(value => !value)}
          />
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    wrapper: { gap: spacing.xs },
    label: { ...typography.label, color: colors.text },
    field: {
      minHeight: MIN_TOUCH + 4,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingLeft: spacing.lg,
    },
    fieldError: { borderColor: colors.danger },
    input: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.md },
    error: { ...typography.caption, color: colors.danger },
  });

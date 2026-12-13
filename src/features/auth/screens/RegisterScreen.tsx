import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Icon, TextField } from '@/components';
import { MIN_TOUCH, radii, spacing, typography, useTheme, type Palette } from '@/theme';
import { getErrorMessage } from '@/utils/errors';
import type { AuthStackParamList } from '@/navigation/types';
import { useRegisterMutation } from '../api/authApi';
import { registerSchema, type RegisterForm } from '../validation';
import { AuthLayout } from './AuthLayout';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [register, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirm, ...body }) => {
    setServerError(null);
    const result = await register(body);
    if ('error' in result) {
      setServerError(getErrorMessage(result.error));
      return;
    }
    // Simulated registration: send the person back to sign in (assignment requirement).
    navigation.replace('Login', { registeredAs: body.username });
  });

  const field = (
    name: keyof RegisterForm,
    label: string,
    extra: Partial<React.ComponentProps<typeof TextField>> = {},
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur } }) => (
        <TextField
          label={label}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={formState.errors[name]?.message}
          testID={`register-${name}`}
          {...extra}
        />
      )}
    />
  );

  return (
    <AuthLayout title="Create account" subtitle="It takes a minute. No email is sent.">
      {field('firstName', 'First name', { autoCapitalize: 'words' })}
      {field('lastName', 'Last name', { autoCapitalize: 'words' })}
      {field('username', 'Username', { autoCorrect: false })}
      {field('email', 'Email', { keyboardType: 'email-address', autoCorrect: false })}
      {field('password', 'Password', { secure: true })}
      {field('confirmPassword', 'Confirm password', { secure: true })}

      {serverError ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{serverError}</Text>
        </View>
      ) : null}

      <Button title="Create account" onPress={onSubmit} loading={isLoading} testID="register-submit" />
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        style={styles.linkTarget}>
        <Text style={styles.link}>I already have an account</Text>
      </Pressable>
    </AuthLayout>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    errorBox: {
      flexDirection: 'row',
      gap: spacing.sm,
      alignItems: 'center',
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.dangerSurface,
    },
    errorText: { ...typography.label, color: colors.danger, flex: 1 },
    linkTarget: { minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
    link: { ...typography.label, color: colors.primary },
  });

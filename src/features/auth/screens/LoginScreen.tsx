import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Icon, TextField } from '@/components';
import { MIN_TOUCH, radii, spacing, typography, useTheme, type Palette } from '@/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { AuthStackParamList } from '@/navigation/types';
import { clearAuthError } from '../state/authSlice';
import { selectAuth } from '../state/authSelectors';
import { signIn } from '../state/authThunks';
import { DEMO_ACCOUNT, loginSchema, type LoginForm } from '../validation';
import { AuthLayout } from './AuthLayout';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(selectAuth);
  const registeredAs = route.params?.registeredAs;

  const { control, handleSubmit, setValue, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: registeredAs ?? '', password: '' },
  });

  useEffect(() => () => void dispatch(clearAuthError()), [dispatch]);

  const onSubmit = handleSubmit(values => {
    dispatch(signIn({ username: values.username.trim(), password: values.password }));
  });

  const useDemoAccount = () => {
    setValue('username', DEMO_ACCOUNT.username, { shouldValidate: true });
    setValue('password', DEMO_ACCOUNT.password, { shouldValidate: true });
  };

  return (
    <AuthLayout title="Colourway" subtitle="Sign in to keep your wishlist of countries.">
      {registeredAs ? (
        <View style={styles.info} accessibilityLiveRegion="polite">
          <Icon name="info" size={18} color={colors.info} />
          <Text style={styles.infoText}>
            Account created. DummyJSON is a mock service and does not store new users, so sign in with
            the demo account.
          </Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Username"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={formState.errors.username?.message}
            autoCorrect={false}
            textContentType="username"
            testID="login-username"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={formState.errors.password?.message}
            secure
            textContentType="password"
            testID="login-password"
          />
        )}
      />

      {error ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite" testID="login-error">
          <Icon name="alert-circle" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Button
        title="Sign in"
        onPress={onSubmit}
        loading={status === 'loading'}
        testID="login-submit"
      />
      <Pressable
        onPress={useDemoAccount}
        accessibilityRole="button"
        accessibilityLabel="Fill in the demo account"
        style={styles.linkTarget}
        testID="demo-account">
        <Text style={styles.link}>Use the demo account</Text>
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('Register')}
        accessibilityRole="button"
        style={styles.linkTarget}
        testID="go-register">
        <Text style={styles.link}>New here? Create an account</Text>
      </Pressable>
    </AuthLayout>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    info: {
      flexDirection: 'row',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.infoSurface,
    },
    infoText: { ...typography.caption, color: colors.info, flex: 1 },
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

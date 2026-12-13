import React, { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Icon, Screen } from '@/components';
import { MIN_TOUCH, radii, spacing, typography, useTheme, type Palette } from '@/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/state/authSelectors';
import { signOut } from '@/features/auth/state/authThunks';
import { selectFavouriteCount } from '@/features/favourites/state/favouritesSelectors';

export function ProfileScreen() {
  const { colors, mode, toggleTheme } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const savedCount = useAppSelector(selectFavouriteCount);

  const initials = user ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}` : '';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatar} accessibilityIgnoresInvertColors />
          ) : (
            <View style={[styles.avatar, styles.initials]}>
              <Text style={styles.initialsText}>{initials}</Text>
            </View>
          )}
          <Text style={styles.name} testID="profile-name">
            {user ? `${user.firstName} ${user.lastName}` : 'Guest'}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.line}>
            <Icon name="bookmark" size={20} color={colors.primary} />
            <Text style={styles.lineLabel}>Saved countries</Text>
            <Text style={styles.lineValue}>{savedCount}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.line}>
            <Icon name={mode === 'dark' ? 'moon' : 'sun'} size={20} color={colors.primary} />
            <Text style={styles.lineLabel}>Dark mode</Text>
            <Switch
              testID="dark-mode-switch"
              value={mode === 'dark'}
              onValueChange={toggleTheme}
              accessibilityLabel="Dark mode"
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>
        </View>

        <Button
          title="Sign out"
          icon="log-out"
          variant="secondary"
          onPress={() => dispatch(signOut())}
          testID="sign-out"
        />
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { padding: spacing.xl, gap: spacing.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
    identity: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.lg },
    avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.surfaceAlt },
    initials: { alignItems: 'center', justifyContent: 'center' },
    initialsText: { ...typography.title, color: colors.primary },
    name: { ...typography.title, color: colors.text, marginTop: spacing.sm },
    email: { ...typography.body, color: colors.textMuted },
    card: { backgroundColor: colors.surface, borderRadius: radii.md, paddingHorizontal: spacing.lg },
    line: { minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    lineLabel: { ...typography.body, color: colors.text, flex: 1 },
    lineValue: { ...typography.heading, color: colors.text },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  });

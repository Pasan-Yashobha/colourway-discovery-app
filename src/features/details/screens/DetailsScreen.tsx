import React, { useMemo } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ErrorState, FlagOrb, Icon, IconButton, LoadingScreen, type IconName } from '@/components';
import { regionColors, radii, spacing, typography, useTheme, type Palette, type Region } from '@/theme';
import { formatNumber } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsFavourite } from '@/features/favourites/state/favouritesSelectors';
import { toggleFavourite } from '@/features/favourites/state/favouritesSlice';
import type { DetailsParams } from '@/navigation/types';
import { useGetCountryByCodeQuery } from '../api/detailsApi';
import type { CountryDetails } from '../types';

/** Minimal structural props, so the same screen works inside both stacks. */
type Props = {
  route: { params: DetailsParams };
  navigation: { goBack: () => void };
};

export function DetailsScreen({ route, navigation }: Props) {
  const { code } = route.params; // the screen receives only an ID and loads the rest itself
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const { data, isLoading, isError, error, refetch } = useGetCountryByCodeQuery(code);
  const saved = useAppSelector(state => selectIsFavourite(state, code));

  const back = (
    <View style={styles.backRow}>
      <IconButton
        icon="arrow-left"
        label="Go back"
        onPress={navigation.goBack}
        color={colors.text}
        background={colors.surface}
        testID="details-back"
      />
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.page} edges={['top']}>
        {back}
        <LoadingScreen label="Loading country" />
      </SafeAreaView>
    );
  }
  if (isError || !data) {
    return (
      <SafeAreaView style={styles.page} edges={['top']}>
        {back}
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  const tint = regionColors[data.region as Region] ?? regionColors.Other;
  const onToggle = () =>
    dispatch(
      toggleFavourite({
        now: Date.now(),
        country: {
          code: data.code,
          name: data.name,
          region: data.region,
          capital: data.capital[0],
          population: data.population,
          flag: data.flag,
        },
      }),
    );
  const openMaps = () =>
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.name)}`);

  return (
    <View style={styles.page} testID="details-screen">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, { backgroundColor: tint }]}>
          <SafeAreaView edges={['top']}>
            <View style={styles.backRow}>
              <IconButton
                icon="arrow-left"
                label="Go back"
                onPress={navigation.goBack}
                color={colors.onTile}
                background={colors.scrim}
                testID="details-back"
              />
            </View>
            <View style={styles.heroBody}>
              <FlagOrb uri={data.flag} size={132} />
              <Text style={styles.name} accessibilityRole="header">
                {data.name}
              </Text>
              <Text style={styles.official}>{data.officialName}</Text>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <View style={styles.actions}>
            <View style={styles.actionMain}>
              <Button
                testID="details-save"
                title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
                icon={saved ? 'check' : 'plus'}
                variant={saved ? 'secondary' : 'primary'}
                onPress={onToggle}
              />
            </View>
            <IconButton
              icon="map"
              label={`Open ${data.name} in Maps`}
              onPress={openMaps}
              color={colors.text}
              background={colors.surfaceAlt}
            />
          </View>

          <View style={styles.facts}>
            <Fact icon="globe" label="Region" value={data.region} colors={colors} />
            <Fact
              icon="map-pin"
              label={data.capital.length > 1 ? 'Capitals' : 'Capital'}
              value={data.capital.join(', ') || 'None'}
              colors={colors}
            />
            <Fact icon="users" label="Population" value={formatNumber(data.population)} colors={colors} />
            <Fact
              icon="maximize"
              label="Area"
              value={data.area === undefined ? 'Unknown' : `${formatNumber(data.area)} km²`}
              colors={colors}
            />
            <Fact icon="message-circle" label="Languages" value={listOrNone(data.languages)} colors={colors} />
            <Fact icon="dollar-sign" label="Currency" value={listOrNone(data.currencies)} colors={colors} />
            <Fact icon="clock" label="Time zones" value={listOrNone(data.timezones)} colors={colors} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function listOrNone(values: string[]): string {
  return values.length > 0 ? values.join(', ') : 'Not listed';
}

function Fact({
  icon,
  label,
  value,
  colors,
}: {
  icon: IconName;
  label: string;
  value: string;
  colors: Palette;
}) {
  return (
    <View style={factStyles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[factStyles.icon, { backgroundColor: colors.surfaceAlt }]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={factStyles.text}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const factStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
});

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: spacing.xxl },
    backRow: { paddingHorizontal: spacing.sm, paddingTop: spacing.xs },
    hero: { borderBottomLeftRadius: radii.lg, borderBottomRightRadius: radii.lg },
    heroBody: { alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.xl, paddingHorizontal: spacing.xl },
    name: { ...typography.display, color: colors.onTile, textAlign: 'center' },
    official: { ...typography.body, color: colors.onTile, textAlign: 'center', opacity: 0.9 },
    body: { padding: spacing.xl, gap: spacing.xl, width: '100%', maxWidth: 640, alignSelf: 'center' },
    actions: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
    actionMain: { flex: 1 },
    facts: { gap: spacing.lg },
  });

export type { CountryDetails };

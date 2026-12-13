import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlagOrb, Icon, IconButton } from '@/components';
import { regionColors, radii, spacing, typography, useTheme, type Region } from '@/theme';
import { formatCompact } from '@/utils/format';
import type { CountrySummary } from '../types';

type DestinationCardProps = {
  country: CountrySummary;
  width: number;
  saved: boolean;
  onOpen: (code: string) => void;
  onToggleSaved: (country: CountrySummary) => void;
};

/**
 * A tile painted in its region's colour. The flag is a big circle that bleeds off the
 * top-right corner; the save button sits top-left in a 48 x 48 touch target.
 */
function DestinationCardBase({ country, width, saved, onOpen, onToggleSaved }: DestinationCardProps) {
  const { colors } = useTheme();
  const tint = regionColors[country.region as Region] ?? regionColors.Other;
  const orb = width * 0.66;
  const styles = useMemo(
    () => createStyles(width, orb, tint, colors.onTile),
    [width, orb, tint, colors.onTile],
  );

  return (
    <Pressable
      testID={`country-card-${country.code}`}
      onPress={() => onOpen(country.code)}
      accessibilityRole="button"
      accessibilityLabel={`${country.name}, ${country.region}. Open details`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View style={styles.orb}>
        <FlagOrb uri={country.flag} size={orb} />
      </View>

      <View style={styles.save}>
        <IconButton
          testID={`save-toggle-${country.code}`}
          icon={saved ? 'check' : 'plus'}
          label={saved ? `Remove ${country.name} from wishlist` : `Save ${country.name} to wishlist`}
          selected={saved}
          onPress={() => onToggleSaved(country)}
          color={saved ? tint : colors.onTile}
          background={saved ? colors.scrimStrong : colors.scrim}
        />
      </View>

      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {country.name}
        </Text>
        <View style={styles.facts}>
          {country.capital ? (
            <View style={styles.fact}>
              <Icon name="map-pin" size={13} color={colors.onTile} />
              <Text style={styles.factText} numberOfLines={1}>
                {country.capital}
              </Text>
            </View>
          ) : null}
          {country.population !== undefined ? (
            <View style={styles.fact}>
              <Icon name="users" size={13} color={colors.onTile} />
              <Text style={styles.factText}>{formatCompact(country.population)}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export const DestinationCard = memo(DestinationCardBase);

const createStyles = (width: number, orb: number, tint: string, onTile: string) =>
  StyleSheet.create({
    tile: {
      width,
      height: width * 1.18,
      borderRadius: radii.lg,
      backgroundColor: tint,
      overflow: 'hidden',
      justifyContent: 'flex-end',
      padding: spacing.md,
    },
    pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
    orb: { position: 'absolute', top: -orb * 0.16, right: -orb * 0.3 },
    save: { position: 'absolute', top: spacing.sm, left: spacing.sm },
    text: { gap: spacing.xs },
    name: { ...typography.heading, fontSize: 20, lineHeight: 23, fontWeight: '800', color: onTile },
    facts: { gap: 2 },
    fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    factText: { ...typography.caption, color: onTile, flexShrink: 1 },
  });

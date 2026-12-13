import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlagOrb, IconButton } from '@/components';
import { regionColors, radii, spacing, typography, useTheme, type Palette, type Region } from '@/theme';
import type { Favourite } from '../state/favouritesSlice';

type WishlistRowProps = {
  item: Favourite;
  onOpen: (code: string) => void;
  onRemove: (item: Favourite) => void;
};

function WishlistRowBase({ item, onOpen, onRemove }: WishlistRowProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const tint = regionColors[item.region as Region] ?? regionColors.Other;

  return (
    <Pressable
      testID={`wishlist-row-${item.code}`}
      onPress={() => onOpen(item.code)}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.region}. Open details`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.stripe, { backgroundColor: tint }]} />
      <FlagOrb uri={item.flag} size={52} ringColor={tint} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {item.capital ? `${item.capital}, ${item.region}` : item.region}
        </Text>
      </View>
      <IconButton
        testID={`wishlist-remove-${item.code}`}
        icon="trash-2"
        label={`Remove ${item.name} from wishlist`}
        onPress={() => onRemove(item)}
        color={colors.textMuted}
      />
    </Pressable>
  );
}

export const WishlistRow = memo(WishlistRowBase);

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: 76,
      paddingRight: spacing.sm,
      paddingLeft: spacing.lg,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    pressed: { opacity: 0.85 },
    stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
    text: { flex: 1, gap: 2 },
    name: { ...typography.heading, color: colors.text },
    meta: { ...typography.caption, color: colors.textMuted },
  });

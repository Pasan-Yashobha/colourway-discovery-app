import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { EmptyState, Screen } from '@/components';
import { spacing, typography, useTheme, type Palette } from '@/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { MainTabParamList, WishlistStackParamList } from '@/navigation/types';
import { WishlistRow } from '../components/WishlistRow';
import { selectFavourites } from '../state/favouritesSelectors';
import { toggleFavourite, type Favourite } from '../state/favouritesSlice';

type Props = CompositeScreenProps<
  NativeStackScreenProps<WishlistStackParamList, 'Wishlist'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function WishlistScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectFavourites);

  const open = useCallback((code: string) => navigation.navigate('Details', { code }), [navigation]);
  const remove = useCallback(
    (item: Favourite) => dispatch(toggleFavourite({ country: item, now: Date.now() })),
    [dispatch],
  );

  return (
    <Screen>
      <FlatList
        testID="wishlist-list"
        data={items}
        keyExtractor={item => item.code}
        renderItem={({ item }) => <WishlistRow item={item} onOpen={open} onRemove={remove} />}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Wishlist
            </Text>
            <Text style={styles.subtitle}>
              {items.length === 0
                ? 'Countries you save show up here.'
                : `${items.length} ${items.length === 1 ? 'country' : 'countries'} saved`}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Nothing saved yet"
            message="Tap the plus on a country to keep it here."
            actionLabel="Browse countries"
            onAction={() => navigation.navigate('ExploreTab', { screen: 'Explore' })}
          />
        }
      />
    </Screen>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
    header: { gap: spacing.xs, paddingBottom: spacing.md },
    title: { ...typography.display, color: colors.text },
    subtitle: { ...typography.body, color: colors.textMuted },
  });

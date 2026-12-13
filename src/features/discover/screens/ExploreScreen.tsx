import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { EmptyState, ErrorState, Screen, SkeletonBlock } from '@/components';
import { MIN_TOUCH, radii, spacing, typography, useTheme, type Palette } from '@/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/state/authSelectors';
import { selectSavedCodes } from '@/features/favourites/state/favouritesSelectors';
import { toggleFavourite } from '@/features/favourites/state/favouritesSlice';
import type { ExploreStackParamList } from '@/navigation/types';
import { DestinationCard } from '../components/DestinationCard';
import { selectFeed, selectFeedCountries, selectHasMore } from '../state/feedSelectors';
import { loadFeed } from '../state/feedThunks';
import type { CountrySummary } from '../types';

type Props = NativeStackScreenProps<ExploreStackParamList, 'Explore'>;

const SIDE = spacing.lg;
const GAP = spacing.md;

/** 2 columns on phones, 3 on large phones and small tablets, 4 on big tablets. */
export function columnsFor(width: number): number {
  if (width >= 1000) return 4;
  if (width >= 640) return 3;
  return 2;
}

export function ExploreScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const user = useAppSelector(selectUser);
  const feed = useAppSelector(selectFeed);
  const countries = useAppSelector(selectFeedCountries);
  const hasMore = useAppSelector(selectHasMore);
  const savedCodes = useAppSelector(selectSavedCodes);

  const columns = columnsFor(width);
  const tileWidth = Math.floor((width - SIDE * 2 - GAP * (columns - 1)) / columns);

  useEffect(() => {
    dispatch(loadFeed('initial'));
  }, [dispatch]);

  const openCountry = useCallback(
    (code: string) => navigation.navigate('Details', { code }),
    [navigation],
  );
  const toggleSaved = useCallback(
    (country: CountrySummary) => dispatch(toggleFavourite({ country, now: Date.now() })),
    [dispatch],
  );
  const loadMore = useCallback(() => dispatch(loadFeed('more')), [dispatch]);
  const refresh = useCallback(() => dispatch(loadFeed('refresh')), [dispatch]);
  const retryInitial = useCallback(() => dispatch(loadFeed('initial')), [dispatch]);

  const renderItem = useCallback(
    ({ item }: { item: CountrySummary }) => (
      <DestinationCard
        country={item}
        width={tileWidth}
        saved={savedCodes.has(item.code)}
        onOpen={openCountry}
        onToggleSaved={toggleSaved}
      />
    ),
    [tileWidth, savedCodes, openCountry, toggleSaved],
  );

  const header = (
    <View style={styles.header}>
      <Text style={styles.greeting} accessibilityRole="header" testID="greeting">
        {user ? `Hi ${user.firstName}` : 'Hi there'}
      </Text>
      <Text style={styles.subtitle}>Pick a country to see the facts.</Text>
      {feed.total ? (
        <View style={styles.progress} accessibilityLabel={`${countries.length} of ${feed.total} countries loaded`}>
          <View style={styles.track}>
            <View
              style={[styles.fill, { width: `${Math.min(100, (countries.length / feed.total) * 100)}%` }]}
            />
          </View>
          <Text style={styles.progressText} testID="progress-text">
            {countries.length} of {feed.total} loaded
          </Text>
        </View>
      ) : null}
      {feed.error && feed.status === 'ready' ? (
        <Text style={styles.warning} accessibilityLiveRegion="polite">
          Couldn't refresh. Showing what we already have.
        </Text>
      ) : null}
    </View>
  );

  const footer = (() => {
    if (feed.loadingMore) {
      return (
        <View style={styles.footer} testID="loading-more">
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.footerText}>Loading more countries</Text>
        </View>
      );
    }
    if (feed.loadMoreError) {
      return (
        <Pressable
          onPress={loadMore}
          accessibilityRole="button"
          style={styles.footer}
          testID="load-more-retry">
          <Text style={[styles.footerText, { color: colors.danger }]}>
            Couldn't load more. Tap to try again.
          </Text>
        </Pressable>
      );
    }
    if (feed.status === 'ready' && !hasMore && countries.length > 0) {
      return (
        <View style={styles.footer}>
          <Text style={styles.footerText}>That's every country.</Text>
        </View>
      );
    }
    return null;
  })();

  if (feed.status === 'error' && countries.length === 0) {
    return (
      <Screen>
        <ErrorState message={feed.error ?? ''} onRetry={retryInitial} />
      </Screen>
    );
  }

  if ((feed.status === 'idle' || feed.status === 'loading') && countries.length === 0) {
    return (
      <Screen>
        <View style={styles.skeletons} testID="explore-loading">
          {header}
          <View style={styles.skeletonGrid}>
            {Array.from({ length: columns * 3 }, (_, index) => (
              <SkeletonBlock key={index} width={tileWidth} height={tileWidth * 1.18} />
            ))}
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        testID="explore-list"
        key={columns} // numColumns cannot change on a mounted list
        data={countries}
        numColumns={columns}
        keyExtractor={item => item.code}
        renderItem={renderItem}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          <EmptyState
            title="No countries to show"
            message="Pull down to try again."
            actionLabel="Refresh"
            onAction={refresh}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.6}
        refreshing={feed.status === 'refreshing'}
        onRefresh={refresh}
        initialNumToRender={8}
        windowSize={7}
        removeClippedSubviews
      />
    </Screen>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    content: { paddingHorizontal: SIDE, paddingBottom: spacing.xxl, gap: GAP },
    row: { gap: GAP },
    header: { paddingTop: spacing.lg, paddingBottom: spacing.md, gap: spacing.xs },
    greeting: { ...typography.display, color: colors.text },
    subtitle: { ...typography.body, color: colors.textMuted },
    progress: { marginTop: spacing.md, gap: spacing.xs },
    track: { height: 8, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
    fill: { height: 8, borderRadius: radii.pill, backgroundColor: colors.primary },
    progressText: { ...typography.caption, color: colors.textMuted },
    warning: { ...typography.caption, color: colors.danger, marginTop: spacing.sm },
    footer: {
      minHeight: MIN_TOUCH,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
      paddingVertical: spacing.lg,
    },
    footerText: { ...typography.label, color: colors.textMuted },
    skeletons: { paddingHorizontal: SIDE },
    skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, marginTop: spacing.md },
  });

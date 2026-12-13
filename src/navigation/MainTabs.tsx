import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Icon } from '@/components';
import { MIN_TOUCH, typography, useTheme } from '@/theme';
import { badgeFor } from '@/utils/format';
import { useAppSelector } from '@/store/hooks';
import { DetailsScreen } from '@/features/details/screens/DetailsScreen';
import { ExploreScreen } from '@/features/discover/screens/ExploreScreen';
import { selectFavouriteCount } from '@/features/favourites/state/favouritesSelectors';
import { WishlistScreen } from '@/features/favourites/screens/WishlistScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import type { ExploreStackParamList, MainTabParamList, WishlistStackParamList } from './types';

const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
const WishlistStack = createNativeStackNavigator<WishlistStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function ExploreStackScreen() {
  return (
    <ExploreStack.Navigator screenOptions={{ headerShown: false }}>
      <ExploreStack.Screen name="Explore" component={ExploreScreen} />
      <ExploreStack.Screen name="Details" component={DetailsScreen} />
    </ExploreStack.Navigator>
  );
}

function WishlistStackScreen() {
  return (
    <WishlistStack.Navigator screenOptions={{ headerShown: false }}>
      <WishlistStack.Screen name="Wishlist" component={WishlistScreen} />
      <WishlistStack.Screen name="Details" component={DetailsScreen} />
    </WishlistStack.Navigator>
  );
}

export function MainTabs() {
  const { colors } = useTheme();
  const count = useAppSelector(selectFavouriteCount);

  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, minHeight: MIN_TOUCH + 12 },
        tabBarLabelStyle: { ...typography.caption, fontWeight: '700' },
        tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.onPrimary },
      }}>
      <Tabs.Screen
        name="ExploreTab"
        component={ExploreStackScreen}
        options={{
          title: 'Explore',
          tabBarButtonTestID: 'tab-explore',
          tabBarIcon: ({ color, size }) => <Icon name="compass" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="WishlistTab"
        component={WishlistStackScreen}
        options={{
          title: 'Wishlist',
          tabBarBadge: badgeFor(count),
          tabBarButtonTestID: 'tab-wishlist',
          tabBarIcon: ({ color, size }) => <Icon name="bookmark" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarButtonTestID: 'tab-profile',
          tabBarIcon: ({ color, size }) => <Icon name="user" size={size} color={color} />,
        }}
      />
    </Tabs.Navigator>
  );
}

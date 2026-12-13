import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { registeredAs?: string } | undefined;
  Register: undefined;
};

/** Both stacks can open a country, and always by code (never the whole object). */
export type DetailsParams = { code: string };

export type ExploreStackParamList = {
  Explore: undefined;
  Details: DetailsParams;
};

export type WishlistStackParamList = {
  Wishlist: undefined;
  Details: DetailsParams;
};

export type MainTabParamList = {
  ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
  WishlistTab: NavigatorScreenParams<WishlistStackParamList>;
  ProfileTab: undefined;
};

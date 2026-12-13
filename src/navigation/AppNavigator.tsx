import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { LoadingScreen } from '@/components';
import { useTheme } from '@/theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuth, selectIsAuthenticated } from '@/features/auth/state/authSelectors';
import { restoreSession } from '@/features/auth/state/authThunks';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';

/** Auth flow and the signed-in app are separate trees; the token decides which one shows. */
export function AppNavigator() {
  const { colors, mode } = useTheme();
  const dispatch = useAppDispatch();
  const { restoring } = useAppSelector(selectAuth);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      {restoring ? (
        <LoadingScreen />
      ) : (
        <NavigationContainer theme={navTheme}>
          {isAuthenticated ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
      )}
    </>
  );
}

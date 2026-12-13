import { baseApi } from '@/api/baseApi';
import { API_ERRORS } from '@/api/constants';
import { clearTokens, loadTokens, saveTokens } from '@/services/secureStorage';
import { getErrorMessage } from '@/utils/errors';
import type { AppThunk } from '@/store';
import { favouritesCleared } from '@/features/favourites/state/favouritesSlice';
import { hydrateFavourites } from '@/features/favourites/state/favouritesThunks';
import { feedReset } from '@/features/discover/state/feedSlice';
import { authApi } from '../api/authApi';
import type { SignInRequest } from '../types';
import { clearUser, loadUser, saveUser } from '../utils/userStorage';
import { loginFailure, loginRequest, loginSuccess, logout, restoreFinished } from './authSlice';

/** Sign in, then keep the token in Keychain and the profile in MMKV. */
export const signIn =
  (credentials: SignInRequest): AppThunk<Promise<boolean>> =>
  async dispatch => {
    dispatch(loginRequest());
    const result = await dispatch(authApi.endpoints.login.initiate(credentials));

    if ('error' in result) {
      dispatch(loginFailure(getErrorMessage(result.error)));
      return false;
    }

    const { accessToken, refreshToken, user } = result.data;
    try {
      await saveTokens({ accessToken, refreshToken });
      saveUser(user);
    } catch {
      dispatch(loginFailure(API_ERRORS.generic));
      return false;
    }

    dispatch(hydrateFavourites(user.id));
    dispatch(loginSuccess({ token: accessToken, user }));
    return true;
  };

/** On launch: if Keychain still has tokens, skip the sign-in screen. */
export const restoreSession = (): AppThunk<Promise<void>> => async dispatch => {
  try {
    const tokens = await loadTokens();
    const user = loadUser();
    if (tokens && user) {
      dispatch(hydrateFavourites(user.id));
      dispatch(loginSuccess({ token: tokens.accessToken, user }));
      return;
    }
  } catch {
    // fall through to the sign-in screen
  }
  dispatch(restoreFinished());
};

/** Logout clears the session everywhere: Keychain, MMKV profile, and in-memory state. */
export const signOut = (): AppThunk<Promise<void>> => async dispatch => {
  await clearTokens().catch(() => undefined);
  clearUser();
  dispatch(favouritesCleared());
  dispatch(feedReset());
  dispatch(baseApi.util.resetApiState());
  dispatch(logout());
};

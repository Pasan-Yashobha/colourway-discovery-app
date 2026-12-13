import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';
import { baseApi } from '@/api/baseApi';
import authReducer from '@/features/auth/state/authSlice';
import feedReducer from '@/features/discover/state/feedSlice';
import favouritesReducer from '@/features/favourites/state/favouritesSlice';
import { startFavouritesPersistence } from './persistence';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    feed: feedReducer,
    favourites: favouritesReducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
});

startFavouritesPersistence(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<Result = void> = ThunkAction<Result, RootState, unknown, UnknownAction>;

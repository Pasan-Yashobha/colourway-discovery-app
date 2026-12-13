import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '../types';

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  /** True while the app checks Keychain for a saved session on launch. */
  restoring: boolean;
};

export const initialAuthState: AuthState = {
  token: null,
  user: null,
  status: 'idle',
  error: null,
  restoring: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    loginRequest(state) {
      state.status = 'loading';
      state.error = null;
    },
    loginSuccess(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.status = 'idle';
      state.error = null;
      state.restoring = false;
    },
    loginFailure(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    restoreFinished(state) {
      state.restoring = false;
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.status = 'idle';
      state.error = null;
      state.restoring = false;
    },
    clearAuthError(state) {
      state.error = null;
      state.status = 'idle';
    },
  },
});

export const { loginRequest, loginSuccess, loginFailure, restoreFinished, logout, clearAuthError } =
  authSlice.actions;
export default authSlice.reducer;

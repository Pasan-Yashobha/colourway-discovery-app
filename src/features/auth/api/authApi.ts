import { baseApi } from '@/api/baseApi';
import { AUTH_BASE_URL } from '@/api/config';
import type {
  AuthSession,
  AuthUser,
  RegisterRequest,
  SignInRequest,
  SignInResponse,
} from '../types';

export const authApi = baseApi.injectEndpoints({
  endpoints: build => ({
    login: build.mutation<AuthSession, SignInRequest>({
      query: body => ({
        url: `${AUTH_BASE_URL}/auth/login`,
        method: 'POST',
        body: { ...body, expiresInMins: 60 },
      }),
      transformResponse: ({
        accessToken,
        refreshToken,
        ...user
      }: SignInResponse): AuthSession => ({ accessToken, refreshToken, user }),
    }),
    // DummyJSON only simulates this: the new user is never stored, so it cannot sign in later.
    register: build.mutation<AuthUser, RegisterRequest>({
      query: body => ({ url: `${AUTH_BASE_URL}/users/add`, method: 'POST', body }),
    }),
  }),
});

export const { useRegisterMutation } = authApi;

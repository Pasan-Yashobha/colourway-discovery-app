export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type SignInRequest = { username: string; password: string };

export type SignInResponse = AuthUser & { accessToken: string; refreshToken: string };

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

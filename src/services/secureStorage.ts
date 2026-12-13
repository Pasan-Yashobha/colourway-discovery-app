import * as Keychain from 'react-native-keychain';

export type AuthTokens = { accessToken: string; refreshToken: string };

const TOKENS_SERVICE = 'colourway.auth';
const TOKENS_USERNAME = 'tokens';

function isTokens(value: unknown): value is AuthTokens {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as AuthTokens).accessToken === 'string' &&
    typeof (value as AuthTokens).refreshToken === 'string'
  );
}

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await Keychain.setGenericPassword(TOKENS_USERNAME, JSON.stringify(tokens), {
    service: TOKENS_SERVICE,
  });
}

export async function loadTokens(): Promise<AuthTokens | null> {
  const credentials = await Keychain.getGenericPassword({
    service: TOKENS_SERVICE,
  });
  if (!credentials) return null;
  try {
    const parsed: unknown = JSON.parse(credentials.password);
    return isTokens(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  await Keychain.resetGenericPassword({ service: TOKENS_SERVICE });
}

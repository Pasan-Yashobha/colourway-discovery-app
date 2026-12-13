import { AUTH_ERRORS, loginSchema, registerSchema } from '@/features/auth/validation';

const validRegistration = {
  firstName: 'Nimali',
  lastName: 'Perera',
  username: 'nimali_p',
  email: 'nimali@example.com',
  password: 'Passw0rdOK',
  confirmPassword: 'Passw0rdOK',
};

function firstMessage(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe('loginSchema', () => {
  test('accepts the DummyJSON demo account', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true);
  });

  test.each([
    [{ username: '', password: 'emilyspass' }, AUTH_ERRORS.usernameRequired],
    [{ username: 'em', password: 'emilyspass' }, AUTH_ERRORS.usernameShort],
    [{ username: 'emilys', password: '' }, AUTH_ERRORS.passwordRequired],
    [{ username: 'emilys', password: '123' }, AUTH_ERRORS.passwordShort],
  ])('rejects %o with a clear message', (input, message) => {
    expect(firstMessage(loginSchema.safeParse(input))).toBe(message);
  });
});

describe('registerSchema', () => {
  test('accepts a complete, valid form', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  test.each([
    [{ email: 'not-an-email' }, AUTH_ERRORS.emailInvalid],
    [{ username: 'has space' }, AUTH_ERRORS.usernameFormat],
    [{ password: 'short1', confirmPassword: 'short1' }, AUTH_ERRORS.newPasswordShort],
    [{ password: 'onlyletters', confirmPassword: 'onlyletters' }, AUTH_ERRORS.newPasswordMix],
    [{ confirmPassword: 'different1A' }, AUTH_ERRORS.confirmMismatch],
  ])('rejects %o', (override, message) => {
    const result = registerSchema.safeParse({ ...validRegistration, ...override });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map(issue => issue.message)).toContain(message);
  });
});

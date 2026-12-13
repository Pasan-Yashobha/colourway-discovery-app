import { API_ERRORS } from '@/api/constants';
import { getErrorMessage } from '@/utils/errors';

test.each([
  [{ status: 'FETCH_ERROR' }, API_ERRORS.network],
  [{ status: 'TIMEOUT_ERROR' }, API_ERRORS.timeout],
  [{ status: 'PARSING_ERROR' }, API_ERRORS.badResponse],
  [{ status: 503, data: null }, API_ERRORS.server],
  [{ status: 400, data: { message: 'Invalid credentials' } }, 'Invalid credentials'],
  [{ status: 404, data: null }, API_ERRORS.generic],
  [{ status: 'CUSTOM_ERROR', error: 'Bad shape' }, 'Bad shape'],
  [undefined, API_ERRORS.generic],
])('maps %o', (error, expected) => {
  expect(getErrorMessage(error)).toBe(expected);
});

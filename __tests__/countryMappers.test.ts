import {
  buildPage,
  flagUrl,
  mergeCountry,
  normalizeRegion,
  parseListPage,
} from '@/features/discover/utils/countryMappers';
import { toCountryDetails } from '@/features/details/utils/toCountryDetails';
import { badgeFor, formatCompact } from '@/utils/format';

const listJson = {
  status: 'OK',
  total: 249,
  data: { lk: { country: 'Sri Lanka', region: 'Asia' }, AD: { country: 'Andorra', region: 'Europe' } },
};

describe('parseListPage', () => {
  test('reads rows, upper-cases codes and keeps the total', () => {
    const page = parseListPage(listJson);
    expect(page?.total).toBe(249);
    expect(page?.received).toBe(2);
    expect(page?.rows.map(row => row.code)).toEqual(['LK', 'AD']);
  });

  test.each([[null], [{ status: 'ERROR' }], [{ status: 'OK', total: 1, data: [] }]])(
    'returns null for a bad body: %o',
    body => expect(parseListPage(body)).toBeNull(),
  );
});

describe('normalizeRegion', () => {
  test.each([
    ['Europe', 'Europe'],
    ['North America', 'Americas'],
    ['Caribbean', 'Americas'],
    ['Middle East', 'Asia'],
    ['Pacific', 'Oceania'],
    ['Antarctica', 'Antarctic'],
    ['', 'Other'],
  ])('%s -> %s', (input, expected) => expect(normalizeRegion(input)).toBe(expected));
});

describe('mergeCountry / buildPage', () => {
  const row = { code: 'LK', name: 'Sri Lanka (list)', region: 'Asia' };

  test('prefers the detail data when present', () => {
    const merged = mergeCountry(row, {
      cca2: 'LK',
      name: { common: 'Sri Lanka' },
      capital: ['Sri Jayawardenepura Kotte'],
      population: 21_900_000,
      flags: { png: 'https://flags/lk.png' },
    });
    expect(merged).toMatchObject({ name: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', flag: 'https://flags/lk.png' });
  });

  test('falls back to a flag CDN url when the detail call had nothing', () => {
    expect(mergeCountry(row).flag).toBe(flagUrl('LK'));
    expect(flagUrl('LK')).toBe('https://flagcdn.com/w320/lk.png');
  });

  test('buildPage matches extras by code and keeps the raw count for paging', () => {
    const list = parseListPage(listJson)!;
    const page = buildPage(list, 0, [{ cca2: 'ad', capital: ['Andorra la Vella'] }]);
    expect(page.received).toBe(2);
    expect(page.items.find(item => item.code === 'AD')?.capital).toBe('Andorra la Vella');
    expect(page.items.find(item => item.code === 'LK')?.capital).toBeUndefined();
  });
});

describe('toCountryDetails', () => {
  const raw = {
    cca2: 'LK',
    name: { common: 'Sri Lanka', official: 'Democratic Socialist Republic of Sri Lanka' },
    region: 'Asia',
    capital: ['Sri Jayawardenepura Kotte'],
    population: 21_919_000,
    languages: { sin: 'Sinhala', tam: 'Tamil' },
    currencies: { LKR: { name: 'Sri Lankan rupee', symbol: 'Rs' } },
  };

  test('accepts the array form and the object form', () => {
    expect(toCountryDetails([raw], 'LK')?.name).toBe('Sri Lanka');
    expect(toCountryDetails(raw, 'LK')?.name).toBe('Sri Lanka');
  });

  test('flattens languages and currencies into readable lists', () => {
    const details = toCountryDetails(raw, 'LK')!;
    expect(details.languages).toEqual(['Sinhala', 'Tamil']);
    expect(details.currencies).toEqual(['Sri Lankan rupee (Rs)']);
  });

  test('returns null when there is no usable country', () => {
    expect(toCountryDetails([], 'LK')).toBeNull();
    expect(toCountryDetails({ status: 404 }, 'LK')).toBeNull();
  });
});

describe('small utilities', () => {
  test.each([
    [undefined, 'Unknown'],
    [950, '950'],
    [540_000, '540K'],
    [21_900_000, '21.9M'],
    [1_400_000_000, '1.4B'],
  ])('formatCompact(%s) -> %s', (input, expected) => expect(formatCompact(input)).toBe(expected));

  test('the wishlist tab badge is hidden at 0 and capped at 99+', () => {
    expect(badgeFor(0)).toBeUndefined();
    expect(badgeFor(7)).toBe('7');
    expect(badgeFor(120)).toBe('99+');
  });
});

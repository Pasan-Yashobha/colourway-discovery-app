// Fake the native modules that do not exist in Node (Session 5: mock what you don't control).
jest.mock('react-native-mmkv', () => {
  const store = new Map();
  return {
    createMMKV: () => ({
      getString: key => store.get(key),
      set: (key, value) => store.set(key, value),
      remove: key => store.delete(key),
    }),
  };
});

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(),
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    AUTH_BASE_URL: 'https://dummyjson.com',
    COUNTRY_LIST_URL: 'https://api.first.org/data/v1/countries',
    COUNTRY_DETAIL_URL: 'https://restcountries.com/v3.1',
  },
}));

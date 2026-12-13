export type CountryDetails = {
  code: string;
  name: string;
  officialName: string;
  region: string;
  capital: string[];
  population?: number;
  area?: number;
  languages: string[];
  currencies: string[];
  timezones: string[];
  flag: string;
};

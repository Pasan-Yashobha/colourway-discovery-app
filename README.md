# Colourway

A discovery app for countries, every world region has its own colour, so scrolling the list feels like reading a colour map.

- **Index:** 234073L
- **Domain:** Travel & Countries
- **Twist:** Infinite scroll
- **Bonus:** Dark mode toggle, remembered after restart
- **Stack:** React Native CLI 0.87, TypeScript, Redux Toolkit + RTK Query, React Navigation, MMKV, Keychain


## Features

- **Authentication:** register (simulated) and sign in with DummyJSON, with form validation and clear error messages. The access token is stored in Keychain/Keystore, never in AsyncStorage or MMKV. Logout clears the session.
- **Explore:** a responsive grid (2, 3 or 4 columns depending on screen width) with loading, error + retry and empty states.
- **Twist, infinite scroll:** the list loads 24 countries per page from a real paged API, shows a "loading more" footer, supports pull-to-refresh, and never shows the same country twice.
- **Details:** receives only a country code, loads its own data, and has a wishlist toggle.
- **Favourites:** add/remove from the list and from Details. The Wishlist tab survives app restarts and is saved per signed-in user.
- **Dark mode:** a switch on the Profile tab, remembered after restart.
- **Accessibility:** touch targets of at least 48 dp, accessibility labels and states on buttons.

## Getting started

Requirements: Node 22.11 or newer, JDK 17, Android Studio with an emulator (see the
[React Native environment setup](https://reactnative.dev/docs/set-up-your-development-environment)).

```bash
git clone https://github.com/Pasan-Yashobha/colourway-discovery-app.git
cd colourway
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
npx react-native start --reset-cache
```

In a second terminal, with an Android emulator running:

```bash
npx react-native run-android
```

Sign in with **Use the demo account** (`emilys` / `emilyspass`).

### Scripts

```bash
npm test               # Jest unit tests
npx tsc --noEmit       # TypeScript type check
npm run lint           # ESLint
maestro test e2e/flows/login-and-save.yaml   # end-to-end (needs Maestro and a running emulator)
```

## Architecture

The code is organised **by feature** (Session 2): a file lives with the one feature that uses it,
and shared UI lives in `components/`.

```
src/
  api/          baseApi (one RTK Query API), config, error strings
  components/   shared UI: Button, TextField, FlagOrb, loading/error/empty views
  features/
    auth/       api, slice, thunks, validation, Login and Register screens
    discover/   paged list API, mappers, feed slice + thunk, Explore screen, DestinationCard
    details/    detail API, Details screen
    favourites/ slice, MMKV storage, Wishlist screen
    profile/    Profile screen, dark mode switch
  navigation/   typed param lists, AuthStack, MainTabs with Explore and Wishlist stacks
  services/     secureStorage (Keychain), storage (MMKV)
  store/        configureStore, typed hooks, favourites persistence
  theme/        design tokens and ThemeProvider
  utils/        error messages, number formatting
__tests__/      Jest unit tests
e2e/flows/      Maestro flow
```

**Data flow for the list:** `ExploreScreen` → `loadFeed` thunk → RTK Query endpoint
(`discoverApi`) → `feedSlice` → selectors → `FlatList`. The screen never calls the network itself.

### APIs

| API | Used for |
|---|---|
| DummyJSON `/auth/login`, `/users/add` | sign in and simulated registration |
| api.first.org `/data/v1/countries?limit&offset` | the paged country list (name and region) |
| REST Countries `/alpha` | flags, capitals, population, and the Details screen |

**Why not REST Countries alone?** The brief suggests REST Countries, but it returns everything
in one response and has no server-side paging. For a genuine infinite scroll I wanted real
`limit` and `offset` pages, so the list comes from api.first.org and REST Countries adds the rich data.
The brief allows another free API in the same domain if justified; this is the justification.

### Navigation

```
Root
 ├─ Auth stack:  Login, Register               (when there is no token)
 └─ Bottom tabs:                                (when signed in)
      ├─ Explore stack:   Explore → Details { code }
      ├─ Wishlist stack:  Wishlist → Details { code }
      └─ Profile
```

All param lists are typed in `src/navigation/types.ts`.

## State management choice

I used **Redux Toolkit**, with **RTK Query** for server reads and **thunks** with slices for the logic
that belongs to the app.

- **RTK Query:** the login and register calls, the paged list request, and the per-country details (cached by country code).
- **Thunks + slices:** signing in and out, restoring the session on launch, and the infinite-scroll feed.
- **Not Redux-Saga:** the flows in this app are short and linear, so plain `async` thunks are easier to read and test.

## Key decisions

> Replace this section with your own words before submitting. The points below are drafts based on
> how the code actually works; keep only what you can explain, and rewrite each in your own voice.

1. **A paged API for the list.** I chose api.first.org for the list because it has real `limit`/`offset` paging. REST Countries then adds flags and capitals for just those codes. If the second call fails, the page still shows with fallback flags.
2. **Entity adapter for the feed.** Countries are stored by their country code using `createEntityAdapter`. When the same country arrives twice, it is updated instead of added again, so duplicates cannot happen. A unit test covers this.
3. **A generation counter.** Each initial load or refresh bumps a counter. If a slow "load more" answer arrives after the user refreshed, the answer's counter is old and it is ignored, so it cannot corrupt the new list.
4. **Guards inside the thunk.** `onEndReached` can fire many times, so `loadFeed` checks first whether a load is already running or whether there are no more pages.
5. **Thunks instead of sagas.** The lectures showed sagas for auth. The brief allows thunks, and for this app they are simpler to follow. I understand sagas would be better for cancellation and complex retry flows, which I do not need here.
6. **Where data is stored.** Tokens go in Keychain/Keystore because they grant access. The profile, the wishlist (saved per user id) and the theme go in MMKV because they are not secret.
7. **Details receive a code, not an object.** The screen loads its own data, so it works from any entry point and stays correct if the data changes.
8. **Colour by region.** Each tile is painted in its region colour, which makes the list easy to scan and gives the app its own look. The colours were picked so white text passes contrast on every tile.

## Testing

Jest unit tests in `__tests__/` cover:

- sign-in and registration validation rules
- API error mapping (`getErrorMessage`)
- the favourites reducer and the safe parsing of stored data
- the infinite-scroll feed reducer: paging, duplicates, refresh, stale responses, failures
- response mappers, formatting helpers and the tab badge

A Maestro flow in `e2e/flows/login-and-save.yaml` signs in, saves a country and checks the Wishlist tab.

## Known limitations

- DummyJSON only simulates registration, so a newly registered user cannot sign in afterwards. The app says so and offers the demo account.
- The list needs api.first.org to be reachable. If it is down, Explore shows an error with a Retry button.
- Wishlist changes are stored on the device only; there is no sync.

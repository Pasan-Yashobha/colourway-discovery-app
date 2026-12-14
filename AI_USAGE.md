# AI usage

I built this app myself, with **Claude (Anthropic)** using Chrome. This file explains how I used AI, what I did, and where I corrected or changed its output.


## How I worked with the AI

I gave Claude the instructions: the assignment requirements, my index number (which gives
Travel & Countries with the Infinite scroll twist) and what I wanted the app to be. I decided the
direction, and I built the discovery app together with Claude, **one feature at a time**:

1. Set up the project, then the theme and shared components.
2. Authentication, then navigation.
3. The country list and the infinite-scroll twist.
4. Details, then the wishlist, then the profile and dark mode.
5. Tests, README and the demo.

For each feature I added the code, ran it on the Android emulator, debugged what broke, tested it,
committed it, and only then moved to the next one. The commit history shows this order.


## What I used AI for

- Turning the assignment requirements and lab notes into a plan and a project structure.
- **First drafts of the code.** Claude generated drafts of the source files (theme, components, auth,
  the feed, screens, navigation, tests). I then integrated, ran, debugged and tested them, as described above.
- Help with setup steps and explaining the errors I hit on my Windows machine.
- A talking-points outline for the demo video, and drafts of the README and this file.

## Where I corrected or changed the AI's output, and why

1. **The setup commands were written for the wrong shell and package manager.** The install command
   used a `\` line break (bash style) and `yarn`. In PowerShell the `\` broke the command, and my
   machine did not have yarn. I ran the command on one line, and because my project was created with
   npm (`package-lock.json`, no `yarn.lock`), I used `npm install` instead of mixing yarn in.
2. **The project needed a newer Node than I had.** React Native 0.87 requires Node 22.11 or newer
   and I had Node 20, so the install failed. I upgraded Node before continuing. The setup guide had
   not listed this requirement.
3. **Icon package import.** The first Feather icon import did not match how the package exports it,
   and it was changed to the named `Feather` export from the `/static` build.

## How I checked the work

- I ran the app on an Android emulator and tested the full flow: sign in, scroll until more
  countries load, pull to refresh, open Details, save a country, restart the app, and check the wishlist.
- I ran `npx tsc --noEmit` and `npm test`.
- I read the files behind the twist (`feedThunks.ts`, `feedSlice.ts`, `ExploreScreen.tsx`)
  until I could explain them myself: why the thunk has guards, why the list uses an entity adapter,
  and why a generation counter is needed.
- Claude type-checked the code and ran the unit tests in its own environment, but it could not run
  the app on a device. All testing on the emulator was done by me.

## What I did myself

- Created the React Native project, installed the libraries and set up my environment.
- Integrated, ran, debugged and tested each feature on the emulator.
- Took the screenshots, recorded the demo video and pushed the repository to GitHub with
  feature-by-feature commits.

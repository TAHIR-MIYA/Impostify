# Impostify

A colorful Expo + React Native starter for Android and web.

## Phase 1 included
- Expo Router app foundation
- Responsive colorful home screen
- Play, how-to-play and settings entry points
- Game rules configuration matching your decisions:
  - Imposter wins by surviving the vote OR guessing the secret word after being caught
  - Imposter receives a vague hint
  - With multiple imposters, the normal team must eliminate ALL imposters
- TypeScript types and reusable theme tokens

## Requirements
- Node.js LTS
- npm
- Expo Go (Android) for device testing

## Run
```bash
npm install
npx expo start
```
Press `w` for web, or scan the QR code with Expo Go.

If the installed Expo SDK reports dependency mismatches, run:
```bash
npx expo install --fix
```

## Phase 2
Players and avatars, categories, custom words, offline storage and private role reveal. Run `npm test`.

## Phase 3
Discussion, voting, revotes, final guess, results and scoring.

## Phase 4
Scoreboard and statistics, custom categories and words, CSV import/export.

## Phase 5 (part 1): online rooms
1. Create a Supabase project and enable anonymous sign-ins (Authentication settings).
2. Copy `.env.example` to `.env` and add the project URL and anon key.
3. `npx supabase init` (if asked), `npx supabase login`, `npx supabase link`, `npx supabase db push`, `npx supabase functions deploy room`.

Room settings use the categories and imposter count chosen in local setup.

Part 2 adds online voting, revotes, final guess, results and scores. Apply it with `npx supabase db push` and `npx supabase functions deploy room`.

## Next: phase 6
Animations, sounds, responsive web polish and Android builds.

## Notes
Change `com.yourname.impostify` in `app.json` before creating a production Android build.

## Phase 6
Sounds, haptics, animations and settings.

Android APK: `npx eas-cli login`, then `npx eas-cli build -p android --profile preview`. Add the two `EXPO_PUBLIC_SUPABASE_*` values as EAS environment variables, since `.env` is not uploaded.

Web: `npx expo export -p web`, then host the `dist` folder.

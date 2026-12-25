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

## Next: phase 4
Scoreboard screen, player statistics and custom category management.

## Notes
Change `com.yourname.impostify` in `app.json` before creating a production Android build.

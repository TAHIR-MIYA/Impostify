<div align="center">

<img src="assets/images/icon.png" width="160" alt="Impostify icon">

# Impostify

**Who doesn’t know?** A social deduction party game for Android and the web.

[▶ Play now](https://impostify-rust.vercel.app) · [📲 Download for Android](https://impostify-rust.vercel.app/download.html) · [📦 Releases](https://github.com/TAHIR-MIYA/Impostify/releases)

</div>

---

## 🎮 How to play

1. Everyone gets the same secret word, except the imposter, who gets only a hint.
2. Take turns giving one clue each. Be clear enough to prove you know, but not so clear that the imposter works it out.
3. Vote for who you think the imposter is.
4. If every imposter is caught, they get **one shared guess** at the word. A correct guess steals the win.

| Result | Points |
|---|---|
| Voting for an imposter | +2 |
| Winning as imposter (survive or guess) | +3 each |

A tie triggers a revote. If it stays tied, any imposter in the tie survives.

## ✨ Features

- **Local play:** 3–15 players passing one phone, fully offline once the app is installed.
- **Online play:** private rooms with six-character codes and invite links.
- **1–3 imposters**, depending on group size.
- **1,040 words** in 20 categories, with easy, medium and hard levels.
- **Undercover mode:** the imposter gets a similar word and doesn’t know it.
- **Game nights:** target score, awards and sharing.
- **Custom words and categories** for local games, with CSV import and export.
- Hold-to-reveal cards, drumroll, music, sound effects, vibration and animations.
- In-app update prompt powered by EAS Update.

## 🛠️ Built with

Expo (React Native) · Expo Router · TypeScript · Zustand · Reanimated · Supabase (Postgres, Auth, Realtime, Edge Functions) · Vercel

## 🚀 Run it locally

You need Node.js 20.19 or newer.

```bash
git clone https://github.com/TAHIR-MIYA/Impostify.git
cd Impostify
npm install
npx expo start        # press w for web
```

Local play needs no further setup.

### Online play

1. Create a Supabase project and enable **anonymous sign-ins**.
2. Create a `.env` file:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your-project-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Set up the backend:
   ```bash
   npx supabase login
   npx supabase link
   npx supabase db push --remote
   npx supabase functions deploy room
   ```

Never commit `.env` or put the service-role key in the app.

## 📦 Build and release

```bash
# Android APK
npx eas-cli build -p android --profile preview

# Send screen and game-code changes to installed apps
npx eas-cli update --channel preview --environment preview --message "What changed"

# Web build (output in dist/)
npx expo export -p web
```

Native changes, such as a new icon or permission, need a new APK. Attach it to a GitHub release as `impostify.apk` so the download page picks it up.

## ✅ Tests

```bash
npm test
npm run typecheck
```

## 📁 Project structure

```
app/          Screens (Expo Router)
src/engine/   Game rules, independent of the UI
src/data/     Words and categories
src/store/    Saved state
supabase/     Database migrations and Edge Function
tests/        Engine, word list and database rule tests
public/       Download page and static files
```

## 🔒 Security

- Secret words and roles are chosen on the server.
- Row Level Security limits each player to their own role card.
- Votes are checked on the server.

## 🗺️ Not yet included

- Voice chat
- A different hint for every word
- Online voting timer and online custom words
- Language and theme options

---

<div align="center">Made by Tahir</div>
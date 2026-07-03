# GARDAŞ

GARDAŞ is a mobile-first passwordless chat app built with Expo, React Native, TypeScript, Expo Router, Zustand, and Supabase.

## Run Locally

1. Copy `.env.example` to `.env` and fill in your Supabase URL and publishable/anon key.
2. Install dependencies with `npm install`.
3. Apply `supabase/schema.sql` in your Supabase SQL editor.
4. Start the app with `npm run start`.

For a browser preview, run `npm run web`. For a static web build, run `npm run build:web`; the exported files are written to `dist/`.

## Supabase Setup

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Authentication settings, enable Email OTP. Enable Phone OTP only after configuring an SMS provider.
4. Copy `.env.example` to `.env`.
5. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
6. For production, set `EXPO_PUBLIC_AUTH_REDIRECT_URL=https://gardas.app/auth/callback`.
7. Add Supabase redirect URLs:
   - `http://127.0.0.1:8096/auth/callback` for local web preview
   - `https://gardas.app/auth/callback` for production web
   - `gardas://auth/callback` for native app links
8. Restart Expo so public environment variables are bundled into the app.

When those variables are present, GARDAŞ uses live Supabase auth, profiles, conversations, messages, storage, realtime, and call logs. Without them, it stays in local demo mode.

## Production Builds

EAS profiles are configured in `eas.json`.

```bash
npm run build:android:preview
npm run build:android:production
npm run build:ios:production
```

Submit commands are also available:

```bash
npm run submit:android
npm run submit:ios
```

These require an Expo account plus configured Apple/Google developer accounts.

## Launch Docs

- `docs/launch-checklist.md`
- `docs/privacy-policy.md`
- `docs/terms-of-service.md`
- `docs/store-listing.md`

The policy and terms files are launch drafts and should be legally reviewed before public release.

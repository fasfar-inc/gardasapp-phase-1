# GARDAŞ Launch Checklist

## Code

- [x] Supabase email auth
- [x] Profile create/edit
- [x] Avatar upload
- [x] Contact search
- [x] Direct conversations
- [x] Realtime message subscription
- [x] Text messages
- [x] Image message upload
- [x] Call-log storage
- [x] Privacy, terms, and support screens
- [x] Account deletion request flow
- [x] EAS build profiles
- [ ] Real push notifications
- [ ] Production crash/error monitoring
- [ ] Real voice/video calling or keep call screens clearly simulated in store copy
- [ ] Automated account deletion endpoint
- [ ] Voice message recording/upload

## Supabase

- [ ] Run `supabase/schema.sql` on production project
- [ ] Set production Site URL: `https://gardas.app`
- [ ] Add redirect URLs:
  - `https://gardas.app/auth/callback`
  - `gardas://auth/callback`
- [ ] Configure custom SMTP sender and branded auth email
- [ ] Review RLS policies with production test accounts
- [ ] Configure backups and retention

## Web

- [ ] Buy/configure `gardas.app`
- [ ] Deploy `dist/` to production hosting
- [ ] Publish `/privacy`, `/terms`, and `/support`
- [ ] Configure HTTPS
- [ ] Verify Supabase magic links on production domain

## Android

- [ ] Create Google Play Developer account
- [ ] Build preview APK: `npm run build:android:preview`
- [ ] Test on real Android device
- [ ] Build production AAB: `npm run build:android:production`
- [ ] Complete Play Console listing
- [ ] Complete Data Safety form
- [ ] Complete content rating
- [ ] Upload screenshots
- [ ] Submit internal test release

## iOS

- [ ] Enroll in Apple Developer Program
- [ ] Create App Store Connect app record
- [ ] Build production app: `npm run build:ios:production`
- [ ] Test through TestFlight
- [ ] Complete App Privacy details
- [ ] Upload screenshots
- [ ] Submit for review

## Legal

- [ ] Finalize privacy policy with legal review
- [ ] Finalize terms of service with legal review
- [x] Add support and account deletion request process
- [ ] Match policy text to Apple privacy labels and Google Data Safety answers

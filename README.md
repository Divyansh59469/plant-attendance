# Plant Attendance
Photo check-in app, designed around shift work at a plant.

Built with React Native (Expo), TypeScript, NativeWind and Supabase (Auth, PostgreSQL, Storage, RLS).

- Email login
- Camera photo at check-in, stored in a private bucket
- Time set by the database
- Each worker sees only their own check-ins

## Run
1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Copy `.env.example` to `.env` and fill in your values.
3. `npm install`, then `npx expo start`.

## Build APK
Put the same values in `eas.json`, then `npx eas-cli build -p android --profile preview`.

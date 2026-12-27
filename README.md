# Amy's App

A guided 12-week beginner strength program for the gym, run from a phone.

- **3 full-body workouts a week** (30, 45 or 60 min): Learn, Build, Strong. Machines, dumbbells, cables and a kettlebell deadlift. No barbell lifts.
- **One station at a time.** The app waits at each new station with set-up steps, a suggested weight and a personal note ("seat on 4"), then times sets and rests.
- **Machine taken?** Do the next station first, or swap for a move that works the same muscles.
- **"How did it feel?"** after each weighted exercise sets the next weight.
- **At home today** swaps machines for dumbbell and mat moves.
- Works offline, syncs to Supabase when signed in, installs to the home screen.

Stack: Next.js (App Router), Supabase, Vercel.

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: without it the app saves on the device only
npm run dev
```

## Deploy

Import the repo at https://vercel.com/new and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
Pushes to `main` redeploy. The Supabase project is shared with a sibling app: each account sees only its own rows,
and this app only reads its own workout ids (`amy-*`). For a fresh Supabase project, run `supabase/migrations/0001_init.sql`.
Add the deployed URL plus `/**` under Authentication > URL Configuration > Redirect URLs.

## Change things

- Exercises, set-up steps, starting weights: `src/lib/exercises.ts`
- Workouts, phases, sets, rest: `src/lib/program.ts`
- How weights move: `src/lib/progression.ts`

Not medical advice.

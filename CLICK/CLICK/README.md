# Click

Click is a social platform for **remixing ideas** — users post source topics, and others reinterpret them in new tones, cultures, and perspectives.

## MVP features

- **Auth** — Sign up, log in, profile with avatar upload (Supabase Auth + `profiles` + Storage)
- **Topic feed** — Create and browse source topics
- **Remixes** — Remix any topic with a chosen perspective type
- **AI assistant** — OpenAI draft via Supabase Edge Function (`generate-remix`)
- **Clicks** — Engagement signal on topics and remixes (toggle per user)

## Tech stack

- React Native + Expo + TypeScript
- Supabase (Postgres, Auth, Edge Functions)
- OpenAI API (server-side only)

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com) and ensure it is **active** (paused projects cannot accept API or SQL requests).
2. In the SQL editor, run the consolidated migration:
   - `supabase/migrations/apply_pending_migrations.sql` (combines all fixes: grants, RLS, triggers, storage, indexes)
   - Or run individual migrations in order:
     - `supabase/migrations/001_initial_schema.sql`
     - `supabase/migrations/002_create_profile_function.sql`
     - `supabase/migrations/003_fix_profiles_permissions.sql` (repairs grants, RLS, and signup trigger)
     - `supabase/migrations/004_storage_avatars.sql` (required for profile pictures)
     - `supabase/migrations/005_add_updated_at_profiles.sql` (adds updated_at column)
3. Under **Authentication → Providers**, enable Email.
4. Copy your project URL and anon key.

### 2. Environment variables

```bash
cp .env.example .env
```

Fill in:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Restart Expo after changing `.env`.

### 3. OpenAI edge function

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set OPENAI_API_KEY=sk-...
npx supabase functions deploy generate-remix
```

The app calls `generate-remix` with the user’s session token. The API key never ships in the mobile client.

### 4. Run the app

```bash
npm install
npx expo start
```

## Project structure

```
src/
  app/           # Expo Router screens
  components/    # UI (topic card, click button, etc.)
  contexts/      # Auth provider
  lib/api/       # Supabase data access
  lib/types.ts   # Shared types + remix types
supabase/
  migrations/    # Database schema
  functions/     # AI remix edge function
```

## Data model

| Table    | Purpose                                      |
| -------- | -------------------------------------------- |
| profiles | User profile (extends `auth.users`)          |
| topics   | Source topics                                |
| remixes  | Remixes linked to a topic                    |
| clicks   | User engagement (unique per user + target)   |

Click counts on topics/remixes update automatically via database triggers.

## Remix types

Built-in types include Gen Z, Professional, Academic, Conservative/Progressive interpretations, Nigerian/Japanese perspectives, and more. See `src/lib/types.ts` → `REMIX_TYPES`.

# Trust Layer

Trust Layer is a Next.js 14 App Router project for a future code review tool. This initial setup includes TypeScript, Tailwind CSS, and Supabase email/password authentication.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and fill in your own values:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SECRET_KEY=your-supabase-service-role-or-secret-key
   OPENAI_API_KEY=your-openai-api-key
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Auth routes

- `/signup` creates a Supabase Auth user with email and password.
- `/login` signs in an existing user.
- `/dashboard` is protected and redirects unauthenticated visitors to `/login`.
- The dashboard displays `Welcome, [user email]` and includes a logout button.

Code analysis features are intentionally not implemented yet.

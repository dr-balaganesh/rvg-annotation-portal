# RVG Annotation Portal — Vercel + Supabase

This is the Vercel-compatible replacement for the original Flask/SQLite starter. It uses:
- Next.js 15 (Vercel deployment)
- Supabase Auth (email/password registration and login)
- Supabase Postgres (`profiles`, `cases`, `annotations`)
- Supabase private Storage bucket (`rvg-images`)
- Browser-side ZIP import for paired PRE_OP / POST_OP images

## Current workflow

1. An operator opens the registration page and registers with email/password.
2. Supabase's `on_auth_user_created` trigger creates a profile with `role='operator'` and `is_approved=false`.
3. The operator sees a pending-approval screen and cannot access case data.
4. An admin signs in, opens Admin, and approves the operator.
5. The approved operator sees the paired cases, saves drafts, and submits annotations.
6. The admin can monitor operator progress and export all annotations as CSV.

## Important: schema expected

The app expects the tables/columns already configured in your Supabase project:

### `profiles`
- `id` (uuid, same as `auth.users.id`)
- `username` (text)
- `role` (text: `admin` or `operator`)
- `is_approved` (boolean)
- `created_at` (timestamptz)

### `cases`
- `id` (uuid)
- `case_code` (text)
- `pre_image_path` (text)
- `post_image_path` (text)
- `created_at` (timestamptz)

### `annotations`
- `id` (uuid)
- `operator_id` (uuid)
- `case_id` (uuid)
- `pre_pai`, `post_pai`
- `pre_lesion`, `post_lesion`
- `root_filling_length`
- `homogeneity`
- `extent`
- `overall_quality`
- `followup_interval`
- `comments`
- `status`
- `created_at`, `updated_at`

The app upserts annotations on `(operator_id, case_id)`. Ensure that unique constraint exists.

## Supabase prerequisites

- Private Storage bucket named exactly `rvg-images`.
- RLS enabled on `profiles`, `cases`, `annotations`, and `storage.objects`.
- The consolidated SQL setup supplied in the ChatGPT conversation has been run successfully.
- Existing permissive policies must allow:
  - approved authenticated users to SELECT cases
  - operators to SELECT/INSERT/UPDATE only their own annotations
  - admins to SELECT all profiles and annotations and manage cases
  - admins to INSERT/UPDATE/DELETE objects in `rvg-images`
  - authenticated approved operators and admins to SELECT objects in `rvg-images`
- The restrictive approval policies and `is_approved_user()` / `is_admin()` functions must be present.

Do not treat a successful SQL execution as a substitute for testing each RLS path with separate operator accounts.

## Configure locally

1. Install Node.js 20 LTS or newer.
2. Extract this ZIP.
3. In the project folder, create `.env.local` using `.env.example`.
4. Fill in your Supabase Project URL and publishable/anon key. These are browser-safe keys; **never put the Supabase service-role key in this app**.
5. Run:

```bash
npm install
npm run dev
```

6. Open http://localhost:3000.

## Deploy to Vercel

1. Create a private GitHub repository.
2. Upload/push the contents of this folder to the repository (the `package.json` must be at repository root).
3. In Vercel, choose **Add New → Project**, import that repository, and use the default Next.js settings.
4. In Vercel Project → Settings → Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy.
6. In Supabase → Authentication → URL Configuration:
   - Set Site URL to your deployed Vercel URL.
   - Add the deployed URL and `https://YOUR-VERCEL-DOMAIN/**` to Redirect URLs.
   - Add `http://localhost:3000/**` only if local development is needed.
7. In Supabase → Authentication → Providers → Email, enable email/password sign-in and decide whether email confirmation is required.
8. Open the Vercel URL and sign in with the existing admin account.

## Predefined operator username login

The login page accepts the operator usernames `op1` and `op2`, as well as the existing admin email. Before these operator accounts can sign in, provision them once using the included setup script:

1. Run `npm install` in the project folder if dependencies are not installed.
2. Run `node scripts/create-operators.cjs`.
3. Enter the Supabase project URL, the Supabase secret/service-role key, and the chosen temporary password when prompted. Input is masked. The secret key is used only by this local setup script; never add it to `.env.local`, browser code, GitHub, or Vercel environment variables.
4. The script creates or updates the two Auth users (`op1@rvg-annotation.local` and `op2@rvg-annotation.local`) and ensures their profile records exist.
5. Sign in at `/login` using `op1` or `op2` and the password entered during setup. Approve each account in the Admin dashboard before annotation.
6. Delete the setup script after use if no longer needed.

Both accounts may use the same temporary password if the study team requires it, but this is less secure than unique passwords. Change it before real annotation and keep the two accounts with separate Auth user IDs; never share an operator login between people. The existing admin email login remains unchanged.

## Importing the image dataset

Admin → Import paired RVG dataset → choose the ZIP.

Expected structure (nested parent folder is okay):

```text
RVG_Anonymized/
  PRE_OP/
    P001_A.jpg
    P002_A.jpg
  POST_OP/
    P001_B.jpg
    P002_B.jpg
```

The filename must contain a patient ID in the form `P` followed by digits. Each ID must have one PRE_OP and one POST_OP image. Supported: JPG/JPEG/PNG/WEBP. Existing case codes are skipped and not overwritten.

The admin browser uploads each image to the private bucket and creates a row in `cases`. Keep the browser tab open until import completes. For a large import, use a stable internet connection. If an import is interrupted, inspect the bucket and cases table before retrying because an interrupted upload may leave unreferenced image objects.

## Research data and safety

- Do not upload identifiable patient data.
- Confirm institutional approval and data-governance permission before uploading research images to a third-party cloud.
- The bucket must remain private.
- Do not expose service-role keys in browser code, GitHub, or Vercel client environment variables.
- Test registration, pending approval, approval, suspension, operator isolation, admin visibility, image access, CSV export, and backup/restore before real annotation.
- Supabase free-plan storage/egress quotas and Vercel plan limits can change. Check current plan limits and measure image storage before importing.
- The application is a research data collection tool, not a clinically validated diagnostic system. Have the endodontic annotation rubric approved by the study team.
- Immediate post-operative radiographs alone do not establish healing or treatment success.

## Current limitations

- Registration is available to anyone who has the link; admin approval gates access. If you need invitation-only registration, add an invite code or allowlist before opening registration publicly.
- Password recovery is supported through `/forgot-password` and `/reset-password`. Configure the deployed `/reset-password` URL in Supabase Authentication → URL Configuration → Redirect URLs. Email delivery still depends on Supabase SMTP and rate limits; configure custom SMTP before onboarding a large operator group.
- ZIP import runs in the admin's browser. Very large datasets may need a resumable/server-side import workflow.
- The dashboard's progress counts reflect saved draft/submitted records. The app does not yet include a study-specific rubric editor or audit log.

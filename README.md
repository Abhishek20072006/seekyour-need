# SeekYourNeed 

SeekYourNeed is a React application built with Vite. Supabase client setup is in
`src/lib/supabase.js`.

## Connect a Supabase project #hlo welcome

1. Create a project at [Supabase](https://supabase.com/).
2. In the Supabase dashboard, open **Project Settings → API** and copy the
   project URL and the publishable key (or legacy `anon` key).
3. In the project root, create a `.env.local` file based on `.env.example`:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-key
   ```

4. Restart the Vite development server after saving `.env.local`.

The frontend uses only the publishable/`anon` key. Never put a `service_role`
key in a `VITE_` variable or in frontend code.

The Supabase client is created lazily by `getSupabase()` in
`src/lib/supabase.js`. It throws a clear error if the required environment
variables have not been set.

## Signup email OTP confirmation

For customer and worker email verification, enable **Confirm email** in
Supabase Auth and set the **Confirm signup** email template to include
`{{ .Token }}` so users receive a 6-digit code. The signup forms verify the
code with Supabase Auth. Configure valid custom SMTP for delivery to real
users; Supabase's default mail service is restricted and rate-limited. The
browser-storage development fallback does not send verification emails.

## Development

```sh
npm install
npm run dev
```

## Current data storage

Supabase Auth manages sign-in. The `profiles` table stores customer and worker
profiles, and `service_requests` stores bookings and payment status. Worker
verification and customer/worker booking views use the configured Supabase
policies. Browser storage remains as a local development fallback and for
some non-critical UI preferences.

Service requests collect the customer's contact phone and full service address.
Apply `supabase/migrations/202612130001_service_request_customer_phone.sql` in
the Supabase SQL Editor to add the request phone column before using the updated
booking forms.

## New worker reviews, photos, and admin operations

Run the migration in `supabase/migrations/202610160001_worker_reviews_admin_operations.sql`
in the Supabase SQL Editor after the existing profiles, service requests, and
admin role policies have been created. It adds the persistent worker schedule
and photo URL fields, the `worker_reviews` table and RLS policies, a restricted
public view of approved worker profiles, the `worker-photos` Storage bucket,
admin read policies, and the admin payment-recording function.

Then apply `supabase/migrations/202612130002_worker_review_customer_names.sql`.
It backfills reviewer names from customer profiles and uses profile names for
new reviews; these names are displayed publicly with the reviews.
Apply `supabase/migrations/202612130003_grant_worker_review_names.sql` afterward
to grant the public worker listing access to the reviewer-name column.

After all three worker-review migrations:

1. Sign in to the website with a worker account and save the worker profile.
   Photos upload to Supabase Storage; schedule and locations are stored on the
   profile.
2. Complete a booking as the worker. The customer can then submit one rating
   and optional comment from **My Requests**.
3. Sign in as admin and visit `/admin/bookings` or `/admin/customers` to review
   records. For completed bookings, an admin can record that an offline cash
   or UPI payment was received.

## Worker licenses and customer reports

After applying the worker-review migrations above, apply
`supabase/migrations/202612150001_worker_licenses_customer_reports.sql` in the
Supabase SQL Editor. It adds a private Storage bucket for worker labour
licenses, admin-only document access, and the `service_reports` table with
customer/admin RLS policies.

Worker registration requires a PDF, JPG, or PNG license up to 10 MB. The admin
can create a short-lived secure link to review it under **Worker applications**.
Workers who already registered can upload a missing license from their worker
portal.
Customers can report a request from **My Requests**; admins can review and
resolve reports at `/admin/reports`.

Payment methods are tracking preferences only. The website does not collect
online payments or store card/bank credentials.

## Maintenance mode

Apply `supabase/migrations/202612170001_platform_maintenance_mode.sql` and then
`supabase/migrations/202612170002_enforce_platform_maintenance.sql` in the
Supabase SQL Editor. Existing open tabs recheck the maintenance flag every 15
seconds; the database policies also block existing non-admin sessions from
reading or changing app data while maintenance is enabled. Admin access remains
available to manage the platform.

Admin routes are protected in the UI and must also be enforced by Supabase RLS.
Never place a Supabase `service_role` key in frontend environment variables.

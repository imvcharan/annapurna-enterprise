# Annapurna Enterprises

Next.js App Router website for Annapurna Enterprises. The project is separate
from the current WordPress site and uses Supabase PostgreSQL with Prisma for
website inquiries, editable public-page content, admin accounts, and media
metadata.

## Backend setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to the Supabase transaction-pooler connection string and
   `DIRECT_URL` to a direct or session-pooler connection string. Use the
   password from your Supabase project's database settings.
3. Generate a strong `ADMIN_SESSION_SECRET` (at least 32 characters) and set
   `SUPERADMIN_EMAIL` and a `SUPERADMIN_PASSWORD` of at least 8 characters.
4. Install dependencies and initialize a new database:

   ```bash
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

`db:migrate` applies the checked-in Prisma migrations, including the managed
stories and partner directory. `db:seed` creates the initial superadmin and is
safe to rerun; it does not overwrite an existing admin password. Keep `.env`
and all database credentials private.

Prisma Client generation runs automatically before `npm run dev` and
`npm run build`. After changing the Prisma schema while a development server is
running, stop that server and start it again so Next.js loads the regenerated
client.

### Deploying database changes

Database migrations change the schema, including the CMS, media deletion, and
inquiry email delivery workflows. Back up the database and apply pending
migrations with `npm run db:migrate` before deploying code that uses them.
Never use `db:push` against production. Migrations are checked in but are not
applied automatically by the application or build.

The production build uses Webpack so Next.js can fall back to its WebAssembly
compiler on Linux hosts whose GLIBC is too old for the native SWC binary.

The admin console is available at `/admin/login`.

- **Superadmin** can edit public-page content and media, review inquiries, and
  manage Admin and Editor accounts. Superadmin accounts are protected from
  deactivation in the dashboard.
- **Admin** can edit public pages, manage stories and partners, review media,
  and manage inquiries.
- **Editor** can edit public pages, manage stories and partners, and use media.
- Dashboard analytics count stored inquiry and CMS records; the site does not
  track visitor traffic.
- Password reset and teammate invitations use one-time email links. Configure
  Hostinger SMTP before using these features.

Templates and page structure remain code-managed. The page editor updates
supported fields and sections. Page changes can be saved as private drafts,
previewed, and published; the admin keeps the prior published versions for
restore (the latest 10 are shown). Existing impact articles remain in the Website pages editor to
preserve their current URLs; new editorial content is managed in Stories.
Stories have draft, scheduled, published, and archived states, a private
preview, Markdown formatting, and searchable, paginated public listings.
Partner logos, order, and visibility are managed from the partner directory.
Story and media managers include search and pagination, and media pickers can
search the complete image library.

### Media storage

Media images are stored in Supabase Storage, while Prisma stores their metadata.
The checked-in database migration creates a **public** bucket named `site-media`
in the same Supabase project used by the application database. Apply it with
`npm run db:migrate`. Public read access is required because published pages
display these images to visitors; uploads and deletes are performed only by the
server.

Set `SUPABASE_URL` to the project URL and `SUPABASE_SERVICE_ROLE_KEY` to the
project's server-side service-role key in the local environment and production
host settings. Never expose this key through a `NEXT_PUBLIC_` variable or commit
it to source control. The stable `/media/<filename>` URLs redirect to their
registered objects in Supabase Storage, so existing page and story references
remain unchanged. Images copied manually into the old Hostinger folder are not
registered in the media library. Existing files on the old filesystem are not
copied automatically; re-upload those images through the admin dashboard and
update their page or story references after deploying this change.

## Contact email delivery

Contact and quote form submissions are emailed to
`annapurnaenterprises1965@gmail.com` through Hostinger SMTP. The sender's
reply-to is set to the email address entered in the form.

1. Create or choose an active Hostinger mailbox on `annapurnaenterprises.in`.
   In hPanel, open the mailbox's **Connect apps** or **Configuration settings**
   to confirm its SMTP server, port, and encryption. Common Hostinger settings
   are `smtp.hostinger.com`, port `465` with SSL/TLS, or port `587` with
   STARTTLS; use the values shown for your mailbox.
2. Set the SMTP values and sender address in `.env` for local use and in the
   production host's environment settings. The sender address should belong to
   the authenticated mailbox. For example:

   ```dotenv
   SMTP_HOST="smtp.hostinger.com"
   SMTP_PORT="465"
   SMTP_SECURE="true"
   SMTP_USER="contact@annapurnaenterprises.in"
   SMTP_PASSWORD="your-mailbox-password"
   CONTACT_FROM_EMAIL="Annapurna Enterprises <contact@annapurnaenterprises.in>"
   ```

Website inquiries are delivered to
`annapurnaenterprises1965@gmail.com`; active Admin and Superadmin users also
receive new-inquiry alerts. Successfully delivered contact emails are tracked
so safely retried submissions do not normally send duplicates. The recipient
address is fixed in the server-side email handler; no recipient environment
variable is required. Password resets
and admin invitations use the same SMTP configuration. Keep SMTP credentials
private. Resend-specific DNS records are not needed for this SMTP setup; remove
them only after confirming mail works through Hostinger.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

```text
public/
  annapurnaenterprises-logo.webp
  images/                Homepage photography from the live site
src/
  app/
    (site)/
      layout.tsx         Shared public-site header and footer
      page.tsx           Homepage
    admin/                Superadmin sign-in and dashboard
    actions.ts            Public inquiry submission
    globals.css          Global reset and brand design tokens
    layout.tsx           Root layout and site metadata
  components/site/       Responsive header and footer
  content/               Optional local preview content
  lib/                   Prisma, admin session, and site-content access
prisma/
  schema.prisma          PostgreSQL models and enums
  migrations/            Versioned database migrations
```

`CmsProvider` remains an integration boundary for a future headless CMS
adapter. No WordPress endpoint or credentials are configured.

The homepage uses the live site's service, product, impact, and testimonial
content. Those assets are stored locally under `public/images`; the hero copy
can be edited from the admin console.

## Brand palette

The tokens in `src/app/globals.css` follow the supplied logo: forest and leaf
greens, a lime highlight, charcoal typography, and a soft neutral canvas.

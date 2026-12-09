# Annapurna Enterprises

Next.js App Router website for Annapurna Enterprises. The project is separate
from the current WordPress site and uses Supabase PostgreSQL with Prisma for
website inquiries and editable homepage hero content.

## Backend setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to the Supabase transaction-pooler connection string and
   `DIRECT_URL` to a direct or session-pooler connection string. Use the
   password from your Supabase project's database settings.
3. Generate a strong `ADMIN_SESSION_SECRET` (at least 32 characters) and set
   `SUPERADMIN_EMAIL` and a `SUPERADMIN_PASSWORD` of at least 8 characters.
4. Install dependencies and initialize the database:

   ```bash
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

`db:migrate` applies the checked-in Prisma migration. `db:seed` creates the
initial superadmin and is safe to rerun; it does not overwrite an existing
admin password. Keep `.env` and all database credentials private.

The production build uses Webpack so Next.js can fall back to its WebAssembly
compiler on Linux hosts whose GLIBC is too old for the native SWC binary.

The admin console is available at `/admin/login`. The superadmin can review
inquiries, update their status, and edit the homepage hero text. Public contact
and quote forms save submissions to PostgreSQL.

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
receive new-inquiry alerts. The recipient address is fixed in the server-side
email handler; no recipient environment variable is required. Keep SMTP
credentials private.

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

# FixMate — Client

FixMate is an on-demand device and home-appliance repair platform. Customers browse
approved repair services, send a repair request, track the job, and pay **only after** the
work is completed. Technicians manage their services and jobs, and admins approve services,
manage users, and monitor bookings and revenue.

This repository is the **Next.js client**. The Express/MongoDB API lives in the separate
[fix-mate-server](https://github.com/saifurbinkobir/fix-mate-server) repository.

- **Live site:** https://fix-mate-neon.vercel.app
- **Client repository:** https://github.com/saifurbinkobir/fix-mate-client
- **Server repository:** https://github.com/saifurbinkobir/fix-mate-server

---

## Demo accounts

All seed accounts use the password `Password`.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@mail.com` | `Password` |
| Technician | `technician@mail.com` | `Password` |
| Customer | `customer@mail.com` | `Password` |

---

## Key features

**Public**

- Home page with hero, six latest approved services, how-it-works, categories, and trust
  points.
- Browse services with server-side search, category and service-mode filters, and sorting.
  Filters live in the URL, so they survive a reload.
- Service details with technician summary and a customer-only repair request form.
- About page, custom loading skeletons, error page, and 404 page.

**Authentication**

- Email/password sign-up and sign-in with BetterAuth and MongoDB.
- Role selection at sign-up (customer or technician only; admin is seeded).
- Password rules: at least 6 characters, one uppercase, one lowercase.
- Logged-in users are sent to their role dashboard; logged-out users are protected from
  dashboard and payment routes.

**Customer**

- Overview stats and a bookings-by-status chart.
- My Bookings with status and payment badges, cancel while `requested`, and Pay Now when a
  job is `completed` and `unpaid`.
- Payment history.
- Stripe Checkout with pay-after-service and a success/cancel result page.

**Technician**

- Overview stats and a jobs-by-status chart.
- Add services with ImgBB image upload; new services start as `pending`.
- Full service CRUD, edit resets approval to `pending`, and an availability toggle.
- Manage requests through the status pipeline, including setting the final amount on
  completion.

**Admin**

- Overview stats and role/approval/booking charts.
- Manage users and roles (cannot change their own role).
- Approve or reject services, with pending services first.
- Read-only view of all bookings and all payments, with total revenue.

---

## Tech stack

- **Next.js 16.4** (App Router, Turbopack, React Compiler, Partial Prerendering)
- **React 19**
- **TypeScript** (strict)
- **Tailwind CSS v4**
- **shadcn/ui** with Base UI primitives
- **BetterAuth** with the MongoDB adapter and JWT/JWKS plugin
- **MongoDB** driver
- **Stripe** Checkout (test mode)
- **ImgBB** for image uploads (key stays on the server)

---

## npm packages used

| Package | Why it is used |
| --- | --- |
| `next` | App Router framework, server components, route handlers |
| `react`, `react-dom` | UI rendering |
| `better-auth` | Sign-up, sign-in, sessions, and JWT issuing |
| `@better-auth/mongo-adapter` | Stores BetterAuth users and sessions in MongoDB |
| `mongodb` | Database driver used by the BetterAuth adapter |
| `@base-ui/react` | Accessible UI primitives behind shadcn components |
| `@shadcn/react`, `shadcn` | Component generation and styling setup |
| `class-variance-authority` | Button style variants |
| `cn` | Merges Tailwind class names safely |
| `lucide-react` | Icons across the app |
| `react-icons` | Social icons in the footer (including the new X logo) |
| `recharts` | Dashboard charts |
| `date-fns` | Date formatting helpers |
| `tw-animate-css` | Tailwind animation utilities |

---

## Environment variables

Create a `.env.local` file in the project root. Never commit it.

```bash
# URL of the Express API
NEXT_PUBLIC_API_URL=http://localhost:5000

# BetterAuth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=
BASE_URL=http://localhost:3000
MONGODB_URI=

# ImgBB upload (used only by /api/upload on the server)
IMAGEBB_API_KEY=

# Optional Google login
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Create the extra seed accounts with:

```bash
npm run seed:users
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Start the production build |
| `npm run lint` | Run ESLint |
| `npm run seed:users` | Create the sample technician and customer accounts |

---

## Main routes

| Route | Access |
| --- | --- |
| `/` | Public |
| `/services` | Public |
| `/services/[id]` | Public (request form for customers only) |
| `/about` | Public |
| `/sign-in`, `/sign-up` | Public |
| `/dashboard/customer` | Customer |
| `/dashboard/technician` | Technician |
| `/dashboard/admin` | Admin |
| `/dashboard/profile` | Any signed-in user |
| `/payment/success`, `/payment/cancel` | Customer |

---

## Payments

Payments use Stripe **test mode** only.

1. A technician marks a job `completed` and sets the final amount.
2. The customer clicks **Pay Now**.
3. The API creates a Checkout Session from the stored booking amount.
4. Stripe returns the customer to `/payment/success?session_id=...`.
5. The server verifies the session, saves one payment row, and marks the booking paid.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

A Stripe webhook also saves payments idempotently; see the server README for the local
`stripe listen` command.

---

## Project structure

```txt
src/
  app/            routes, layouts, and API route handlers
  components/     UI, home, services, bookings, dashboard, shared
  hooks/          small reusable hooks
  lib/            API wrappers, auth client, constants, guards, helpers
  types/          shared TypeScript types
scripts/          seed script
```

---

## Notes

- Only approved and available services appear on public pages.
- Roles, ownership, prices, and status changes are enforced by the API, not just hidden in
  the UI.
- The Express API verifies BetterAuth JWTs using the public JWKS endpoint, so no shared JWT
  secret is stored in the client.

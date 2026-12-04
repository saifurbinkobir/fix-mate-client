<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# FixMate — Agent Guide (Client)

FixMate is a role-based, on-demand device and home-appliance repair platform. Customers
browse approved repair services, send a repair request, track the job, and pay **only after**
the job is completed. Technicians list services and move jobs through a status pipeline.
Admins moderate services, manage users, and monitor bookings and revenue.

This file is the contract for how work is done in this repository. Read it before writing
code. If something here conflicts with the assignment PDF, the PDF wins.

---

## 1. Rules for every task

### 1.1 Scope: Main Part + Challenge Part only

- **Build the Main Part (50 marks) and all 4 Challenges (10 marks).**
- **Do NOT implement any "Optional Requirements"** (Pro plan, ratings/reviews, timeline
  tracker, pagination, PDF invoice, dark-mode toggle). They are explicitly out of scope.
  Do not add half-finished optional code "for later".
- This repo is the **client** (`fix-mate-client`). The Express/MongoDB API lives in a
  separate `fix-mate-server` repository. Never put Express server code in this repo.
  BetterAuth runs here in Next.js; business APIs are called over HTTP.

### 1.2 Keep the project stable

- Do not rewrite, restructure, or delete working code unless the task requires it.
- Do not "fix" things nobody asked about. No drive-by refactors, no dependency upgrades,
  no design overhauls in an unrelated task.
- Do not remove or edit the managed Next.js block at the top of this file.
- Do not change `next.config.ts` flags (`cacheComponents`, `partialPrefetching`,
  `reactCompiler`, `turbopack`) unless the task is specifically about them.
- Build features **one at a time**, in small reviewable steps (see §16 for the order).

### 1.3 BEGINNER-FRIENDLY CODE IS MANDATORY

The project owner is learning. **Every file must be written so a beginner can read it and
explain what each line does.** This is a hard requirement, not a style preference.

Concretely:

- **Clarity over cleverness.** Prefer 10 obvious lines over 1 clever line.
- **Descriptive names.** `approvedServices`, `finalAmount`, `isLoading` — never `x`, `d`,
  `tmp`, `res2`, `data1`.
- **Small files and small components.** One component per file; if a file passes ~150
  lines or a component does more than one job, split it.
- **Explicit types.** Define `Service`, `Booking`, `Payment`, `User` in `src/types/`.
  Do not use `any`. Do not rely on inference for API data.
- **Flat logic.** Use early returns instead of deep `if/else` nesting (max ~2 levels).
  Never chain nested ternaries.
- **Short comments that teach.** Add a one-line comment above non-obvious logic, e.g.
  `// The server rejects duplicate active requests, so we show its error message.`
  Do not comment obvious lines.
- **One place for constants.** Categories, statuses, nav links, badge colors, and API
  routes live in `src/lib/constants.ts` — never copy-paste string literals everywhere.
- **One place for API calls.** All `fetch` calls go through `src/lib/api.ts`. Components
  should not build URLs or handle raw errors themselves.
- **Every async action** has: loading state → `try/catch` → success toast → error toast.
- **Reuse, don't duplicate.** Use the shared `ServiceCard`, `StatusBadge`, `StatCard`,
  `EmptyState`, `ConfirmDialog`, `PageHeader`, and `Spinner` components.
- **Keep server/client boundaries obvious.** Put `"use client"` on line 1 only when the
  file needs state, effects, event handlers, or browser APIs.
- **No over-engineering.** No Redux, Zustand, React Query, GraphQL, or class components.
  Use Server Components + `fetch`, or `useState`/`useEffect` when interactivity is needed.
- **No magic numbers/strings.** Put fees, limits, and enum values in constants.
- **Leave the codebase clean.** No commented-out code, no unused imports, no debug
  `console.log`, no `TODO` without an owner.

If a beginner would need to ask "why does this work?", rewrite it or add one clear
comment. Simple code that passes is always better than impressive code that confuses.

### 1.4 Security rules (non-negotiable)

- **Never hardcode secrets.** All keys go in `.env.local` (client) or `.env` (server).
  Never commit `.env*` files. Never log tokens, secrets, or full session objects.
- **Never trust the client.** Prices, roles, ownership, and status transitions are always
  validated on the server. The client may hide a button; the server must still reject.
- The Stripe secret key, webhook secret, MongoDB URI, BetterAuth secret, JWT secret, and
  ImgBB key are **server-only**. Nothing secret may be prefixed with `NEXT_PUBLIC_`
  except the API base URL.

---

## 2. Stakeholders and permissions

| Role | Can do |
| --- | --- |
| **Customer** | Browse approved services, send repair requests, cancel while `requested`, pay for `completed` + `unpaid` jobs, view own bookings and payment history |
| **Technician** | Add/manage own services, accept/reject requests, move jobs forward, set `finalAmount` on completion |
| **Admin** | Approve/reject services, change user roles, view all bookings and transactions, see revenue |

Hard rules:

1. Nobody can sign up as `admin`. Admin is seeded manually. If the sign-up request sends
   any role other than `customer` or `technician`, store `customer`.
2. A technician cannot request their own service. Technicians and admins cannot send
   repair requests at all.
3. A customer cannot have two **active** requests (`requested`, `accepted`, `in-progress`)
   for the same service at the same time.
4. A technician only sees/updates bookings where `technicianEmail` matches their own
   email. A customer only sees their own bookings. Changing an email/ID in a URL must
   never expose another user's data.
5. The **Pay Now** button appears only when `status === "completed"` **and**
   `paymentStatus === "unpaid"`.
6. Only approved (`approvalStatus: "approved"`) **and** available
   (`isAvailable: true`) services appear on public pages. Editing a service resets its
   `approvalStatus` to `"pending"`.

---

## 3. Current state of this repo

Already set up — reuse it, do not replace it:

- **Next.js 16.4.6** (App Router, Turbopack), **React 19.3**, **TypeScript** (strict).
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`.
- **shadcn/ui** configured with the **`base-nova`** style, which is built on
  **Base UI** (`@base-ui/react`), **not Radix**. Add components with
  `npx shadcn@latest add <component>` so they match this setup.
- **lucide-react** for icons.
- `cn` helper: `src/lib/utils.ts` re-exports it from the `cn` package. Import as
  `import { cn } from "@/lib/utils"`.
- Path alias `@/*` → `src/*`.
- The client now includes public pages, BetterAuth sign-in/sign-up, role-based dashboard
  routes, service management, repair requests, profile editing, and booking dashboards.
- The Express/MongoDB server is in the sibling `fix-mate-server` repository.

Installed and in use:

- `better-auth` and `mongodb` for authentication and the database adapter.
- `recharts` and `date-fns` are dependencies, though dashboard charts are not implemented.
- Base UI toast primitives are used; `sonner` is not installed.

Not installed: `zod`, `jsonwebtoken`/`jose`, and Stripe's SDK. Add packages only when a
task needs them. JWT hardening and Stripe integration are not implemented yet.

### 3.1 Implementation status (checked 2026-12-04)

This checklist tracks the requirements in this guide. Update it when implementation
changes. “Implemented locally” does not mean the API is ready for deployment security.

**Implemented locally**

- Public home, about, service details, service cards, header, and footer.
- BetterAuth sign-in/sign-up, role guards, technician service CRUD, and admin user/service
  management.
- Repair request creation, customer/technician/admin booking pages, and the booking status
  transitions in the Express API.
- Shared profile editing, ImgBB upload, user photo fallbacks, profile summaries, and
  dashboard statistics for customer, technician, and admin.
- Challenge 1: `GET /api/services` searches (escaped regex on title/category), filters by
  category and service mode, sorts (`newest`, `price-asc`, `price-desc`) and limits inside
  MongoDB. `/services` is a Server Component with a Suspense-wrapped results section that
  reads `?search=&category=&serviceMode=&sort=` from the URL, so filters survive reload.
  Home featured services load with `sort=newest&limit=6`; no client `filter`/`sort` remains.

**Remaining from the assignment**

- [ ] Stripe checkout, success/cancel pages, payment history, admin transactions/revenue,
  idempotent payment verification, and the Challenge 4 webhook.
- [ ] Challenge 2: JWT verification and role middleware. The server auth middleware is
  currently a no-op; email values sent by the client are not trusted identity.
- [ ] Challenge 3 payment gate and deployment-ready ownership enforcement. Booking status
  transitions and final-amount validation exist, but API identity is not authenticated.
- [ ] At least one chart on each dashboard overview.
- [ ] Custom global `loading.tsx`, `error.tsx`, and `not-found.tsx` states.
- [ ] Full seed data: two technicians, twelve approved services, varied bookings, and an
  admin account. The current seed script only creates users.
- [ ] Replace the starter README with the required project, setup, credentials, feature,
  stack, and package documentation.
- [ ] Complete responsive/manual end-to-end checks and resolve full build/lint failures.
- [ ] Reach the required commit counts: client 16/20; server 10/12 (checked 2026-12-04).

**Most recent verification**

- Challenge 1 verified against the running API: `category`, `serviceMode`, `search` (title
  and category), all three sorts, `limit`, invalid filter/sort fallback, and 404 for a
  malformed service id. `/services` filtered URLs returned the expected cards server-side.
- TypeScript, targeted ESLint, and `npm run build` passed for the Challenge 1 changes.
- Full ESLint last reported existing React effect-rule errors in `src/components/ui/carousel.tsx`
  and `src/hooks/use-mobile.ts`.
- The last production build could not fetch Geist from Google Fonts in the current environment.

---

## 4. Target folder structure

Follow this layout so the project stays predictable. Create folders only as needed.

```txt
src/
  app/
    layout.tsx                  # root layout (fonts, providers, toaster)
    page.tsx                    # Home
    not-found.tsx               # custom 404
    error.tsx                   # error boundary
    loading.tsx                 # global loading/skeleton
    globals.css
    (public)/                   # Navbar + page + Footer
      services/
        page.tsx                # Browse Services
        [id]/page.tsx           # Service Details
      about/page.tsx            # How It Works / About
    (auth)/
      sign-in/page.tsx
      sign-up/page.tsx
    payment/
      success/page.tsx
      cancel/page.tsx
    dashboard/
      layout.tsx                # sidebar + top bar (no public footer)
      profile/page.tsx
      customer/
        page.tsx
        bookings/page.tsx
        payments/page.tsx
      technician/
        page.tsx
        add-service/page.tsx
        my-services/page.tsx
        requests/page.tsx
      admin/
        page.tsx
        users/page.tsx
        services/page.tsx
        bookings/page.tsx
        transactions/page.tsx
    api/
      auth/[...all]/route.ts    # BetterAuth handler
      upload/route.ts           # ImgBB upload (keeps the key server-side)
  components/
    layout/    navbar.tsx, footer.tsx, sidebar.tsx, dashboard-topbar.tsx
    home/      hero.tsx, featured-services.tsx, how-it-works.tsx, categories.tsx
    services/  service-card.tsx, service-filters.tsx, service-grid.tsx
    bookings/  booking-table.tsx, request-form.tsx, status-badge.tsx
    dashboard/ stat-card.tsx, chart-card.tsx, page-header.tsx
    shared/    empty-state.tsx, confirm-dialog.tsx, spinner.tsx, user-avatar.tsx
    ui/        # shadcn-generated primitives only
  lib/
    api.ts          # single fetch wrapper for the Express API
    auth-client.ts  # BetterAuth client
    constants.ts    # categories, statuses, nav links, badge colors
    utils.ts        # existing `cn` export
    format.ts       # currency/date helpers
  types/
    index.ts        # User, Service, Booking, Payment, ApiResponse
  hooks/            # only if a hook is reused more than once
```

Naming: **files `kebab-case`**, **components `PascalCase`**, **variables/functions
`camelCase`**, **types `PascalCase`**. Default-export pages/layouts; named-export
reusable components.

---

## 5. Routes and access control

| Page | Route | Access |
| --- | --- | --- |
| Home | `/` | Public |
| Browse Services | `/services` | Public |
| Service Details | `/services/[id]` | Public (request form only for logged-in customers) |
| How It Works / About | `/about` | Public |
| Sign Up / Sign In | `/sign-up`, `/sign-in` | Public (logged-in users redirect to their dashboard) |
| Payment Success / Cancel | `/payment/success`, `/payment/cancel` | Logged-in customer |
| Customer Dashboard | `/dashboard/customer`, `/dashboard/customer/bookings`, `/dashboard/customer/payments` | Customer |
| Technician Dashboard | `/dashboard/technician`, `/dashboard/technician/add-service`, `/dashboard/technician/my-services`, `/dashboard/technician/requests` | Technician |
| Admin Dashboard | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/services`, `/dashboard/admin/bookings`, `/dashboard/admin/transactions` | Admin |
| Update Profile | `/dashboard/profile` | Any logged-in user |
| Not Found | any unknown route | Public |

Protection rules:

- Logged-out user on a dashboard route → redirect to `/sign-in?redirect=<original-path>`.
- Logged-in user on another role's route (e.g. customer opens `/dashboard/admin`) →
  redirect to their own dashboard, or render a clear "Forbidden" page. Never render the
  other role's data.
- After sign-in, return the user to the page they originally wanted; otherwise send them
  to their role dashboard.
- Server-side checks are the source of truth. Client guards are only for UX.
- In Next.js 16, use `proxy.ts` (not `middleware.ts`) for optimistic redirects only.
  Real authorization happens in layouts/server components and in the Express API.

---

## 6. Data model (use these exact field names)

Exactly **4 app collections**. BetterAuth also creates `session`, `account`, and
`verification`; those do not count.

### 6.1 `users` (BetterAuth collection + `additionalFields`)

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | ObjectId | auto |
| `name` | string | full name |
| `email` | string | unique; links data across collections |
| `image` | string | ImgBB URL |
| `role` | string | `customer` \| `technician` \| `admin`, default `customer` |
| `phone` | string | contact number |
| `area` | string | e.g. `"Mirpur, Dhaka"` |
| `bio` | string | short bio (technicians: skills/experience) |

### 6.2 `services`

`_id`, `title`, `category`, `description`, `image`, `basePrice` (number, USD),
`estimatedDuration`, `serviceMode`, `serviceArea`, `technicianName`,
`technicianEmail`, `approvalStatus` (`pending` \| `approved` \| `rejected`, default
`pending`), `isAvailable` (boolean, default `true`), `createdAt` (Date).

- `category` must be one of: `Smartphone`, `Laptop & PC`, `AC`, `Refrigerator`, `TV`,
  `Washing Machine`, `Electrical`.
- `serviceMode` must be `Home Visit` or `Shop Drop-off`.
- `technicianName` / `technicianEmail` come from the logged-in technician.

### 6.3 `bookings`

`_id`, `serviceId`, `serviceTitle`, `serviceImage`, `category`, `basePrice`,
`technicianName`, `technicianEmail`, `customerName`, `customerEmail`, `customerPhone`,
`address`, `preferredDate` (Date), `problemDescription`, `status`
(`requested` \| `accepted` \| `rejected` \| `in-progress` \| `completed` \| `cancelled`,
default `requested`), `finalAmount` (number, default = `basePrice`), `paymentStatus`
(`unpaid` \| `paid`, default `unpaid`).

- Service and technician details are **copied** into the booking at request time, so the
  booking still reads correctly if the service changes or is deleted.

### 6.4 `payments`

`_id`, `bookingId`, `serviceTitle`, `customerName`, `customerEmail`, `technicianName`,
`technicianEmail`, `amount` (number = booking `finalAmount`), `currency` (`usd`),
`transactionId` (Stripe payment intent id), `stripeSessionId` (**unique**), `paymentStatus`
(`paid`), `paidAt` (Date).

Relationships: `services.technicianEmail = users.email`;
`bookings.serviceId = services._id`; `bookings.customerEmail = users.email`;
`bookings.technicianEmail = users.email`; `payments.bookingId = bookings._id` (one payment
per completed booking at most).

---

## 7. Job status pipeline (server-enforced)

| Current | Next | Who | Rule |
| --- | --- | --- | --- |
| `requested` | `accepted` | Technician (owner) | — |
| `requested` | `rejected` | Technician (owner) | final state |
| `requested` | `cancelled` | Customer (owner) | final state |
| `accepted` | `in-progress` | Technician (owner) | — |
| `in-progress` | `completed` | Technician (owner) | must send `finalAmount > 0` |
| `completed` + `unpaid` | `paid` (`paymentStatus`) | Stripe verification/webhook | once per booking only |

Any other transition (e.g. `requested → completed`, editing a cancelled job) must be
rejected by the server with a clear error. The UI only shows the buttons allowed by this
table, but the UI is never the enforcement point.

---

## 8. Express API contract

All protected routes require `Authorization: Bearer <jwt>`. Return JSON consistently:

```json
{ "success": true, "data": {} }
{ "success": false, "message": "Human-readable reason" }
```

| Method & path | Middlewares |
| --- | --- |
| `GET /api/services`, `GET /api/services/:id` | Public |
| `POST /api/services`, `PATCH /api/services/:id`, `DELETE /api/services/:id` | `verifyToken`, `verifyTechnician` |
| `GET /api/bookings/technician`, `PATCH /api/bookings/:id/status` | `verifyToken`, `verifyTechnician` |
| `POST /api/bookings`, `PATCH /api/bookings/:id/cancel`, `GET /api/bookings/my`, `POST /api/payments/create-checkout-session` | `verifyToken`, `verifyCustomer` |
| `PATCH /api/users/profile` | `verifyToken` |
| `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `PATCH /api/admin/services/:id/approval`, `GET /api/admin/bookings`, `GET /api/admin/payments` | `verifyToken`, `verifyAdmin` |
| `GET /api/payments/verify?session_id=...` | `verifyToken`, `verifyCustomer` |
| `POST /api/payments/webhook` | Stripe signature only (no JWT) |

Middleware behavior:

- Missing/invalid/expired token → **401 Unauthorized**.
- Valid token but wrong role → **403 Forbidden**.
- Valid role but not the owner of the record → **403 Forbidden** (or 404, but never
  return another user's data).
- Validation failure → **400** with a field-level message the UI can show in a toast.

Client-side: every request goes through `src/lib/api.ts`, which attaches the JWT, parses
the standard response shape, and throws an `Error` with the server message.

---

## 9. Authentication

- **BetterAuth** with the **MongoDB adapter** runs in this Next.js app (`/api/auth/[...all]`).
- Add `role`, `phone`, `area`, `bio` via BetterAuth `additionalFields`; `role` defaults
  to `customer`.
- Sign-up form: Full Name, Email, Password, Role (Customer / Technician cards or radios).
  No Admin option. Validate on the server too.
- Password rules (show errors under the field, block submit): **min 6 characters, at
  least 1 uppercase, at least 1 lowercase**.
- Validate required fields and email format. Show a success toast then redirect to the
  role dashboard (or Sign In). Show an error toast for duplicate email/bad credentials.
- Sign-in redirects back to the intended page; otherwise to the role dashboard.
- For the Express API, issue/verify a **JWT** carrying `{ userId, email, role }`
  (BetterAuth JWT plugin or a dedicated endpoint is fine). The Express `verifyToken`
  middleware verifies it with the shared `JWT_SECRET`.
- On reload, a logged-in user must stay logged in on private routes. Do not flash the
  login page while the session is loading — render a skeleton instead.
- Google login is optional; skip it unless asked.

---

## 10. Stripe payment (test mode only)

Pay-after-service flow:

1. Customer clicks **Pay Now** on a `completed` + `unpaid` booking.
2. Client calls `POST /api/payments/create-checkout-session` with `{ bookingId }`.
3. Server loads the booking from MongoDB. **Never trust an amount from the client.**
   It creates a Checkout Session with `unit_amount = Math.round(finalAmount * 100)`,
   `currency: "usd"`, `success_url`, `cancel_url`, and metadata
   `{ bookingId, customerEmail }`.
4. Client redirects to the returned Stripe URL.
5. `/payment/success?session_id=...` calls `GET /api/payments/verify?session_id=...`.
   If Stripe reports `payment_status === "paid"`, the server inserts one `payments`
   document and sets `bookings.paymentStatus = "paid"`. Show amount + transaction ID and
   a button back to My Bookings.
6. `/payment/cancel` shows a friendly message and a **Try Again** button. Nothing is
   written to the database.

Idempotency: the same payment must never be saved twice (success page retry, webhook
retry, or both). Enforce a **unique index on `stripeSessionId`** and update the booking
with a condition such as `{ _id, paymentStatus: "unpaid" }`. Treat duplicate-key errors as
success, not as a failure.

Challenge 4 adds a webhook endpoint (`POST /api/payments/webhook`) that verifies the
signature with the raw body and applies the same idempotent write. If both the success
page and the webhook run, the result must still be one payment row and one `paid` booking.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

---

## 11. Challenge requirements (all 4 must ship)

### Challenge 1 — Server-side search, filter, sort

- `/services` gets a search box (title **or** category), category filter, service-mode
  filter, and a sort dropdown (`Price: Low to High`, `Price: High to Low`, `Newest`).
- All of it happens in MongoDB. **No `Array.filter()` / `.sort()` on the client.**
  Build a query object on the server (`$regex`/`$or` for search, `$in`/equality for
  filters, `.sort({ basePrice: 1 | -1 })` or `.sort({ createdAt: -1 })`).
- State lives in the URL (`?search=&category=&mode=&sort=`), so filters survive reload.
  Home category cards link to `/services?category=AC`, which must open pre-filtered.
- Always constrain public queries to `approvalStatus: "approved"` and `isAvailable: true`.
- Escape regex input; validate sort/filter values against allowed lists.

### Challenge 2 — JWT verification and role middlewares

- Implement `verifyToken`, `verifyCustomer`, `verifyTechnician`, `verifyAdmin` as
  separate, readable middlewares (see §8 for where each applies).
- Enforce ownership in the route handler, not just the middleware: a customer cannot
  read another customer's bookings by changing an email/ID, and a technician cannot
  touch another technician's service or job.

### Challenge 3 — Server-enforced pipeline and payment gate

- Reject every invalid transition from §7 with a clear message.
- Only the owning technician can change status; only the owning customer can cancel or
  pay.
- Payment creation requires `status === "completed"`, `paymentStatus === "unpaid"`, and
  the logged-in customer's email matching the booking.
- `finalAmount` must be a number greater than 0.

### Challenge 4 — Stripe webhook

- Raw body + `stripe.webhooks.constructEvent` with `STRIPE_WEBHOOK_SECRET`.
- Handle `checkout.session.completed`; write idempotently (see §10).
- Return 200 quickly; never crash on duplicate events.

---

## 12. UI and design requirements

### 12.1 Visual direction

Trustworthy, clean "modern repair service" look — not a generic bootstrap template.

- Primary: deep teal/blue (trust, tools). Accent: warm amber (action, "get it fixed").
- Neutral slate surfaces, generous white space, soft shadows, `rounded-xl` cards.
- Consistent type scale: one `h1` style, one `h2` style, one body style across pages.
  Use the existing font variables; do not add random fonts per page.
- Consistent button styles (primary / outline / ghost / destructive). Reuse
  `src/components/ui/button.tsx`; never invent a new button per page.
- Uniform image aspect ratio (e.g. `aspect-[4/3]` + `object-cover`) everywhere.
- **All service cards equal height and width** (`h-full`, `flex flex-col`, grid with
  `items-stretch`).
- 3–4 cards per row on desktop, 2 on tablet, 1 on mobile.
- Proper alignment, spacing, and contrast. No overlapping text, no "gobindo design".
- Use the **new X logo**, not the old Twitter bird.
- Do not copy Sheba/Urban Company/TaskRabbit/Thumbtack. Use them for ideas only.

### 12.2 Navbar

- FixMate logo with a wrench/tool icon, same size and style on every page.
- Public links: Home `/`, Services `/services`, How It Works/About `/about`.
- Logged out: **Sign In** and **Sign Up** buttons.
- Logged in: avatar button → dropdown with name, role badge (Customer/Technician/Admin),
  Dashboard (correct role route), Update Profile, Sign Out.
- Sticky, active-route highlighted, hamburger menu on mobile.

### 12.3 Footer

Logo, short tagline, quick links (Home, Services, About), popular categories, contact
info (email, phone, address), social links (X logo), copyright.

### 12.4 Home page

1. **Hero** — headline, subtitle, search/CTA to `/services`, quality image.
2. **Featured services** — 6 latest `approved` + `isAvailable`, sorted
   `createdAt: -1`, limited to 6. Equal cards with image, title, category, service mode,
   starting price, technician name, **View Details**.
3. **How FixMate Works** — 4 steps: Find a Service → Send a Request → Technician Fixes It
   → Pay After Completion.
4. **Popular Categories + Why Choose Us** — 7 category cards linking to
   `/services?category=...`, plus trust points/stats or testimonials. Static data is fine
   here, but it must match the theme.

### 12.5 Browse Services and Details

- `/services`: responsive grid, friendly empty state when nothing matches, filters per
  Challenge 1. Cards show image, title, category, service mode, service area, starting
  price, technician name, View Details.
- `/services/[id]`: large image, title, category, description, starting price, estimated
  duration, service mode, service area, technician summary (name, photo, area, bio).
  If the service is missing/unapproved/unavailable → `notFound()`.
- Request form (modal or section): Name and Email read-only from session, Phone,
  Address, Preferred Date (today or later), Problem Description (min 20 chars).
  - Logged out → redirect to `/sign-in` and back.
  - Technician/Admin → button hidden/disabled with "Only customers can request a repair".
  - Success → toast + link to My Bookings.
  - Duplicate active request → show the server error toast.

### 12.6 Dashboard

- One responsive dashboard layout: collapsible sidebar (toggle on mobile/tablet), top bar
  with avatar, name, role, and a link back Home. Sidebar items change by role.
- Full-width content, consistent theme, reusable `StatCard`, at least one chart per
  overview (e.g. bookings by status / revenue), profile section.
- **Customer**: overview stats (Total Requests, Active Jobs, Completed Jobs); My Bookings
  table/cards with status + payment badges, Cancel (only `requested`, with confirm
  modal), Pay Now (only `completed` + `unpaid`), Paid badge; Payment History table.
- **Technician**: overview stats (Total Services, Approved Services, Pending Requests);
  Add Service (validated form, ImgBB **file** upload, technician fields read-only, saved
  as `pending` + `isAvailable: true`, toast about admin approval); My Services (full CRUD,
  edit resets to `pending`, delete confirm modal, availability toggle); Requests (own
  bookings only, valid action buttons per status, final-amount modal on completion,
  status filter).
- **Admin**: overview stats (Total Users, Total Technicians, Pending Services); Users
  table with role change (cannot change own role); Services approval table (pending
  first, filter by status, approve/reject); All Bookings read-only with status filter;
  Transactions with total revenue above the table.

### 12.7 Shared UI requirements

- **Status badges (same colors everywhere):** `requested` blue, `accepted` indigo,
  `in-progress` amber, `completed` green, `rejected`/`cancelled` red/gray. Payments:
  `paid` green, `unpaid` amber/gray.
- **Toasts** (`sonner`): sign up, sign in, sign out, every CRUD action, status change,
  payment, and errors.
- **Confirmation modals** before delete service, cancel booking, reject request.
- **Empty states** with a CTA for no services, no bookings, no requests, no results.
- **Loading**: `loading.tsx`/skeletons/spinner on public and dashboard routes.
- **404** (`not-found.tsx`) with repair/tools illustration + Back to Home; **error.tsx**
  with a clear message and retry.
- Responsive on mobile, tablet, desktop. No horizontal scroll at 360px.
- Accessible basics: labelled inputs, visible focus rings, alt text, semantic headings.

---

## 13. Next.js 16 conventions (this version differs from training data)

Read `node_modules/next/dist/docs/` before using an unfamiliar API. Key points:

- **`params` and `searchParams` are Promises.** In a page/layout:
  ```tsx
  export default async function Page({ params }: PageProps<"/services/[id]">) {
    const { id } = await params;
  }
  ```
  In client components use `use(params)` or `useParams()`.
- **`cookies()`, `headers()`, `draftMode()` are async.** `await` them.
- **Middleware is now `proxy.ts`** at `src/proxy.ts`. Only one file, optimistic checks.
- **`cacheComponents: true`** is enabled. Runtime data (cookies, un-prerendered params,
  per-request DB reads) must sit inside a `<Suspense>` boundary with a fallback, or the
  build fails. Prefer: static shell + Suspense-wrapped dynamic sections. Use `use cache`
  + `cacheLife` only for genuinely static data.
- **`reactCompiler: true`** — do not hand-write `useMemo`/`useCallback` everywhere.
- **Route Handlers** (`app/api/**/route.ts`) are not cached by default. For the Stripe
  webhook you must read the **raw body** (`await request.text()`), not `request.json()`.
- **Images from ImgBB** require `images.remotePatterns` in `next.config.ts`
  (hostname `i.ibb.co`, `ibb.co`). Use `next/image`; add `sizes` for grids.
- **No `next lint`** in v16 — use `npm run lint` (ESLint CLI).
- Prefer Server Components for data fetching; use Client Components only for
  interactivity. Pass only serializable props across the boundary.
- Use `<Link>` for navigation, `useRouter` for programmatic redirects, and
  `redirect()`/`notFound()` from `next/navigation` on the server.
- Type routes with `PageProps<"/route">` / `LayoutProps<"/route">` helpers.
- `next dev` writes `.next/dev/lock`; if a dev server is already running, reuse it.

---

## 14. Environment variables

Client — `.env.local` (never commit):

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=...
MONGODB_URI=...
IMGBB_API_KEY=...
JWT_SECRET=...            # must match the server
```

Server — `.env` (never commit):

```bash
PORT=5000
MONGODB_URI=...
JWT_SECRET=...
BETTER_AUTH_SECRET=...
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
IMGBB_API_KEY=...
```

- Commit a `.env.example` with **empty placeholders** and short comments.
- ImgBB uploads go through `src/app/api/upload/route.ts` so the key stays server-side.
  If direct browser upload is unavoidable, use `NEXT_PUBLIC_IMGBB_API_KEY` and note the
  trade-off in the README.
- Production: add the deployed domain to BetterAuth `trustedOrigins` and the Express
  CORS allow-list. Add the deployed webhook URL in the Stripe dashboard (test mode).

---

## 15. Seed data and README

- Seed: at least **2 technician accounts**, **12+ approved services** across different
  categories, and several bookings in different statuses (`requested`, `accepted`,
  `in-progress`, `completed` paid and unpaid, `cancelled`). Plus one admin account.
- Seed data must be connected correctly (`technicianEmail`, `serviceId`, `bookingId`),
  so every dashboard looks complete on first load.
- `README.md` must include: project name, purpose, live URL, admin credentials, test
  customer/technician credentials, key features, tech stack, and every npm package used
  with a one-line reason. Keep it beginner-readable.

---

## 16. Recommended build order (one step at a time)

1. [x] Design tokens + shared UI (`button`, `input`, `card`, `badge`, `dialog`, `toast`).
2. [ ] Public layout polish: navbar/footer exist; custom 404, error, and loading pages remain.
3. [x] Home page sections.
4. [x] BetterAuth setup, sign-up/sign-in, and role redirects (JWT API auth is step 14).
5. [x] Services browse and details are connected to the API.
6. [ ] Challenge 1 server-side search/filter/sort and URL state.
7. [x] Repair request form and booking creation/status workflow (local API, no JWT).
8. [x] Dashboard layout and Next.js route role guards.
9. [ ] Customer overview and bookings exist; payment history remains.
10. [x] Technician add-service, service management, requests, and overview stats.
11. [ ] Admin users/services/bookings exist; transactions and revenue remain.
12. [x] Update Profile and ImgBB upload.
13. [ ] Stripe checkout, success/cancel pages, verification, and idempotency.
14. [ ] Challenge 2 JWT middleware and authenticated ownership checks.
15. [ ] Challenge 3 payment gate and deployment-ready ownership (status transitions and
    final-amount validation exist locally).
16. [ ] Challenge 4 Stripe webhook.
17. [ ] Full seed data, dashboard charts, loading/error/empty polish, and responsive pass.
18. [ ] README and deployment checks.

Continue from the earliest unfinished prerequisite, but do not repeat completed work.
Each feature should finish with a successful build and a quick manual click-through when
the environment allows it.

---

## 17. Git and commits

- The assignment requires **at least 20 meaningful commits on the client** and **12 on
  the server**. Commit real, working increments — never fake or squash them away.
- Conventional, descriptive messages: `feat: add service card and featured grid`,
  `fix: keep filters after reload using URL search params`,
  `chore: add sonner toaster to root layout`.
- One logical change per commit. Do not mix refactors, formatting, and features.
- Do not commit `.env*`, `.next/`, `node_modules/`, or generated artifacts.
- Keep the managed Next.js block in `AGENTS.md` committed (it is re-added otherwise).

---

## 18. Definition of done (check before saying "done")

- [ ] Feature works end-to-end with the real API, not mock data.
- [ ] Server enforces role, ownership, and status rules; client only hides UI.
- [ ] Loading, empty, error, and success states exist (skeletons, toasts, modals).
- [ ] Responsive at 360px, 768px, and 1280px; cards equal height.
- [ ] Logged-in reload on a private route does not bounce to sign-in.
- [ ] Unknown route shows the custom 404; no console errors or hydration warnings.
- [ ] `npm run build` and `npm run lint` pass.
- [ ] No secrets, no `any`, no dead code, no debug logs.
- [ ] Code is beginner-readable: clear names, small files, short teaching comments.
- [ ] Nothing from the Optional Requirements list was added.

---

## 19. Do not

- Do not implement optional features (Pro plan, reviews, timeline, pagination, invoice,
  dark mode).
- Do not filter/sort services in the browser — Challenge 1 is server-side only.
- Do not trust client amounts, roles, emails, or status values.
- Do not save the same Stripe payment twice.
- Do not copy another website's design or code.
- Do not expose secrets, tokens, or `.env` values anywhere in the client bundle.
- Do not use Radix-based shadcn snippets in this Base UI (`base-nova`) setup.
- Do not delete or rewrite the user's existing work without being asked.
- Do not add heavy state libraries or abstractions a beginner cannot follow.

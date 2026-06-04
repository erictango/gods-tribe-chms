# God's Tribe Church — Family Dashboard

A church management dashboard built for **God's Tribe Church, Dar es Salaam**.

Designed for elders, pastors, and volunteers to manage members, welcome guests, track attendance, run life groups, and care for the church family — without the complexity of a corporate CRM.

> *"Make disciples, plant and strengthen churches, leading to transformed lives and communities."*

---

## Highlights

- **Dashboard** — at-a-glance health of the church (members, visitors, baptisms, life-group participation, missing-members alerts, upcoming events).
- **Members** — searchable, filterable, with full pastoral profiles.
- **Visitors** — a visual 7-step journey from first visit to membership.
- **Follow-ups** — log calls, WhatsApp messages, and visits; assign elders.
- **Attendance** — one-tap check-in for Sunday services, life groups, prayer meetings.
- **Life Groups** — track each group's growth and participation.
- **Pastoral Care** — prayer requests, hospital visits, counseling, bereavement.
- **Events** — plan, host, and measure effectiveness.
- **Communication** — build WhatsApp / SMS / email lists with one click and export to .xlsx.
- **Reports** — membership growth, visitor pipeline, attendance trend, group participation.
- **Global search** (⌘K) — instantly find anyone or anything.
- **Smart Excel import** — auto-detects columns, cleans Tanzanian phone numbers, deduplicates by phone/email/name, re-imports update existing records without creating duplicates.

---

## Tech stack

- **Next.js 14** (App Router, Server Components, Server Actions)
- **TypeScript** + **Tailwind CSS**
- **Prisma ORM** with SQLite by default (Postgres-ready)
- **Recharts** for visualizations
- **xlsx** for spreadsheet import/export

---

## Setup

```bash
# 1. Install dependencies (one-time)
npm install

# 2. Create database & seed with God's Tribe members
npm run db:push
npm run db:seed

# 3. Run
npm run dev
```

Open <http://localhost:3007>.

The seed loads the **140 members** from the original spreadsheet plus sample visitors, attendance for the last 8 Sundays, prayer requests, and upcoming events so the dashboard is alive from minute one.

### One-shot setup

```bash
npm run setup
```

---

## Switch to PostgreSQL

1. Edit `prisma/schema.prisma`, change the datasource:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Update `.env`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/gtchms?schema=public"
   ```
3. Re-run `npm run db:push && npm run db:seed`.

No other code changes required.

---

## Re-importing updated spreadsheets

Go to **Import Data → Upload .xlsx**. The wizard:

1. **Detects header row** even if there's a title on row 1.
2. **Auto-maps columns** by name (handles English & Swahili hints — "jina", "simu", "kikundi", etc.).
3. **Preview** shows the first 8 rows mapped.
4. **Dry-run** counts new vs. updated records before you commit.
5. **On commit** — phone numbers normalized to `+255…`, life groups auto-created, existing people matched by phone → email → name and updated (never duplicated).

You can safely re-upload the same spreadsheet weekly to absorb edits without creating duplicates.

---

## User roles

The schema includes a `User` model with these roles:

| Role            | Permission scope                            |
|-----------------|---------------------------------------------|
| `SuperAdmin`    | Everything                                  |
| `Pastor`        | All member data                             |
| `Elder`         | Members under their pastoral oversight      |
| `Administrator` | Membership & attendance management          |
| `Volunteer`     | Limited attendance entry                    |

> **Note:** Authentication itself is intentionally left as a thin pluggable layer — drop in NextAuth, Clerk, or a simple email/password flow as needed. The default seed creates `admin@godstribechurch.org` as SuperAdmin.

---

## Project structure

```
app/                # Next.js App Router pages
  page.tsx          # Dashboard
  members/          # Members module
  visitors/         # Visitor + follow-up journey
  attendance/       # Sunday check-in & history
  life-groups/      # Life group management
  care/             # Pastoral care
  events/           # Events module
  communication/    # WhatsApp/SMS/email list builder
  reports/          # Leadership reports
  import/           # Excel import wizard
  api/              # JSON endpoints (search, export, import)
components/         # Shared UI (sidebar, cards, charts…)
lib/                # db.ts, utils.ts, queries.ts, actions/
prisma/             # schema.prisma + sqlite db
scripts/seed.ts     # Seed loader
seed/members.json   # Members extracted from original .xlsx
```

---

## Design principles

- **Warm & pastoral, not corporate.** Deep navy + warm gold + soft cream. Serif headings, generous spacing.
- **Mobile-first.** Every page is reachable in one thumb on a phone — including check-in.
- **Two-tap rule.** Most common actions (Welcome a Guest, Record Attendance, Add Prayer Request) are reachable in two taps from the dashboard.
- **Elder-friendly language.** "Family", "Care", "Journey" — not "Pipeline" and "Stages".
- **Surface what matters.** Missing members, overdue follow-ups, birthdays surface automatically.

---

## What's intentionally left out

- No notifications system — exports + WhatsApp groups are how the church already communicates.
- No payments / giving — handled separately.
- No mobile app — the responsive web app works on every phone the church already has.

These can all be added later. The architecture is open and the schema is clean.

---

Built with care for the church family of **God's Tribe Church**, Dar es Salaam.

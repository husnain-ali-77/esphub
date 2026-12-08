# EspHub

EspHub helps esports players in Pakistan find teammates, build a squad and register for events from verified organizers. It supports PUBG Mobile, Valorant, Free Fire and COD Mobile.

This is the working web app for our **CS3014 Applied HCI** project at FAST NUCES Faisalabad. The screens follow our Phase 3 Figma design. A few flows are simplified so they work end to end.

## Demo accounts

On the login page, tap a demo account to enter with one click. The password for all three is `esphub123`.

| Role | Email | What you can try |
|---|---|---|
| Player | `husnain@esphub.pk` | Captain of Team Alpha (PUBG Mobile). Has 2 pending team invites. |
| Organizer | `society@fast.edu.pk` | FAST Gaming Society (approved). Runs FAST Campus Cup and more. |
| Admin | `admin@esphub.pk` | 5 organizer applications and 6 reports to review. |

You can also sign up as a new player or organizer.

## What works

**Player**
- Sign up, then a 4-step setup: games, rank and role, availability, and clips.
- Home: upcoming events, events for you, players who fit your schedule, your teams and the latest news.
- Find players: filter by game, role, city, minimum rank and "plays today". Results are sorted by the hours a week you are both free.
- Player profile: see your shared days and times, and send an invite with a preset message. Contact details unlock once an invite is accepted.
- Notifications: accept or decline invites. Accepting joins the captain's team if there is space and you aren't already in a team for that game.
- Teams: create a team (duplicate names are blocked), view the roster, remove players (captain only), and leave or delete a team.
- Events: filter by game, format and city. Each event has overview and rules tabs, a slots meter and an eligibility check (game, team size, minimum rank, closing date). Registering means confirming your roster, then seeing a done screen. Full events put you on the waitlist.
- News: topic filters and article pages.
- Profile and edit profile. Settings: light or dark mode, who can invite me, show or hide my profile, and log out.
- Daily invite limit of 20.

**Organizer**
- Apply on sign-up. The account stays *pending* until an admin approves it. Pending organizers can only save drafts.
- Dashboard: stats, a table of your events and recent registrations.
- Create or edit an event: field validation, a live preview, and save as draft or publish.
- Manage an event: a registrations table with waitlist, publish or delete a draft, and change the start time (every registered player is notified).
- Post news.
- A rejected organizer sees the reason and can apply again.

**Admin**
- Organizer applications in Pending, Approved and Rejected tabs. You can approve, ask for more info, or reject with a reason. The organizer is notified each time.
- Reports in Open, Reviewed and Dismissed tabs, sorted by risk.
- Post news to all players.

**Everywhere**
- Light and dark themes, using the same colours as our Figma variables.
- Responsive layout. Players get a top nav on desktop and a bottom nav on mobile. Organizers and admins get a sidebar on desktop and a top bar with tabs on mobile.
- Toast messages, notification badges, empty states, and labelled form errors that keep what you typed.
- "Are you sure?" dialogs before risky actions: deleting or leaving a team, removing a player, deleting a draft, rejecting an organizer, changing an event's time and declining an invite.
- Undo in the toast after declining an invite or dismissing or reviewing a report.
- Loading placeholders while pages load, a banner when you go offline, a friendly error page with **Try again**, and a "session expired" message that takes you back to login.

## Team and contributions

| Member | Roll No. | Contribution |
|---|---|---|
| Husnain Ali (group leader) | 24F-0753 | App build and deployment; Phase 1 contribution; Phase 2 desktop prototyping and tidy-up |
| Tasleem Ahmed | 24F-0606 | App deployment; Phase 1 contribution; Phase 2 wireframes and sitemaps; Phase 3 component building, mobile prototyping and initial screens |

Section BCS-5D · CS3014 Applied HCI · FAST NUCES Faisalabad

## Tech

- Next.js 16 (App Router, server actions), React 19, TypeScript, Tailwind CSS 4
- Postgres:
  - **[Neon](https://neon.tech)** in production, when `DATABASE_URL` is set.
  - **PGlite** (Postgres in WebAssembly) locally, with no setup. Data is saved in `.data/`.
- Tables and sample data are created automatically on the first request. There are no migration commands to run.
- Auth: email and password (bcrypt), with a signed session cookie (JWT via `jose`).
- Icons: lucide-react. Font: Rubik.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. To reset the sample data, stop the server and delete the `.data` folder.

## Deploy on Vercel (free)

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub. Click **Add New → Project**, import this repo, then click **Deploy**.
2. In the project, open **Storage → Create Database → Neon** (free plan) and connect it to the project. This adds `DATABASE_URL` for you.
3. Open **Settings → Environment Variables** and add `AUTH_SECRET`, set to any long random string. Then **Redeploy**.

The first visit creates the tables and loads the sample data.

> Without a database, the app still runs on Vercel, but it uses temporary in-memory data that resets whenever the server restarts. Add Neon to keep data.

## Project structure

```
src/
  app/
    (auth)/        login, signup
    setup/         4-step player setup
    (player)/      home, players, team, events, news, profile
    (shared)/      notifications, settings (all roles)
    org/           organizer dashboard, events, news
    admin/         applications, reports, news
    actions.ts     every form action (server side)
  components/      app shell, nav, forms, cards, UI pieces
  lib/             db, schema, seed data, auth, queries, games and ranks
```

## Notes and simplifications

- Times are shown in Pakistan time (UTC+5).
- Clips are links, not uploads.
- There is no chat. Contact details (Discord or WhatsApp) unlock after an invite is accepted.
- Event check-in and brackets are out of scope.
